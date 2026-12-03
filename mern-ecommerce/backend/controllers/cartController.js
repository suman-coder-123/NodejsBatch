const Cart = require("../models/Cart");
const Product = require("../models/Product");

async function populatedCart(userId) {
  let cart = await Cart.findOne({ userId }).populate("items.productId");
  if (!cart) cart = await Cart.create({ userId, items: [] });
  return cart;
}

exports.getCart = async (req, res) => {
  try {
    const cart = await populatedCart(req.user.id);
    res.json({ success: true, cart });
  } catch (error) {
    res.status(500).json({ message: "Could not fetch cart" });
  }
};

exports.addToCart = async (req, res) => {
  try {
    const { productId } = req.body;
    if (!productId) return res.status(400).json({ message: "productId is required" });

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: "Product not found" });
    if (product.stock < 1) return res.status(400).json({ message: "Out of stock" });

    let cart = await Cart.findOne({ userId: req.user.id });
    if (!cart) cart = new Cart({ userId: req.user.id, items: [] });

    const item = cart.items.find(x => x.productId.toString() === productId);
    if (item) {
      if (item.quantity >= product.stock) {
        return res.status(400).json({ message: "Maximum available stock reached" });
      }
      item.quantity += 1;
    } else {
      cart.items.push({ productId, quantity: 1 });
    }

    await cart.save();
    cart = await populatedCart(req.user.id);
    res.json({ success: true, message: "Added to cart", cart });
  } catch (error) {
    res.status(400).json({ message: "Could not add product. Check the product ID." });
  }
};

exports.updateQuantity = async (req, res) => {
  try {
    const { productId, action } = req.body;
    if (!["increase", "decrease"].includes(action)) {
      return res.status(400).json({ message: "Action must be increase or decrease" });
    }

    const cart = await Cart.findOne({ userId: req.user.id });
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    const item = cart.items.find(x => x.productId.toString() === productId);
    if (!item) return res.status(404).json({ message: "Item not found in cart" });

    if (action === "increase") {
      const product = await Product.findById(productId);
      if (!product || item.quantity >= product.stock) {
        return res.status(400).json({ message: "Maximum available stock reached" });
      }
      item.quantity += 1;
    } else {
      item.quantity -= 1;
      if (item.quantity <= 0) {
        cart.items = cart.items.filter(x => x.productId.toString() !== productId);
      }
    }

    await cart.save();
    const updated = await populatedCart(req.user.id);
    res.json({ success: true, cart: updated });
  } catch (error) {
    res.status(400).json({ message: "Could not update cart" });
  }
};

exports.removeFromCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.user.id });
    if (!cart) return res.status(404).json({ message: "Cart not found" });
    cart.items = cart.items.filter(x => x.productId.toString() !== req.params.productId);
    await cart.save();
    const updated = await populatedCart(req.user.id);
    res.json({ success: true, cart: updated });
  } catch (error) {
    res.status(400).json({ message: "Could not remove item" });
  }
};
