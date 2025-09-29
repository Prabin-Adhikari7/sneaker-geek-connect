import { createContext, useContext, useEffect } from "react";
import { useProductContext } from "./ProductContext";
import { loadUserCart } from "../Services/CartServices";

const cartContext = createContext();
export const useCartContext = () => useContext(cartContext);

function CartPageContext({ children }) {
  const { state, dispatch } = useProductContext();
  const { cart } = state;

  // Calculate total price
  const totalprice = cart.reduce(
    (acc, item) => acc + Number(item.qty) * Number(item.price),
    0
  );

  const discount = (totalprice * 25) / 100;

  // Load cart data on mount and when auth token changes
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      loadUserCart(dispatch);
    } else {
      // Add this: Load from localStorage if no token
      const savedCart = localStorage.getItem("cart");
      if (savedCart) {
        dispatch({ type: "CART", payload: JSON.parse(savedCart) });
      }
    }
  }, [localStorage.getItem("token")]);

  // Sync with localStorage
  useEffect(() => {
    if (cart.length > 0) {
      localStorage.setItem("cart", JSON.stringify(cart));
    }
  }, [cart]);

  return (
    <cartContext.Provider
      value={{
        cart,
        dispatch,
        totalprice,
        discount
      }}
    >
      {children}
    </cartContext.Provider>
  );
}

export default CartPageContext;
