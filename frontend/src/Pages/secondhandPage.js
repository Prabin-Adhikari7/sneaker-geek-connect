

import React from "../Utils/CustomUtils";
import { useCatagoriesFilterContext, useProductDataContext } from "../Context/AllContextIndex";
import { Footer, Header, Spinner, ProductCard, Sidebar } from "../Components/AllComponentIndex";
import { Box, Flex, SimpleGrid, useBreakpointValue, Heading, HStack, Text, Badge, Button, useColorModeValue, IconButton, useDisclosure, Drawer, DrawerBody, DrawerHeader, DrawerOverlay, DrawerContent, DrawerCloseButton, Container, VStack } from "@chakra-ui/react";
import { HamburgerIcon } from "@chakra-ui/icons";

function SecondHandListingPage() {
  const { isLoading } = useProductDataContext();
  const { searchbarData } = useCatagoriesFilterContext();
  const { isOpen, onOpen, onClose } = useDisclosure();

  const sidebarWidth = useBreakpointValue({ base: "0", lg: "300px" });
  const contentPadding = useBreakpointValue({ base: 4, md: 6, lg: 8 });
  const headerHeight = "80px";
  const bgColor = useColorModeValue("gray.50", "gray.900");
  const cardBgColor = useColorModeValue("white", "gray.800");
  const textColor = useColorModeValue("gray.800", "white");
  const mutedTextColor = useColorModeValue("gray.600", "gray.400");
  const borderColor = useColorModeValue("gray.200", "gray.700");

  const secondHandProducts = searchbarData.filter(product => !product.isNewArrival);
  const totalProducts = secondHandProducts?.length || 0;

  return (
    <Box bg={bgColor} minH="100vh">
      <Header />
      <Flex>
        <Box
          display={{ base: "none", lg: "block" }}
          width={sidebarWidth}
          mt={"6rem"}
          position="sticky"
          top={headerHeight}
          height={`calc(100vh - ${headerHeight})`}
          overflowY="auto"
          borderRight="1px solid"
          borderColor={borderColor}
          bg={cardBgColor}
          zIndex={10}
          boxShadow="sm"
        >
          <Sidebar />
        </Box>
        <Box
          flex="1"
          minH={`calc(100vh - ${headerHeight})`}
          pt={{ base: headerHeight, md: `calc(${headerHeight} + ${contentPadding}px)` }}
          px={contentPadding}
        >
          <Container maxW="container.xl">
            <Box display={{ base: "block", lg: "none" }} mb={6}>
              <Button
                leftIcon={<HamburgerIcon />}
                onClick={onOpen}
                variant="outline"
                colorScheme="blue"
                size="md"
                borderRadius="full"
                fontWeight="medium"
                px={6}
              >
                Filters & Sort
              </Button>
            </Box>
            <VStack spacing={6} align="stretch" mb={8}>
              <Flex
                direction={{ base: "column", sm: "row" }}
                justify="space-between"
                align={{ base: "stretch", sm: "center" }}
                gap={4}
              >
                <Box>
                  <Heading
                  mt={"2rem"}
                    size={{ base: "lg", md: "xl" }}
                    color={textColor}
                    fontWeight="semibold"
                    letterSpacing="tight"
                  >
                    Second-Hand Sneaker Marketplace
                  </Heading>
                  <HStack spacing={3} mt={3} flexWrap="wrap">
                    <Text fontSize="sm" color={mutedTextColor}>
                      Showing{" "}
                      <Text as="span" fontWeight="semibold" color={textColor}>
                        {totalProducts}
                      </Text>{" "}
                      products
                    </Text>
                    {totalProducts > 0 && (
                      <Badge
                        colorScheme="blue"
                        variant="subtle"
                        px={3}
                        py={1}
                        borderRadius="full"
                        fontSize="xs"
                        fontWeight="medium"
                      >
                        Verified Pre-Owned
                      </Badge>
                    )}
                  </HStack>
                </Box>
              </Flex>
              <Text textAlign={{ base: "center", md: "left" }} mb={4} color={mutedTextColor} fontSize="md">
                Buy & Sell authentic pre-owned sneakers verified by our community
              </Text>
            </VStack>
            {isLoading ? (
              <Flex justify="center" align="center" minH="60vh">
                <VStack spacing={6}>
                  <Spinner
                    size="xl"
                    color="blue.500"
                    thickness="4px"
                    speed="0.65s"
                  />
                  <VStack spacing={2}>
                    <Text color={textColor} fontWeight="medium" fontSize="lg">
                      Loading second-hand sneakers...
                    </Text>
                    <Text color={mutedTextColor} fontSize="sm">
                      Fetching verified pre-owned items
                    </Text>
                  </VStack>
                </VStack>
              </Flex>
            ) : secondHandProducts.length === 0 ? (
              <Flex justify="center" align="center" minH="60vh">
                <VStack spacing={6} textAlign="center" maxW="sm">
                  <Box fontSize={{ base: "4xl", md: "5xl" }} opacity={0.7}>
                    🔍
                  </Box>
                  <VStack spacing={3}>
                    <Heading size="md" color={textColor}>
                      No Second-Hand Sneakers Found
                    </Heading>
                    <Text color={mutedTextColor} fontSize="sm" lineHeight="tall">
                      No pre-owned products match your filters. Try adjusting your search.
                    </Text>
                  </VStack>
                  <Button
                    colorScheme="blue"
                    variant="outline"
                    onClick={() => window.location.reload()}
                    size="md"
                    px={8}
                    borderRadius="full"
                    fontWeight="medium"
                  >
                    Clear Filters
                  </Button>
                </VStack>
              </Flex>
            ) : (
              <Box>
                <SimpleGrid
                  columns={{
                    base: 1,
                    sm: 2,
                    md: 3,
                    lg: 4,
                    xl: 4,
                  }}
                  spacing={{ base: 4, md: 6 }}
                  mb={12}
                >
                  {secondHandProducts.map((productCardData) => (
                    <Box
                      key={productCardData._id || productCardData.id}
                      transition="all 0.3s ease"
                      _hover={{ transform: "translateY(-6px)", shadow: "lg" }}
                    >
                      <ProductCard
                        productCardData={{
                          ...productCardData,
                          isSecondHand: true,
                        }}
                      />
                    </Box>
                  ))}
                </SimpleGrid>
              </Box>
            )}
          </Container>
        </Box>
      </Flex>
      <Drawer isOpen={isOpen} placement="left" onClose={onClose} size="sm">
        <DrawerOverlay />
        <DrawerContent bg={cardBgColor}>
          <DrawerCloseButton />
          <DrawerHeader borderBottom="1px solid" borderColor={borderColor}>
            <HStack>
              <Text fontSize="lg" fontWeight="semibold" color={textColor}>
                Filters & Sort
              </Text>
            </HStack>
          </DrawerHeader>
          <DrawerBody p={0}>
            <Sidebar onClose={onClose} />
          </DrawerBody>
        </DrawerContent>
      </Drawer>
      <Footer />
    </Box>
  );
}

export default SecondHandListingPage;