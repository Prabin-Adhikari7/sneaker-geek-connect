


import App from "./App";
import {
  AddressContextReducer,
  CartPageContext,
  FilterContextReducer,
  LoginPageContext,
  ProductContextReducer,
  ProductListingPageContext,
  WishlistPageContext,
  CatagoriesFilter,
} from "./Context/CoreContextFiles";
import ThemeContext from "./Context/ThemeContext";
import { NotificationProvider } from "./Context/NotificationContext";
import toast, { Toaster } from "react-hot-toast";

export function PageStructure() {
  return (
    <div>
      <Toaster position="top-center" reverseOrder={false} />
      <ThemeContext>
        <NotificationProvider>
          <AddressContextReducer>
            <LoginPageContext>
              <ProductContextReducer>
                <FilterContextReducer>
                  <CartPageContext>
                    <ProductListingPageContext>
                      <WishlistPageContext>
                        <CatagoriesFilter>
                          <App />
                        </CatagoriesFilter>
                      </WishlistPageContext>
                    </ProductListingPageContext>
                  </CartPageContext>
                </FilterContextReducer>
              </ProductContextReducer>
            </LoginPageContext>
          </AddressContextReducer>
        </NotificationProvider>
      </ThemeContext>
    </div>
  );
}
