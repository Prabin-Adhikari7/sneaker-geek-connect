import React from "react";
import {
  Footer,
  Header,
  SignupInputs,
} from "../../Components/AllComponentIndex";

function SignupPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />
      <div className="mt-16" style={{ flex: 1 }}>
        <SignupInputs />
      </div>
      <Footer />
    </div>
  );
}

export default SignupPage;
