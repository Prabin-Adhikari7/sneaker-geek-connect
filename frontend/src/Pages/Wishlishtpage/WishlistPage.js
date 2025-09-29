

import React, { useEffect } from "../../Utils/CustomUtils";
import {
  useProductDataContext,
  useWishlistContext,
} from "../../Context/AllContextIndex";
import {
  Footer,
  Header,
  ProductCard,
  Spinner,
} from "../../Components/AllComponentIndex";
import { Box, Flex, SimpleGrid, Heading, useBreakpointValue, useColorModeValue, Text, VStack, Button } from "@chakra-ui/react";
import { loadUserWishlist } from "../../Services/WishlistServices";

function WishlistPage() {
  const { wish, dispatch } = useWishlistContext();
  const { isLoading } = useProductDataContext();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      loadUserWishlist(dispatch);
    }
  }, [dispatch]);

  const contentPadding = useBreakpointValue({ base: 4, md: 6, lg: 8 });
  const bgColor = useColorModeValue("gray.50", "gray.900");
  const textColor = useColorModeValue("gray.800", "white");
  const mutedTextColor = useColorModeValue("gray.600", "gray.400");

  return (
    <Box bg={bgColor} mt={"6rem"} minH="100vh" display="flex" flexDirection="column">
      <Header />
      <Box flex={1}>
        <Flex direction="column" align="center" pt={8} px={contentPadding}>
          {isLoading ? (
            <Flex justify="center" align="center" height="60vh">
              <VStack spacing={6}>
                <Spinner
                  size="xl"
                  color="blue.500"
                  thickness="4px"
                  speed="0.65s"
                />
                <VStack spacing={2}>
                  <Text color={textColor} fontWeight="medium" fontSize="lg">
                    Loading wishlist...
                  </Text>
                  <Text color={mutedTextColor} fontSize="sm">
                    Fetching your saved items
                  </Text>
                </VStack>
              </VStack>
            </Flex>
          ) : wish.length === 0 ? (
            <Flex justify="center" align="center" height="60vh">
              <VStack spacing={6} textAlign="center" maxW="sm">
                <Box fontSize={{ base: "4xl", md: "5xl" }} opacity={0.7}>
                  ❤️
                </Box>
                <VStack spacing={3}>
                  <Heading size="md" color={textColor}>
                    Your Wishlist is Empty
                  </Heading>
                  <Text color={mutedTextColor} fontSize="sm" lineHeight="tall">
                    Add some sneakers you love to your wishlist!
                  </Text>
                </VStack>
                <Button
                  colorScheme="blue"
                  variant="outline"
                  as="a"
                  href="/ProductListingPage"
                  size="md"
                  px={8}
                  borderRadius="full"
                  fontWeight="medium"
                >
                  Explore Products
                </Button>
              </VStack>
            </Flex>
          ) : (
            <SimpleGrid 
              columns={{ 
                base: 1, 
                sm: 2, 
                md: 3, 
                lg: 4,
                xl: 5 
              }} 
              spacing={{ base: 4, md: 6 }}
              width="100%"
              mb={12}
            >
              {wish.map((wishlistpagedata) => (
                <Box
                  key={wishlistpagedata.id || wishlistpagedata._id}
                  transition="all 0.3s ease"
                  _hover={{ transform: "translateY(-6px)", shadow: "lg" }}
                >
                  <ProductCard
                    productCardData={wishlistpagedata}
                    isWish={true}
                  />
                </Box>
              ))}
            </SimpleGrid>
          )}
        </Flex>
      </Box>
      <Footer />
    </Box>
  );
}

export default WishlistPage;