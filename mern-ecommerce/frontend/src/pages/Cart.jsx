import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

export default function Cart() {
  const { cart, loading, updateQuantity, removeFromCart, totalPrice } = useCart();
  const items = cart.items || [];

  if (loading) return <main className="page"><p className="state">Loading cart…</p></main>;

  return (
    <main className="page">
      <div className="section-heading"><div><span className="eyebrow">YOUR SELECTION</span><h2>Shopping cart</h2></div><Link to="/">← Continue shopping</Link></div>
      {!items.length ? <div className="empty-state"><h3>Your cart is waiting.</h3><p>Add a few things you love.</p><Link className="primary-link" to="/">Browse products</Link></div> :
        <div className="cart-layout">
          <section className="cart-list">
            {items.map(item => {
              const product = item.productId;
              if (!product) return null;
              return <article className="cart-row" key={product._id}>
                <img src={product.image} alt={product.name} />
                <div className="cart-info">
                  <span className="eyebrow">{product.category}</span>
                  <h3>{product.name}</h3>
                  <strong>₹{product.price.toLocaleString("en-IN")}</strong>
                  <button className="text-button remove" onClick={() => removeFromCart(product._id)}>Remove</button>
                </div>
                <div className="quantity-control">
                  <button aria-label="Decrease quantity" onClick={() => updateQuantity(product._id, "decrease")}>−</button>
                  <span>{item.quantity}</span>
                  <button aria-label="Increase quantity" onClick={() => updateQuantity(product._id, "increase")}>+</button>
                </div>
                <strong className="line-total">₹{(product.price * item.quantity).toLocaleString("en-IN")}</strong>
              </article>;
            })}
          </section>
          <aside className="summary">
            <span className="eyebrow">SUMMARY</span><h3>Order total</h3>
            <div className="summary-line"><span>Subtotal</span><strong>₹{totalPrice.toLocaleString("en-IN")}</strong></div>
            <div className="summary-line"><span>Shipping</span><span>Calculated later</span></div>
            <div className="summary-total"><span>Total</span><strong>₹{totalPrice.toLocaleString("en-IN")}</strong></div>
            <Link className="primary-link full" to="/checkout">Proceed to checkout</Link>
            <small>Final amount is recalculated securely by the server.</small>
          </aside>
        </div>}
    </main>
  );
}
