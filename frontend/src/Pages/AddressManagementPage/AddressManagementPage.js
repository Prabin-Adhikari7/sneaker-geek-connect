import React from "react";
import {
  Footer,
  Header,
  AddressManagement,
} from "../../Components/AllComponentIndex";

function AddressManagementPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />
      <div style={{ flex: 1 }}>
        <AddressManagement />
      </div>
      <Footer />
    </div>
  );
}

export default AddressManagementPage; 