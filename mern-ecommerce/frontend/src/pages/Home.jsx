import { useEffect, useState } from "react";
import API from "../services/api";
import ProductCard from "../components/ProductCard";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    API.get("/products")
      .then(({ data }) => setProducts(data.products || []))
      .catch(() => setError("Could not load products. Is the backend running?"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <section className="hero">
        <div>
          <span className="eyebrow">THE EVERYDAY STORE</span>
          <h1>Good finds.<br /><em>Better days.</em></h1>
          <p>Useful things, thoughtful prices, and a checkout that just works.</p>
          <a href="#products" className="hero-button">Explore products ↓</a>
        </div>
        <div className="hero-orb"><span>CURATED<br />FOR YOU</span></div>
      </section>
      <main className="page" id="products">
        <div className="section-heading">
          <div><span className="eyebrow">OUR COLLECTION</span><h2>Shop the essentials</h2></div>
          <span>{products.length} products</span>
        </div>
        {loading ? <p className="state">Loading products…</p> :
          error ? <p className="state error">{error}</p> :
          products.length ? <div className="product-grid">
            {products.map(product => <ProductCard key={product._id} product={product} />)}
          </div> : <p className="state">No products found. Run `npm run seed` in backend.</p>}
      </main>
    </>
  );
}
