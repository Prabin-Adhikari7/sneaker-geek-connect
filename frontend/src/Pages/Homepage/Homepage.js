

import React from "react";
import {
  Box,
  VStack,
  Flex,
} from "@chakra-ui/react";
import {
  Footer,
  Header,
  Hero,
  FeaturedBrands,
  Spinner,
} from "../../Components/AllComponentIndex";
import { useProductDataContext } from "../../Context/ProductListingPageContext";


function Homepage() {
  const { isLoading } = useProductDataContext();

  return (
    <Box minHeight="100vh" display="flex" flexDirection="column">
      <Header />
      
      <Box flex="1">
        {isLoading ? (
          <Flex justify="center" align="center" minH="80vh"
          mt={"4rem"}>
            <Spinner />
          </Flex>
        ) : (
          <VStack spacing={0}>
            {/* Hero Section */}
            <Hero  />
 
            {/* Featured Products */}
            <FeaturedBrands />
            
        
          </VStack>
        )}
      </Box>
      
      <Footer />
    </Box>
  );
}

export default Homepage;