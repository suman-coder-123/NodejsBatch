import { Link, useLocation } from "react-router-dom";

export default function Success() {
  const location = useLocation();
  return <main className="page success-state">
    <div className="success-mark">✓</div>
    <span className="eyebrow">PAYMENT CONFIRMED</span>
    <h2>Thank you for your order.</h2>
    <p>Your payment has been verified by the server.</p>
    {location.state?.orderId && <small>Order reference: {location.state.orderId}</small>}
    <Link className="primary-link" to="/">Continue shopping</Link>
  </main>;
}
