
import { React } from "../../Utils/CustomUtils";
import {
  Box,
  Image,
  Text,
  Button,
  Heading,
  Flex,
  SimpleGrid,
  Link as ChakraLink,
  Container,
  VStack,
  HStack,
  Badge,
  Icon,
  useBreakpointValue,
  AspectRatio,
  Divider,
} from "@chakra-ui/react";
import { StarIcon } from "@chakra-ui/icons";
import { useCatagoriesFilterContext } from "../../Context/CatagoriesFilterContext";
import { Link } from "react-router-dom";

function FeaturedBrands() {
  const { searchbarData } = useCatagoriesFilterContext();
  const topSneakers = searchbarData.slice(0, 4);
  const featuredSneakers = searchbarData.slice(0, 8);
  
  const gridColumns = useBreakpointValue({ base: 1, md: 2, lg: 3, xl: 4 });
  const containerPadding = useBreakpointValue({ base: 4, md: 6, lg: 8 });

  const ProductCard = ({ product, isTopProduct = false }) => {
    const discount = product.originalPrice && product.price 
      ? Math.round(((parseFloat(product.originalPrice) - parseFloat(product.price)) / parseFloat(product.originalPrice)) * 100)
      : 0;

    return (
      <Box
        position="relative"
        bg="white"
        borderRadius="2xl"
        overflow="hidden"
        boxShadow="0 4px 20px rgba(0, 0, 0, 0.08)"
        transition="all 0.3s ease"
        _hover={{
          transform: "translateY(-8px)",
          boxShadow: "0 20px 40px rgba(0, 0, 0, 0.15)",
        }}
        cursor="pointer"
        border="1px solid"
        borderColor="gray.100"
      >
        {/* Sale Badge */}
        {product.isOnSale && discount > 0 && (
          <Badge
            position="absolute"
            top={3}
            left={3}
            bg="red.500"
            color="white"
            px={2}
            py={1}
            borderRadius="full"
            fontSize="xs"
            fontWeight="bold"
            zIndex={2}
          >
            -{discount}%
          </Badge>
        )}

        {/* Featured Badge */}
        {product.isFeatured && (
          <Badge
            position="absolute"
            top={3}
            right={3}
            bg="gold"
            color="black"
            px={2}
            py={1}
            borderRadius="full"
            fontSize="xs"
            fontWeight="bold"
            zIndex={2}
          >
            Featured
          </Badge>
        )}

        {/* New Arrival Badge */}
        {product.isNewArrival && (
          <Badge
            position="absolute"
            top={product.isOnSale ? 10 : 3}
            left={3}
            bg="green.500"
            color="white"
            px={2}
            py={1}
            borderRadius="full"
            fontSize="xs"
            fontWeight="bold"
            zIndex={2}
          >
            New
          </Badge>
        )}

        {/* Product Image */}
        <AspectRatio ratio={4/3}>
          <Box
            position="relative"
            overflow="hidden"
            bg="gray.50"
          >
            <Image
              src={`http://localhost:5000/uploads/${product.mainImage || product.image}`}
              alt={product.title}
              width="100%"
              height="100%"
              objectFit="cover"
              transition="transform 0.3s ease"
              _hover={{ transform: "scale(1.05)" }}
            />
            
            {/* Overlay on hover */}
            <Box
              position="absolute"
              top="0"
              left="0"
              right="0"
              bottom="0"
              bg="blackAlpha.400"
              opacity="0"
              transition="opacity 0.3s ease"
              _hover={{ opacity: 1 }}
              display="flex"
              alignItems="center"
              justifyContent="center"
            >
              <Button
                as={Link}
                to={`/Productdetails/${product._id || product.id}`}
                bg="white"
                color="black"
                size="sm"
                borderRadius="full"
                fontWeight="bold"
                _hover={{ bg: "gray.100" }}
                onClick={(e) => e.stopPropagation()}
              >
                View Details
              </Button>
            </Box>
          </Box>
        </AspectRatio>

        {/* Product Info */}
        <VStack p={4} spacing={3} align="stretch">
          {/* Brand and Category */}
          <HStack justify="space-between" align="start">
            <VStack align="start" spacing={1}>
              <Text fontSize="xs" color="gray.500" textTransform="uppercase" fontWeight="semibold">
                {product.brand}
              </Text>
              <Badge colorScheme="blue" size="sm" borderRadius="full">
                {product.categoryName}
              </Badge>
            </VStack>
            
            {/* Stock Status */}
            {!product.inStock && (
              <Badge colorScheme="red" size="sm">
                Out of Stock
              </Badge>
            )}
          </HStack>

          {/* Product Title */}
          <Heading
            size="sm"
            fontWeight="bold"
            color="gray.800"
            noOfLines={2}
            minH="40px"
          >
            {product.title}
          </Heading>

          {/* Rating and Reviews */}
          <HStack spacing={2}>
            <HStack spacing={1}>
              {[...Array(5)].map((_, i) => (
                <Icon
                  key={i}
                  as={StarIcon}
                  color={i < Math.floor(parseFloat(product.rating)) ? "yellow.400" : "gray.300"}
                  boxSize={3}
                />
              ))}
            </HStack>
            <Text fontSize="xs" color="gray.500">
              ({product.numReviews || 0})
            </Text>
            <Text fontSize="xs" color="gray.400">
              •
            </Text>
            <Text fontSize="xs" color="gray.500">
              {product.views || 0} views
            </Text>
          </HStack>

          {/* Price Section */}
          <HStack justify="space-between" align="center">
            <VStack align="start" spacing={0}>
              <HStack spacing={2}>
                <Text
                  fontSize="lg"
                  fontWeight="bold"
                  color="green.600"
                >
                  ₹{parseInt(product.price).toLocaleString()}
                </Text>
                {product.originalPrice && parseFloat(product.originalPrice) > parseFloat(product.price) && (
                  <Text
                    fontSize="sm"
                    color="gray.500"
                    textDecoration="line-through"
                  >
                    ₹{parseInt(product.originalPrice).toLocaleString()}
                  </Text>
                )}
              </HStack>
              {discount > 0 && (
                <Text fontSize="xs" color="green.600" fontWeight="semibold">
                  You save ₹{(parseFloat(product.originalPrice) - parseFloat(product.price)).toLocaleString()}
                </Text>
              )}
            </VStack>
            
            <Button
              as={Link}
              to={`/Productdetails/${product._id || product.id}`}
              size="sm"
              colorScheme="red"
              borderRadius="full"
              px={4}
              fontWeight="bold"
              isDisabled={!product.inStock}
            >
              {product.inStock ? 'Shop Now' : 'Sold Out'}
            </Button>
          </HStack>

          {/* Additional Info */}
          {product.soldCount > 0 && (
            <Text fontSize="xs" color="orange.600" fontWeight="semibold">
              {product.soldCount} sold recently
            </Text>
          )}
        </VStack>
      </Box>
    );
  };

  return (
    <Box bg="gray.50" py={{ base: 12, md: 16 }}>
      <Container maxW="7xl" px={containerPadding}>
        {/* Top Sneakers Section */}
        <VStack spacing={8} mb={16}>
          <VStack spacing={4} textAlign="center">
            <Badge
              colorScheme="red"
              px={4}
              py={2}
              borderRadius="full"
              fontSize="sm"
              fontWeight="bold"
              textTransform="uppercase"
            >
              🏆 Top Picks
            </Badge>
            <Heading
              size="2xl"
              fontWeight="black"
              bgGradient="linear(to-r, red.600, red.800)"
              bgClip="text"
              textAlign="center"
            >
              Best Selling Sneakers
            </Heading>
            <Text color="gray.600" maxW="600px" textAlign="center">
              Discover our most popular sneakers loved by thousands of customers worldwide
            </Text>
          </VStack>

          <SimpleGrid
            columns={{ base: 1, md: 2, lg: 4 }}
            spacing={6}
            w="100%"
          >
            {topSneakers.map((sneaker) => (
              <ProductCard
                key={sneaker._id || sneaker.id}
                product={sneaker}
                isTopProduct={true}
              />
            ))}
          </SimpleGrid>
        </VStack>

        <Divider my={12} />

        {/* Featured Sneakers Section */}
        <VStack spacing={8}>
          <VStack spacing={4} textAlign="center">
            <Badge
              colorScheme="purple"
              px={4}
              py={2}
              borderRadius="full"
              fontSize="sm"
              fontWeight="bold"
              textTransform="uppercase"
            >
              ✨ Featured Collection
            </Badge>
            <Heading
              size="2xl"
              fontWeight="black"
              bgGradient="linear(to-r, purple.600, blue.600)"
              bgClip="text"
              textAlign="center"
            >
              Premium Sneaker Collection
            </Heading>
            <Text color="gray.600" maxW="600px" textAlign="center">
              Handpicked premium sneakers featuring the latest designs and cutting-edge technology
            </Text>
          </VStack>

          <SimpleGrid
            columns={{ base: 1, md: 2, lg: 3, xl: 4 }}
            spacing={6}
            w="100%"
          >
            {featuredSneakers.map((sneaker) => (
              <ProductCard
                key={sneaker._id || sneaker.id}
                product={sneaker}
              />
            ))}
          </SimpleGrid>

          {/* Call to Action */}
          <VStack spacing={4} mt={12}>
            <Button
              as={Link}
              to="/ProductListingPage"
              size="lg"
              colorScheme="red"
              borderRadius="full"
              px={8}
              py={6}
              fontWeight="bold"
              fontSize="lg"
              _hover={{
                transform: "translateY(-2px)",
                boxShadow: "0 10px 25px rgba(229, 62, 62, 0.4)",
              }}
              transition="all 0.3s ease"
            >
              View All Sneakers
            </Button>
            <Text color="gray.500" fontSize="sm">
              Explore our complete collection of {searchbarData.length}+ premium sneakers
            </Text>
          </VStack>
        </VStack>
      </Container>
    </Box>
  );
}

export default FeaturedBrands;