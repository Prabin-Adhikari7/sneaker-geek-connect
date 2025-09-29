import React from "react";
import {
  Footer,
  Header,
  LoginInputs,
} from "../../Components/AllComponentIndex";

function LoginPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />
      <div className="mt-12" style={{ flex: 1 }}>
        <LoginInputs />
      </div>
      <Footer />
    </div>
  );
}

export default LoginPage;
