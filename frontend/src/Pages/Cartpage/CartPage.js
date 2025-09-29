

import { Link } from "../../Utils/CustomUtils";
import { useEffect } from "react";
import {
  Header,
  Footer,
  Spinner,
} from "../../Components/AllComponentIndex";
import {
  useCartContext,
  useProductDataContext,
  useWishlistContext,
} from "../../Context/AllContextIndex";
import { removeFromCart, updateQty, loadUserCart } from "../../Services/CartServices";
import { addToWishlist, removeFromWishlistByProduct, loadUserWishlist } from "../../Services/WishlistServices";
import {
  Box,
  Image,
  Flex,
  Heading,
  Button,
  Text,
  IconButton,
  VStack,
  HStack,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Icon,
  Tooltip,
  Card,
  useToast,
  useBreakpointValue,
  Divider,
} from "@chakra-ui/react";
import { FaTrash, FaHeart, FaHeartBroken } from "react-icons/fa";

function CartPage() {
  const { dispatch: wishDispatch, wish } = useWishlistContext();
  const { isLoading } = useProductDataContext();
  const { cart, dispatch: cartDispatch } = useCartContext();
  const toast = useToast();
  const isMobile = useBreakpointValue({ base: true, md: false });

  // Load cart and wishlist data on component mount
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      loadUserCart(cartDispatch);
      loadUserWishlist(wishDispatch);
    }
  }, [cartDispatch, wishDispatch]);

  // Calculate totals using the cart data structure
  const subtotal = cart.reduce((acc, item) => acc + parseFloat(item.totalPrice || 0), 0);
  const discount = subtotal * 0.25;
  const total = subtotal - discount;

  const handleWishlistToggle = async (product) => {
    try {
      // Check if product is in wishlist using productId
      const isInWishlist = wish.some((w) => w.productId === product.id);

      if (isInWishlist) {
        // Remove from wishlist using productId
        await removeFromWishlistByProduct(product.id, wishDispatch);
        toast({ 
          title: "Removed from Wishlist", 
          status: "info", 
          duration: 3000,
          isClosable: true 
        });
      } else {
        // Add to wishlist
        await addToWishlist(product, wishDispatch);
        toast({ 
          title: "Added to Wishlist", 
          status: "success", 
          duration: 3000,
          isClosable: true 
        });
      }
    } catch (error) {
      console.error("Error toggling wishlist:", error);
      toast({ 
        title: "Error updating wishlist", 
        status: "error", 
        duration: 3000,
        isClosable: true 
      });
    }
  };

  const handleRemoveFromCart = async (cartItemId) => {
    try {
      await removeFromCart(cartItemId, cartDispatch);
      toast({ 
        title: "Removed from Cart", 
        status: "warning", 
        duration: 3000,
        isClosable: true 
      });
    } catch (error) {
      console.error("Error removing from cart:", error);
      toast({ 
        title: "Error removing item", 
        status: "error", 
        duration: 3000,
        isClosable: true 
      });
    }
  };

  const handleQuantityUpdate = async (action, cartItemId) => {
    try {
      await updateQty(action, cartItemId, cartDispatch);
      // Toast is handled in the service
    } catch (error) {
      console.error("Error updating quantity:", error);
      toast({ 
        title: "Error updating quantity", 
        status: "error", 
        duration: 3000,
        isClosable: true 
      });
    }
  };

  // Check if a product is in wishlist
  const isProductInWishlist = (productId) => {
    return wish.some((w) => w.productId === productId);
  };

  return (
    <Box bg="gray.100" minHeight="100vh" display="flex" flexDirection="column">
      <Header />
      <Box flex={1} px={isMobile ? 4 : 0}>
        {isLoading ? (
          <Flex justify="center" align="center" height="60vh">
            <Spinner size="xl" />
          </Flex>
        ) : cart.length === 0 ? (
          <Flex justify="center" align="center" height="60vh" direction="column">
            <Heading size="lg" color="gray.600" mb={4}>
              There are no items in your Cart
            </Heading>
            <Link to="/">
              <Button colorScheme="teal" size="lg">
                Continue Shopping
              </Button>
            </Link>
          </Flex>
        ) : (
          <Box maxW="6xl" mx="auto" mt={10} mb={10}>
            <VStack spacing={8} align="stretch">
              <Heading size="xl" textAlign="center" color="gray.700">
                Shopping Cart ({cart.length} items)
              </Heading>
              
              {isMobile ? (
                // Mobile Card Layout
                <VStack spacing={4}>
                  {cart.map((cartItem) => {
                    const product = cartItem.product;
                    const cartId = cartItem.id;
                    
                    return (
                      <Card key={cartId} p={4} w="full" boxShadow="md">
                        <VStack spacing={3}>
                          <Image
                            boxSize="120px"
                            borderRadius="md"
                            objectFit="cover"
                            src={
                              product.mainImage && product.mainImage.startsWith("http")
                                ? product.mainImage
                                : `http://localhost:5000/uploads/${product.mainImage}`
                            }
                            alt={product.title}
                            fallbackSrc="/default-avatar.png"
                          />
                          <Text fontWeight="bold" fontSize="lg" textAlign="center">
                            {product.title}
                          </Text>
                          <Text fontSize="xl" color="teal.500" fontWeight="semibold">
                            ₹{cartItem.price} x {cartItem.quantity} = ₹{cartItem.totalPrice}
                          </Text>
                          
                          <HStack spacing={4}>
                            <Button
                              size="sm"
                              onClick={() => handleQuantityUpdate("decrement", cartId)}
                              isDisabled={cartItem.quantity <= 1}
                            >
                              -
                            </Button>
                            <Text fontSize="lg" fontWeight="semibold" minW="40px" textAlign="center">
                              {cartItem.quantity}
                            </Text>
                            <Button
                              size="sm"
                              onClick={() => handleQuantityUpdate("increment", cartId)}
                            >
                              +
                            </Button>
                          </HStack>

                          <HStack spacing={4}>
                            <Tooltip label={isProductInWishlist(product.id) ? "Remove from Wishlist" : "Add to Wishlist"}>
                              <IconButton
                                size="md"
                                colorScheme={isProductInWishlist(product.id) ? "red" : "gray"}
                                variant={isProductInWishlist(product.id) ? "solid" : "outline"}
                                icon={
                                  isProductInWishlist(product.id) ? (
                                    <Icon as={FaHeartBroken} />
                                  ) : (
                                    <Icon as={FaHeart} />
                                  )
                                }
                                aria-label="Toggle Wishlist"
                                onClick={() => handleWishlistToggle(product)}
                              />
                            </Tooltip>
                            
                            <Tooltip label="Remove from Cart">
                              <IconButton
                                size="md"
                                colorScheme="red"
                                variant="outline"
                                icon={<Icon as={FaTrash} />}
                                aria-label="Remove from Cart"
                                onClick={() => handleRemoveFromCart(cartId)}
                              />
                            </Tooltip>
                          </HStack>
                        </VStack>
                      </Card>
                    );
                  })}
                </VStack>
              ) : (
                // Desktop Table Layout
                <Card p={6} boxShadow="xl" borderRadius="xl" bg="white">
                  <Table variant="simple" size="lg">
                    <Thead bg="gray.50">
                      <Tr>
                        <Th fontSize="md">Product</Th>
                        <Th fontSize="md">Image</Th>
                        <Th fontSize="md">Price</Th>
                        <Th fontSize="md">Quantity</Th>
                        <Th fontSize="md">Total</Th>
                        <Th fontSize="md">Wishlist</Th>
                        <Th fontSize="md">Remove</Th>
                      </Tr>
                    </Thead>
                    <Tbody>
                      {cart.map((cartItem) => {
                        const product = cartItem.product;
                        const cartId = cartItem.id;

                        return (
                          <Tr key={cartId}>
                            <Td>
                              <VStack align="start" spacing={1}>
                                <Text fontWeight="bold" fontSize="lg" noOfLines={2}>
                                  {product.title}
                                </Text>
                                <Text fontSize="sm" color="gray.600">
                                  Size: {cartItem.size} | Color: {cartItem.color}
                                </Text>
                              </VStack>
                            </Td>
                            <Td>
                              <Image
                                boxSize="80px"
                                borderRadius="md"
                                objectFit="cover"
                                src={
                                  product.mainImage && product.mainImage.startsWith("http")
                                    ? product.mainImage
                                    : `http://localhost:5000/uploads/${product.mainImage}`
                                }
                                alt={product.title}
                                fallbackSrc="/default-avatar.png"
                              />
                            </Td>
                            <Td>
                              <Text fontSize="lg" fontWeight="semibold">
                                ₹{cartItem.price}
                              </Text>
                            </Td>
                            <Td>
                              <HStack spacing={2}>
                                <Button
                                  size="sm"
                                  onClick={() => handleQuantityUpdate("decrement", cartId)}
                                  isDisabled={cartItem.quantity <= 1}
                                >
                                  -
                                </Button>
                                <Text fontSize="lg" fontWeight="semibold" minW="40px" textAlign="center">
                                  {cartItem.quantity}
                                </Text>
                                <Button
                                  size="sm"
                                  onClick={() => handleQuantityUpdate("increment", cartId)}
                                >
                                  +
                                </Button>
                              </HStack>
                            </Td>
                            <Td>
                              <Text fontSize="lg" fontWeight="bold" color="teal.600">
                                ₹{cartItem.totalPrice}
                              </Text>
                            </Td>
                            <Td>
                              <Tooltip label={isProductInWishlist(product.id) ? "Remove from Wishlist" : "Add to Wishlist"}>
                                <IconButton
                                  size="md"
                                  colorScheme={isProductInWishlist(product.id) ? "red" : "gray"}
                                  variant={isProductInWishlist(product.id) ? "solid" : "outline"}
                                  icon={
                                    isProductInWishlist(product.id) ? (
                                      <Icon as={FaHeartBroken} />
                                    ) : (
                                      <Icon as={FaHeart} />
                                    )
                                  }
                                  aria-label="Toggle Wishlist"
                                  onClick={() => handleWishlistToggle(product)}
                                />
                              </Tooltip>
                            </Td>
                            <Td>
                              <Tooltip label="Remove from Cart">
                                <IconButton
                                  size="md"
                                  colorScheme="red"
                                  variant="outline"
                                  icon={<Icon as={FaTrash} />}
                                  aria-label="Remove from Cart"
                                  onClick={() => handleRemoveFromCart(cartId)}
                                />
                              </Tooltip>
                            </Td>
                          </Tr>
                        );
                      })}
                    </Tbody>
                  </Table>
                </Card>
              )}

              {/* Order Summary */}
              <Card p={8} boxShadow="2xl" borderRadius="xl" bg="white" maxW="md" alignSelf={isMobile ? "stretch" : "flex-end"}>
                <VStack spacing={6} align="stretch">
                  <Heading size="lg" textAlign="center" color="gray.700">
                    Order Summary
                  </Heading>
                  
                  <VStack spacing={4} align="stretch">
                    <Flex justify="space-between" align="center">
                      <Text fontSize="lg" color="gray.600">
                        Subtotal ({cart.length} items)
                      </Text>
                      <Text fontSize="lg" fontWeight="semibold">
                        ₹{subtotal.toFixed(2)}
                      </Text>
                    </Flex>
                    
                    <Flex justify="space-between" align="center">
                      <Text fontSize="lg" color="gray.600">
                        Discount (25%)
                      </Text>
                      <Text fontSize="lg" fontWeight="semibold" color="green.500">
                        - ₹{discount.toFixed(2)}
                      </Text>
                    </Flex>
                    
                    <Divider />
                    
                    <Flex justify="space-between" align="center">
                      <Text fontSize="xl" fontWeight="bold" color="gray.800">
                        Total Amount
                      </Text>
                      <Text fontSize="2xl" fontWeight="bold" color="teal.600">
                        ₹{total.toFixed(2)}
                      </Text>
                    </Flex>
                  </VStack>
                  
                  <VStack spacing={3}>
                    <Link to="/Checkoutpage" style={{ width: '100%' }}>
                      <Button 
                        colorScheme="teal" 
                        size="lg" 
                        w="full" 
                        py={6}
                        fontSize="lg"
                        rightIcon={<FaHeart />}
                      >
                        Proceed to Checkout
                      </Button>
                    </Link>
                    
                    <Link to="/" style={{ width: '100%' }}>
                      <Button 
                        variant="outline" 
                        colorScheme="teal" 
                        size="lg" 
                        w="full"
                        py={6}
                        fontSize="lg"
                      >
                        Continue Shopping
                      </Button>
                    </Link>
                  </VStack>
                </VStack>
              </Card>
            </VStack>
          </Box>
        )}
      </Box>
      <Footer />
    </Box>
  );
}

export default CartPage;