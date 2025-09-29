import { useEffect, useReducer } from 'react';
import { Route, Routes } from "react-router-dom";
import { authReducer } from './Components/reducers/authReducer';
import { verifySession } from './Services/verifySession';
import {
  Homepage,
  LoginPage,
  SignupPage,
  ProductlistingPage,
  Checkoutpage,
  OrderSuccessPage,
  SingleProductPage,
  WishlistPage,
  CartPage,
  AccountPage,
  AddressManagementPage,
  Authentication,
  PageNotFound,
  ForumPage,
} from "./Pages/IndexAllPages";
import AdminPage from "./Pages/AdminPage";
import SecondHandProductListingPage from './Pages/secondhandPage';
import { useLoginContext, useAddressContext, useCartContext, useWishlistContext } from './Context/AllContextIndex';
import { useNotificationContext } from './Context/AllContextIndex';


function App() {

  const { dispatch: loginDispatch } = useLoginContext();
  const { dispatch: addressDispatch } = useAddressContext();
  const { dispatch: cartDispatch } = useCartContext();
  const { dispatch: wishlistDispatch } = useWishlistContext()


  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      verifySession(loginDispatch, addressDispatch, cartDispatch, wishlistDispatch)
        .then(() => {
        
        })
        .catch((error) => {
          console.error('Session verification failed:', error);
        });
    }
  }, [loginDispatch, addressDispatch, cartDispatch, wishlistDispatch]);

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Routes>
        <Route exact path="/" element={<Homepage />} />
        <Route exact path="/LoginPage" element={<LoginPage />} />
        <Route exact path="/SignupPage" element={<SignupPage />} />
        <Route
          exact
          path="/ProductListingPage"
          element={<ProductlistingPage />}
        />
        <Route exact path="/Checkoutpage" element={<Checkoutpage />} />
        <Route exact path="/ordersuccess/:id" element={<OrderSuccessPage />} />
        <Route
          exact
          path="/Productdetails/:id"
          element={<SingleProductPage />}
        />
        <Route exact path="/forum" element={<ForumPage />} />
        <Route exact path="/secondhand" element={<SecondHandProductListingPage />} />

        <Route
          path="/CartPage"
          element={
            <Authentication>
              <CartPage />
            </Authentication>
          }
        />
        <Route
          exact
          path="/WishlistPage"
          element={
            <Authentication>
              <WishlistPage />
            </Authentication>
          }
        />
        <Route
          exact
          path="/AccountPage"
          element={
            <Authentication>
              <AccountPage />
            </Authentication>
          }
        />
        <Route
          exact
          path="/AddressManagement"
          element={
            <Authentication>
              <AddressManagementPage />
            </Authentication>
          }
        />
        <Route
          exact
          path="/admin"
          element={
            <Authentication>
              <AdminPage />
            </Authentication>
          }
        />
        <Route exact path="*" element={<PageNotFound />} />
      </Routes>
    </div>
  );
}

export default App;
