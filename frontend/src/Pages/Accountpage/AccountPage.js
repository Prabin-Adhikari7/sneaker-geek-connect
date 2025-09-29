import React from "react";
import {
  Footer,
  AccountTabs,
  Header,
  Spinner,
} from "../../Components/AllComponentIndex";
import { useProductDataContext } from "../../Context/ProductListingPageContext";


function AccountPage() {
  const { isLoading } = useProductDataContext();
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />
      <div style={{ flex: 1 }}>
        {isLoading ? <Spinner /> : <AccountTabs />}
      </div>
      <Footer />
    </div>
  );
}

export default AccountPage;
