const Razorpay = require("razorpay");
const crypto = require("crypto");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const Order = require("../models/Order");

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

exports.createPaymentOrder = async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.user.id }).populate("items.productId");
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: "Your cart is empty" });
    }

    let totalPaise = 0;
    const orderItems = [];

    for (const item of cart.items) {
      const product = item.productId;
      if (!product) return res.status(400).json(
        { message: "A cart product no longer exists" });
      if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > product.stock) {
        return res.status(400).json({ 
          message: `Insufficient stock for ${product.name}`
         });
      }

      const unitPaise = Math.round(product.price * 100);
      totalPaise += unitPaise * item.quantity;
      orderItems.push({
        productId: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity
      });
    }

    if (!Number.isSafeInteger(totalPaise) || totalPaise < 100) {
      return res.status(400).json({ message: "Minimum order amount is ₹1" });
    }

    const razorpayOrder = await razorpay.orders.create({
      amount: totalPaise,
      currency: "INR",
      receipt: `rcpt_${crypto.randomUUID().replace(/-/g, "").slice(0, 20)}`
    });

    await Order.create({
      userId: req.user.id,
      items: orderItems,
      totalAmount: totalPaise / 100,
      razorpayOrderId: razorpayOrder.id,
      paymentStatus: "pending"
    });

    res.status(201).json({
      success: true,
      orderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      key: process.env.RAZORPAY_KEY_ID
    });
  } catch (error) {
    console.error("Create payment order:", error);
    res.status(500).json({ message: "Unable to create payment order" });
  }
};

exports.verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ message: "Missing payment details" });
    }

    const order = await Order.findOne({
      userId: req.user.id,
      razorpayOrderId: razorpay_order_id
    });
    if (!order) return res.status(404).json({ message: "Order not found" });

    if (order.paymentStatus === "paid") {
      return res.json({ success: true, message: "Payment already verified" });
    }

    const expected = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest();

    let received;
    try {
      received = Buffer.from(razorpay_signature, "hex");
    } catch {
      return res.status(400).json({ message: "Invalid payment signature" });
    }

    if (received.length !== expected.length || !crypto.timingSafeEqual(received, expected)) {
      return res.status(400).json({ message: "Invalid payment signature" });
    }

    const payment = await razorpay.payments.fetch(razorpay_payment_id);
    const expectedPaise = Math.round(order.totalAmount * 100);

    if (
      payment.order_id !== razorpay_order_id ||
      payment.amount !== expectedPaise ||
      payment.currency !== "INR" ||
      payment.status !== "captured"
    ) {
      return res.status(400).json({
        message: "Payment is not captured or payment details do not match"
      });
    }

    order.razorpayPaymentId = razorpay_payment_id;
    order.paymentStatus = "paid";
    await order.save();

    // Clear only the purchased cart snapshot. A production implementation
    // should handle concurrent cart changes and inventory atomically.
    await Cart.findOneAndUpdate(
      { userId: req.user.id },
      { $set: { items: [] } }
    );

    res.json({ success: true, message: "Payment verified", orderId: order._id });
  } catch (error) {
    console.error("Verify payment:", error);
    res.status(500).json({ message: "Payment verification could not be completed" });
  }
};
