import React from "react";
import {
  Footer,
  Header,
  SingleProductCard,
} from "../../Components/AllComponentIndex";

function SingleProductPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />
      <div style={{ flex: 1 }}>
        <SingleProductCard />
      </div>
      <Footer />
    </div>
  );
}

export default SingleProductPage;
