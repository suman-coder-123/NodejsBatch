import { useState } from "react";
import { useCart } from "../context/CartContext";

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function handleAdd() {
    setBusy(true);
    setMessage("");
    try {
      await addToCart(product._id);
      setMessage("Added to cart");
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not add product");
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="product-card">
      <div className="product-image-wrap">
        <img src={product.image} alt={product.name} />
        <span className="category">{product.category}</span>
      </div>
      <div className="product-content">
        <h3>{product.name}</h3>
        <p>{product.description}</p>
        <div className="product-bottom">
          <strong>₹{product.price.toLocaleString("en-IN")}</strong>
          <span>{product.stock > 0 ? `${product.stock} in stock` : "Sold out"}</span>
        </div>
        <button onClick={handleAdd} disabled={busy || product.stock < 1}>
          {busy ? "Adding..." : product.stock < 1 ? "Out of stock" : "Add to cart"}
        </button>
        {message && <small className="feedback">{message}</small>}
      </div>
    </article>
  );
}
