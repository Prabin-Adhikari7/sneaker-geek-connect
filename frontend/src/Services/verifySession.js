import { axios } from "../Utils/CustomUtils";
import { loadUserCart } from "./CartServices";
import { loadUserWishlist } from "./WishlistServices";
import { loadUserAddresses } from "./AddressServices";
import { loadUserProfile } from "./UserServices";

// export const verifySession = async (dispatch) => {
//   try {
//     const token = localStorage.getItem("token");
//     if (!token) return;

//     // Verify session with backend
//     const res = await axios.get("/api/auth/verify");

//     // Dispatch user data (same as loginHandler)
//     dispatch({ type: "LOGINDATA", payload: res.data.data.user });

//     // Reload user data
//     await loadUserProfile(dispatch);
//     await loadUserCart(dispatch);
//     await loadUserWishlist(dispatch);
//     await loadUserAddresses(dispatch);

//   } catch (err) {
//     console.error("❌ Session verification failed:", err.message);
//     localStorage.removeItem("token");
//     dispatch({ type: "LOGOUT" });
//   }
// };


export const verifySession = async (loginDispatch, addressDispatch, cartDispatch, wishlistDispatch) => {
  try {
    const token = localStorage.getItem("token");
    if (!token) return;

    // Verify session with backend
    const res = await axios.get("/api/auth/verify");

    loginDispatch({ type: "LOGINDATA", payload: res.data.data.user });

    await loadUserProfile(loginDispatch); 
    await loadUserCart(cartDispatch);
    await loadUserWishlist(wishlistDispatch);
    await loadUserAddresses(addressDispatch);

  } catch (err) {
    console.error("Session verification failed:", err.message);
    localStorage.removeItem("token");
    loginDispatch({ type: "LOGOUT" });
  }
};