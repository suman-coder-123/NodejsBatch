import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";
import { useCart } from "../context/CartContext";

function loadRazorpay() {
  return new Promise(resolve => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function Checkout() {
  const { cart, totalPrice, fetchCart } = useCart();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const items = cart.items || [];

  async function payNow() {
    setBusy(true);
    setError("");
    try {
      const loaded = await loadRazorpay();
      if (!loaded) throw new Error("Razorpay Checkout could not load. Check your connection.");

      // Server reads cart and calculates the authoritative amount.
      const { data: order } = await API.post("/payment/create-order");

      const options = {
        key: order.key,
        amount: order.amount,
        currency: order.currency,
        name: "ShopNow",
        description: "Purchase from ShopNow",
        order_id: order.orderId,
        handler: async response => {
          try {
            const { data } = await API.post("/payment/verify", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            });
            if (data.success) {
              await fetchCart();
              navigate("/success", { replace: true, state: { orderId: data.orderId } });
            }
          } catch (verificationError) {
            setError(verificationError.response?.data?.message || "Payment was made but verification is pending. Contact the store with your payment ID.");
          }
        },
        prefill: {},
        theme: { color: "#245c4b" },
        modal: { ondismiss: () => setBusy(false) }
      };

      const checkout = new window.Razorpay(options);
      checkout.on("payment.failed", response => {
        setError(response.error?.description || "Payment failed. You can try again.");
        setBusy(false);
      });
      checkout.open();
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Could not start payment");
      setBusy(false);
    }
  }

  if (!items.length) return <main className="page empty-state"><h2>Your cart is empty</h2><Link className="primary-link" to="/">Shop now</Link></main>;

  return <main className="page checkout-page">
    <span className="eyebrow">ALMOST YOURS</span><h2>Checkout</h2>
    <div className="checkout-card">
      <div className="summary-line"><span>{items.reduce((sum, item) => sum + item.quantity, 0)} items</span><strong>₹{totalPrice.toLocaleString("en-IN")}</strong></div>
      {items.map(item => item.productId && <div className="summary-line item-line" key={item.productId._id}>
        <span>{item.productId.name} × {item.quantity}</span><span>₹{(item.productId.price * item.quantity).toLocaleString("en-IN")}</span>
      </div>)}
      <div className="summary-total"><span>Payable total</span><strong>₹{totalPrice.toLocaleString("en-IN")}</strong></div>
      {error && <p className="error-message">{error}</p>}
      <button className="primary-button full" disabled={busy} onClick={payNow}>{busy ? "Please wait…" : "Pay securely with Razorpay"}</button>
      <p className="secure-note">Payment opens in Razorpay Checkout. This demo uses Test Mode credentials.</p>
    </div>
  </main>;
}
