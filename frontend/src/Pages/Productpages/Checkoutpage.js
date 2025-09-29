// import React from "react";
// import {
//   Footer,
//   Header,
//   Checkout,
//   Spinner,
// } from "../../Components/AllComponentIndex";
// import { useProductDataContext } from "../../Context/ProductListingPageContext";

// function Checkoutpage() {
//   const { isLoading } = useProductDataContext();
//   return (
//     <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
//       <Header />
//       <div style={{ flex: 1 }}>
//         {isLoading ? <Spinner /> : <Checkout />}
//       </div>
//       <Footer />
//     </div>
//   );
// }

// export default Checkoutpage;


import React from "react";
import { Box } from "@chakra-ui/react";
import {
  Footer,
  Header,
  Checkout,
  Spinner,
} from "../../Components/AllComponentIndex";
import { useProductDataContext } from "../../Context/ProductListingPageContext";

function Checkoutpage() {
  const { isLoading } = useProductDataContext();
  
  return (
    <Box bg="gray.50" minHeight="100vh" display="flex" flexDirection="column">
      <Header />
      <Box flex={1} py={4}>
        {isLoading ? (
          <Box 
            display="flex" 
            justifyContent="center" 
            alignItems="center" 
            height="60vh"
          >
            <Spinner size="xl" />
          </Box>
        ) : (
          <Checkout />
        )}
      </Box>
      <Footer />
    </Box>
  );
}

export default Checkoutpage;