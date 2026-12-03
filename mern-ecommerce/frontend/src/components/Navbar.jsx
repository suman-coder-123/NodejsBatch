import { Link, NavLink } from "react-router-dom";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const { totalQuantity } = useCart();
  return (
    <header className="navbar">
      <Link className="brand" to="/">shop<span>now</span></Link>
      <nav>
        <NavLink to="/">Home</NavLink>
        <NavLink className="cart-link" to="/cart">Cart <b>{totalQuantity}</b></NavLink>
      </nav>
    </header>
  );
}
