import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import API from "../services/api";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, setCart] = useState({ items: [] });
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await API.get("/cart");
      setCart(data.cart || { items: [] });
    } catch (error) {
      console.error("Fetch cart:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const addToCart = async (productId) => {
    const { data } = await API.post("/cart/add", { productId });
    setCart(data.cart);
  };

  const updateQuantity = async (productId, action) => {
    const { data } = await API.put("/cart/update", { productId, action });
    setCart(data.cart);
  };

  const removeFromCart = async (productId) => {
    const { data } = await API.delete(`/cart/remove/${productId}`);
    setCart(data.cart);
  };

  const totals = useMemo(() => {
    const items = cart.items || [];
    return {
      totalQuantity: items.reduce((sum, item) => sum + item.quantity, 0),
      totalPrice: items.reduce((sum, item) => {
        const product = item.productId;
        return sum + (product ? product.price * item.quantity : 0);
      }, 0)
    };
  }, [cart]);

  return (
    <CartContext.Provider value={{
      cart, loading, fetchCart, addToCart, updateQuantity,
      removeFromCart, ...totals
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
