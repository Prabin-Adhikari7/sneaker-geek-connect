

// import React, { useState, useEffect } from "react";
// import { loadStripe } from '@stripe/stripe-js';
// import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
// import {
//   AddAddress,
//   Spinner,
// } from "../AllComponentIndex";
// import {
//   useAddressContext,
//   useCartContext,
//   useProductDataContext,
// } from "../../Context/AllContextIndex";
// import { loadUserCart } from "../../Services/CartServices";
// import { loadUserAddresses } from "../../Services/AddressServices";
// import { 
//   initiateStripePayment, 
//   formatAmount,
//   getStripeKeyHandler,
//   verifyPaymentHandler 
// } from "../../Services/PaymentServices";
// import {
//   Box,
//   Button,
//   Flex,
//   Grid,
//   GridItem,
//   Heading,
//   Text,
//   Table,
//   Thead,
//   Tbody,
//   Tr,
//   Th,
//   Td,
//   TableCaption,
//   TableContainer,
//   useBreakpointValue,
//   VStack,
//   HStack,
//   Card,
//   CardBody,
//   Radio,
//   RadioGroup,
//   Stack,
//   Alert,
//   AlertIcon,
//   AlertTitle,
//   AlertDescription,
//   Divider,
//   useToast,
//   Image,
//   Badge,
// } from "@chakra-ui/react";
// import { createOrder } from "../../Services/OrderService";

// // Initialize Stripe outside component
// let stripePromise = null;

// const getStripe = async () => {
//   if (!stripePromise) {
//     try {
//       const keyResponse = await getStripeKeyHandler();
//       if (keyResponse.success) {
//         stripePromise = loadStripe(keyResponse.data.publishableKey);
//       }
//     } catch (error) {
//       console.error('Failed to load Stripe key:', error);
//     }
//   }
//   return stripePromise;
// };

// // Payment Form Component with Stripe Elements
// const PaymentForm = ({ amount, orderId, selectedAddress, onSuccess, onError }) => {
//   const stripe = useStripe();
//   const elements = useElements();
//   const [isLoading, setIsLoading] = useState(false);
//   const [clientSecret, setClientSecret] = useState('');
//   const [error, setError] = useState(null);
//   const toast = useToast();

//   // Create PaymentIntent when component mounts
//   useEffect(() => {
//     const createPaymentIntent = async () => {
//       try {
//         const result = await initiateStripePayment({
//           amount: amount, // Amount in rupees
//           currency: 'INR',
//           orderId: orderId
//         }, {});

//         if (result.success) {
//           setClientSecret(result.clientSecret);
//         }
//       } catch (err) {
//         setError('Failed to create payment intent');
//         console.error('Payment intent creation error:', err);
//       }
//     };

//     if (amount > 0 && orderId) {
//       createPaymentIntent();
//     }
//   }, [amount, orderId]);

//   const handleSubmit = async (event) => {
//     event.preventDefault();

//     if (!stripe || !elements || !clientSecret) {
//       setError('Payment system not ready');
//       return;
//     }

//     setIsLoading(true);
//     setError(null);

//     const cardElement = elements.getElement(CardElement);

//     // Confirm payment with Stripe
//     const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(
//       clientSecret,
//       {
//         payment_method: {
//           card: cardElement,
//           billing_details: {
//             name: selectedAddress?.fullName || 'Customer',
//             email: selectedAddress?.email || '',
//             phone: selectedAddress?.phone || '',
//           },
//         },
//       }
//     );

//     setIsLoading(false);

//     if (stripeError) {
//       setError(stripeError.message);
//       onError && onError(stripeError);
//     } else if (paymentIntent && paymentIntent.status === 'succeeded') {
//       // Verify payment on backend
//       try {
//         await verifyPaymentHandler({
//           paymentIntentId: paymentIntent.id,
//           orderId: orderId
//         });
//         onSuccess && onSuccess(paymentIntent);
//       } catch (verifyError) {
//         setError('Payment succeeded but verification failed');
//         console.error('Payment verification error:', verifyError);
//       }
//     }
//   };

//   const cardElementOptions = {
//     style: {
//       base: {
//         fontSize: '16px',
//         color: '#424770',
//         '::placeholder': {
//           color: '#aab7c4',
//         },
//         padding: '10px 14px',
//       },
//       invalid: {
//         color: '#9e2146',
//       },
//     },
//     hidePostalCode: true,
//   };

//   return (
//     <Card>
//       <CardBody>
//         <VStack spacing={4} align="stretch">
//           <Heading size="md" color="gray.700">
//             Payment Details
//           </Heading>
          
//           {error && (
//             <Alert status="error" borderRadius="md">
//               <AlertIcon />
//               <AlertDescription>{error}</AlertDescription>
//             </Alert>
//           )}

//           <form onSubmit={handleSubmit}>
//             <VStack spacing={4} align="stretch">
//               <Box
//                 p={3}
//                 borderWidth={1}
//                 borderRadius="md"
//                 borderColor="gray.300"
//                 _hover={{ borderColor: 'teal.400' }}
//                 _focus={{ borderColor: 'teal.500', boxShadow: '0 0 0 1px teal.500' }}
//               >
//                 <CardElement options={cardElementOptions} />
//               </Box>

//               <Button
//                 type="submit"
//                 colorScheme="teal"
//                 size="lg"
//                 isLoading={isLoading}
//                 loadingText="Processing Payment..."
//                 isDisabled={!stripe || !clientSecret}
//                 w="full"
//               >
//                 Pay ₹{amount.toFixed(2)}
//               </Button>
//             </VStack>
//           </form>

//           <Text fontSize="sm" color="gray.500" textAlign="center">
//             Your payment information is secure and encrypted
//           </Text>
//         </VStack>
//       </CardBody>
//     </Card>
//   );
// };



// function Checkout() {
//   const { cart, dispatch: cartDispatch } = useCartContext();
//   const { addresses = [], dispatch: addressDispatch } = useAddressContext();
//   const { isLoading } = useProductDataContext();
//   const [selectedAddress, setSelectedAddress] = useState("");
//   const [paymentLoading, setPaymentLoading] = useState(false);
//   const [addressLoading, setAddressLoading] = useState(true);
//   const [createdOrder, setCreatedOrder] = useState(null);
//   const [showPayment, setShowPayment] = useState(false);
//   const [stripeLoaded, setStripeLoaded] = useState(false);
//   const toast = useToast();
//   const isMobile = useBreakpointValue({ base: true, md: false });

//   // Load Stripe
//   useEffect(() => {
//     getStripe().then((stripe) => {
//       if (stripe) {
//         setStripeLoaded(true);
//       }
//     });
//   }, []);

//   // Load cart and address data on component mount
//   useEffect(() => {
//     const token = localStorage.getItem("token");
//     if (token) {
//       loadUserCart(cartDispatch);
//       loadAddressesData();
//     }
//   }, [cartDispatch, addressDispatch]);

//   // Set default selected address
//   useEffect(() => {
//     if (addresses && addresses.length > 0) {
//       const defaultAddress = addresses.find(addr => addr.isDefault);
//       if (defaultAddress) {
//         setSelectedAddress(defaultAddress.id.toString());
//       } else {
//         setSelectedAddress(addresses[0].id.toString());
//       }
//     }
//   }, [addresses]);

//   const loadAddressesData = async () => {
//     try {
//       setAddressLoading(true);
//       await loadUserAddresses(addressDispatch);
//     } catch (error) {
//       console.error("Error loading addresses:", error);
//       toast({
//         title: "Error loading addresses",
//         status: "error",
//         duration: 3000,
//         isClosable: true,
//       });
//     } finally {
//       setAddressLoading(false);
//     }
//   };

//   // Calculate totals
//   const subtotal = cart.reduce((acc, item) => acc + parseFloat(item.totalPrice || 0), 0);
//   const discount = subtotal * 0.25;
//   const deliveryCharges = subtotal > 500 ? 0 : 50;
//   const total = subtotal - discount + deliveryCharges;

//   const handleCreateOrder = async () => {
//     try {
//       if (!selectedAddress) {
//         toast({
//           title: "Please select an address",
//           status: "warning",
//           duration: 3000,
//           isClosable: true,
//         });
//         return;
//       }

//       if (cart.length === 0) {
//         toast({
//           title: "Your cart is empty",
//           status: "warning",
//           duration: 3000,
//           isClosable: true,
//         });
//         return;
//       }

//       setPaymentLoading(true);

//       // Get selected address details
//       const address = addresses.find(addr => addr.id.toString() === selectedAddress);

//       // Create the order in your database
//       const orderRequestData = {
//         shippingAddress: address,
//         addressId: parseInt(selectedAddress),
//         paymentMethod: 'stripe',
//         notes: `Payment via Stripe for ${cart.length} items`
//       };

//       const orderResponse = await createOrder(orderRequestData, null);
//       const order = orderResponse.data.order;
      
//       setCreatedOrder(order);
//       setShowPayment(true);

//       toast({
//         title: "Order created successfully",
//         description: "Please complete the payment",
//         status: "success",
//         duration: 3000,
//         isClosable: true,
//       });

//     } catch (error) {
//       console.error("Order creation error:", error);
//       toast({
//         title: "Failed to create order",
//         description: error.message || "Something went wrong. Please try again.",
//         status: "error",
//         duration: 5000,
//         isClosable: true,
//       });
//     } finally {
//       setPaymentLoading(false);
//     }
//   };

//   const handlePaymentSuccess = (paymentIntent) => {
//     toast({
//       title: "Payment Successful!",
//       description: "Your order has been placed successfully.",
//       status: "success",
//       duration: 5000,
//       isClosable: true,
//     });

//     setTimeout(() => {
//       window.location.href = `/ordersuccess/${createdOrder.id}`;
//     }, 2000);
//   };

//   const handlePaymentError = (error) => {
//     toast({
//       title: "Payment Failed",
//       description: error.message || "Something went wrong. Please try again.",
//       status: "error",
//       duration: 5000,
//       isClosable: true,
//     });
//   };

//   const handleAddressSelect = (addressId) => {
//     setSelectedAddress(addressId);
//   };

//   if (isLoading) {
//     return (
//       <Flex justify="center" align="center" height="60vh">
//         <Spinner size="xl" />
//       </Flex>
//     );
//   }

//   return (
//     <Box maxW="7xl" mx="auto" px={isMobile ? 4 : 8} py={6}>
//       <VStack spacing={8} align="stretch">
//         <Heading size="xl" textAlign="center" color="gray.700">
//           Checkout
//         </Heading>

//         {cart.length === 0 ? (
//           <Alert status="warning" borderRadius="lg">
//             <AlertIcon />
//             <Box>
//               <AlertTitle>Your cart is empty!</AlertTitle>
//               <AlertDescription>
//                 Add some items to your cart before proceeding to checkout.
//               </AlertDescription>
//             </Box>
//           </Alert>
//         ) : (
//           <Grid templateColumns={{ base: "1fr", lg: showPayment ? "1fr 1fr 1fr" : "2fr 1fr" }} gap={8}>
//             {/* Left Column - Cart Items and Address */}
//             <VStack spacing={6} align="stretch">
//               {/* Cart Items */}
//               <Card>
//                 <CardBody>
//                   <Heading size="lg" mb={6} color="gray.700">
//                     Order Summary ({cart.length} items)
//                   </Heading>

//                   {isMobile ? (
//                     // Mobile layout - Cards
//                     <VStack spacing={4}>
//                       {cart.map((cartItem) => {
//                         const product = cartItem.product;
//                         return (
//                           <Box key={cartItem.id} p={4} borderWidth={1} borderRadius="md" w="full">
//                             <HStack spacing={4}>
//                               <Image
//                                 boxSize="60px"
//                                 borderRadius="md"
//                                 objectFit="cover"
//                                 src={
//                                   product.mainImage && product.mainImage.startsWith("http")
//                                     ? product.mainImage
//                                     : `http://localhost:5000/uploads/${product.mainImage}`
//                                 }
//                                 alt={product.title}
//                                 fallbackSrc="/default-avatar.png"
//                               />
//                               <VStack align="start" flex={1} spacing={1}>
//                                 <Text fontWeight="semibold" fontSize="sm" noOfLines={2}>
//                                   {product.title}
//                                 </Text>
//                                 <HStack>
//                                   <Text fontSize="sm" color="gray.600">
//                                     Qty: {cartItem.quantity}
//                                   </Text>
//                                   <Text fontSize="sm" color="gray.600">
//                                     ₹{cartItem.price} each
//                                   </Text>
//                                 </HStack>
//                                 <Text fontWeight="bold" color="teal.600">
//                                   ₹{cartItem.totalPrice}
//                                 </Text>
//                               </VStack>
//                             </HStack>
//                           </Box>
//                         );
//                       })}
//                     </VStack>
//                   ) : (
//                     // Desktop layout - Table
//                     <TableContainer>
//                       <Table variant="simple">
//                         <Thead bg="gray.50">
//                           <Tr>
//                             <Th>Product</Th>
//                             <Th>Quantity</Th>
//                             <Th>Price</Th>
//                             <Th>Total</Th>
//                           </Tr>
//                         </Thead>
//                         <Tbody>
//                           {cart.map((cartItem) => {
//                             const product = cartItem.product;
//                             return (
//                               <Tr key={cartItem.id}>
//                                 <Td>
//                                   <HStack spacing={3}>
//                                     <Image
//                                       boxSize="50px"
//                                       borderRadius="md"
//                                       objectFit="cover"
//                                       src={
//                                         product.mainImage && product.mainImage.startsWith("http")
//                                           ? product.mainImage
//                                           : `http://localhost:5000/uploads/${product.mainImage}`
//                                       }
//                                       alt={product.title}
//                                       fallbackSrc="/default-avatar.png"
//                                     />
//                                     <VStack align="start" spacing={0}>
//                                       <Text fontWeight="semibold" noOfLines={1}>
//                                         {product.title}
//                                       </Text>
//                                       <Text fontSize="sm" color="gray.600">
//                                         {cartItem.size} | {cartItem.color}
//                                       </Text>
//                                     </VStack>
//                                   </HStack>
//                                 </Td>
//                                 <Td>
//                                   <Badge colorScheme="blue" variant="subtle">
//                                     {cartItem.quantity}
//                                   </Badge>
//                                 </Td>
//                                 <Td>₹{cartItem.price}</Td>
//                                 <Td fontWeight="bold">₹{cartItem.totalPrice}</Td>
//                               </Tr>
//                             );
//                           })}
//                         </Tbody>
//                       </Table>
//                     </TableContainer>
//                   )}
//                 </CardBody>
//               </Card>

//               {/* Delivery Address - Hide when showing payment */}
//               {!showPayment && (
//                 <Card>
//                   <CardBody>
//                     <Flex align="center" justify="space-between" mb={6}>
//                       <Heading size="lg" color="gray.700">
//                         Delivery Address
//                       </Heading>
//                       <AddAddress />
//                     </Flex>

//                     {addressLoading ? (
//                       <Flex justify="center" align="center" height="200px">
//                         <Spinner size="lg" />
//                       </Flex>
//                     ) : addresses.length === 0 ? (
//                       <Alert status="info" borderRadius="lg">
//                         <AlertIcon />
//                         <Box>
//                           <AlertTitle>No addresses found!</AlertTitle>
//                           <AlertDescription>
//                             Please add a delivery address to proceed with your order.
//                           </AlertDescription>
//                         </Box>
//                       </Alert>
//                     ) : (
//                       <RadioGroup value={selectedAddress} onChange={handleAddressSelect}>
//                         <Stack spacing={4}>
//                           {addresses.map((address) => (
//                             <Box
//                               key={address.id}
//                               p={4}
//                               borderWidth={selectedAddress === address.id.toString() ? 2 : 1}
//                               borderColor={selectedAddress === address.id.toString() ? "teal.500" : "gray.200"}
//                               borderRadius="lg"
//                               bg={selectedAddress === address.id.toString() ? "teal.50" : "white"}
//                               cursor="pointer"
//                               onClick={() => handleAddressSelect(address.id.toString())}
//                               _hover={{ borderColor: "teal.300" }}
//                               transition="all 0.2s"
//                             >
//                               <HStack spacing={4} align="start">
//                                 <Radio value={address.id.toString()} colorScheme="teal" mt={1} />
//                                 <VStack align="start" spacing={2} flex={1}>
//                                   <HStack>
//                                     <Text fontWeight="bold" fontSize="lg">
//                                       {address.fullName}
//                                     </Text>
//                                     {address.isDefault && (
//                                       <Badge colorScheme="green" variant="subtle">
//                                         Default
//                                       </Badge>
//                                     )}
//                                     <Badge colorScheme="blue" variant="outline">
//                                       {address.addressType}
//                                     </Badge>
//                                   </HStack>
//                                   <Text color="gray.600">
//                                     {address.address}, {address.city}, {address.state} - {address.pincode}
//                                   </Text>
//                                   <Text color="gray.600" fontSize="sm">
//                                     Phone: {address.phone}
//                                   </Text>
//                                 </VStack>
//                               </HStack>
//                             </Box>
//                           ))}
//                         </Stack>
//                       </RadioGroup>
//                     )}
//                   </CardBody>
//                 </Card>
//               )}
//             </VStack>

//             {/* Middle Column - Payment Form (shown only when showPayment is true) */}
//             {showPayment && stripeLoaded && (
//               <Elements stripe={getStripe()}>
//                 <PaymentForm
//                   amount={total}
//                   orderId={createdOrder?.id}
//                   selectedAddress={addresses.find(addr => addr.id.toString() === selectedAddress)}
//                   onSuccess={handlePaymentSuccess}
//                   onError={handlePaymentError}
//                 />
//               </Elements>
//             )}

//             {/* Right Column - Price Summary */}
//             <Card h="fit-content" position="sticky" top={4}>
//               <CardBody>
//                 <VStack spacing={6} align="stretch">
//                   <Heading size="lg" color="gray.700">
//                     Price Details
//                   </Heading>

//                   <VStack spacing={4} align="stretch">
//                     <Flex justify="space-between" align="center">
//                       <Text color="gray.600">
//                         Price ({cart.length} items)
//                       </Text>
//                       <Text fontWeight="semibold">
//                         ₹{subtotal.toFixed(2)}
//                       </Text>
//                     </Flex>

//                     <Flex justify="space-between" align="center">
//                       <Text color="gray.600">Discount (25%)</Text>
//                       <Text fontWeight="semibold" color="green.500">
//                         - ₹{discount.toFixed(2)}
//                       </Text>
//                     </Flex>

//                     <Flex justify="space-between" align="center">
//                       <Text color="gray.600">Delivery Charges</Text>
//                       <Text fontWeight="semibold" color={deliveryCharges === 0 ? "green.500" : "gray.700"}>
//                         {deliveryCharges === 0 ? "FREE" : `₹${deliveryCharges.toFixed(2)}`}
//                       </Text>
//                     </Flex>

//                     {deliveryCharges === 0 && (
//                       <Text fontSize="sm" color="green.600">
//                         🎉 You saved ₹50 on delivery!
//                       </Text>
//                     )}

//                     <Divider />

//                     <Flex justify="space-between" align="center">
//                       <Text fontSize="xl" fontWeight="bold" color="gray.800">
//                         Total Amount
//                       </Text>
//                       <Text fontSize="2xl" fontWeight="bold" color="teal.600">
//                         ₹{total.toFixed(2)}
//                       </Text>
//                     </Flex>

//                     <Text fontSize="sm" color="gray.500" textAlign="center">
//                       You will save ₹{discount.toFixed(2)} on this order
//                     </Text>
//                   </VStack>

//                   <VStack spacing={3}>
//                     {!showPayment ? (
//                       <Button
//                         colorScheme="teal"
//                         size="lg"
//                         w="full"
//                         py={6}
//                         fontSize="lg"
//                         onClick={handleCreateOrder}
//                         isLoading={paymentLoading}
//                         loadingText="Creating Order..."
//                         isDisabled={!selectedAddress || cart.length === 0 || addresses.length === 0}
//                       >
//                         Proceed to Payment
//                       </Button>
//                     ) : (
//                       <Alert status="info" borderRadius="md">
//                         <AlertIcon />
//                         <AlertDescription>
//                           Complete your payment using the form on the left
//                         </AlertDescription>
//                       </Alert>
//                     )}

//                     {(!selectedAddress && addresses.length > 0) && (
//                       <Text fontSize="sm" color="red.500" textAlign="center">
//                         Please select a delivery address
//                       </Text>
//                     )}

//                     {addresses.length === 0 && (
//                       <Text fontSize="sm" color="red.500" textAlign="center">
//                         Please add a delivery address to proceed
//                       </Text>
//                     )}
//                   </VStack>
//                 </VStack>
//               </CardBody>
//             </Card>
//           </Grid>
//         )}
//       </VStack>
//     </Box>
//   );
// }

// export default Checkout;

import React, { useState, useEffect } from "react";
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import {
  AddAddress,
  Spinner,
} from "../AllComponentIndex";
import {
  useAddressContext,
  useCartContext,
  useProductDataContext,
} from "../../Context/AllContextIndex";
import { loadUserCart } from "../../Services/CartServices";
import { loadUserAddresses } from "../../Services/AddressServices";
import { 
  initiateStripePayment, 
  formatAmount,
  getStripeKeyHandler,
  verifyPaymentHandler 
} from "../../Services/PaymentServices";
import {
  Box,
  Button,
  Flex,
  Grid,
  GridItem,
  Heading,
  Text,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  TableCaption,
  TableContainer,
  useBreakpointValue,
  VStack,
  HStack,
  Card,
  CardBody,
  CardHeader,
  Radio,
  RadioGroup,
  Stack,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  Divider,
  useToast,
  Image,
  Badge,
  Container,
  Icon,
  SimpleGrid,
  Skeleton,
  SkeletonText,
  useColorModeValue,
} from "@chakra-ui/react";
import { createOrder } from "../../Services/OrderService";
import { FiShoppingCart, FiMapPin, FiCreditCard, FiTruck, FiGift, FiShield } from 'react-icons/fi';

// Initialize Stripe outside component
let stripePromise = null;

const getStripe = async () => {
  if (!stripePromise) {
    try {
      const keyResponse = await getStripeKeyHandler();
      if (keyResponse.success) {
        stripePromise = loadStripe(keyResponse.data.publishableKey);
      }
    } catch (error) {
      console.error('Failed to load Stripe key:', error);
    }
  }
  return stripePromise;
};

// Enhanced Payment Form Component
const PaymentForm = ({ amount, orderId, selectedAddress, onSuccess, onError }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isLoading, setIsLoading] = useState(false);
  const [clientSecret, setClientSecret] = useState('');
  const [error, setError] = useState(null);
  const toast = useToast();
  
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.600');

  // Create PaymentIntent when component mounts
  useEffect(() => {
    const createPaymentIntent = async () => {
      try {
        const result = await initiateStripePayment({
          amount: amount,
          currency: 'INR',
          orderId: orderId
        }, {});

        if (result.success) {
          setClientSecret(result.clientSecret);
        }
      } catch (err) {
        setError('Failed to create payment intent');
        console.error('Payment intent creation error:', err);
      }
    };

    if (amount > 0 && orderId) {
      createPaymentIntent();
    }
  }, [amount, orderId]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!stripe || !elements || !clientSecret) {
      setError('Payment system not ready');
      return;
    }

    setIsLoading(true);
    setError(null);

    const cardElement = elements.getElement(CardElement);

    const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(
      clientSecret,
      {
        payment_method: {
          card: cardElement,
          billing_details: {
            name: selectedAddress?.fullName || 'Customer',
            email: selectedAddress?.email || '',
            phone: selectedAddress?.phone || '',
          },
        },
      }
    );

    setIsLoading(false);

    if (stripeError) {
      setError(stripeError.message);
      onError && onError(stripeError);
    } else if (paymentIntent && paymentIntent.status === 'succeeded') {
      try {
        await verifyPaymentHandler({
          paymentIntentId: paymentIntent.id,
          orderId: orderId
        });
        onSuccess && onSuccess(paymentIntent);
      } catch (verifyError) {
        setError('Payment succeeded but verification failed');
        console.error('Payment verification error:', verifyError);
      }
    }
  };

  const cardElementOptions = {
    style: {
      base: {
        fontSize: '16px',
        color: '#2D3748',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        '::placeholder': {
          color: '#A0AEC0',
        },
        padding: '12px 16px',
      },
      invalid: {
        color: '#E53E3E',
      },
    },
    hidePostalCode: true,
  };

  return (
    <Card 
      shadow="xl" 
      borderRadius="2xl" 
      bg={cardBg}
      border="1px solid"
      borderColor={borderColor}
    >
      <CardHeader pb={2}>
        <HStack spacing={3}>
          <Icon as={FiCreditCard} color="teal.500" boxSize={6} />
          <Heading size="lg" color="gray.700" fontWeight="600">
            Payment Details
          </Heading>
        </HStack>
      </CardHeader>

      <CardBody pt={4}>
        <VStack spacing={6} align="stretch">
          {error && (
            <Alert status="error" borderRadius="xl" variant="left-accent">
              <AlertIcon />
              <AlertDescription fontWeight="500">{error}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
            <VStack spacing={6} align="stretch">
              <Box>
                <Text fontSize="sm" fontWeight="600" color="gray.600" mb={3}>
                  Card Information
                </Text>
                <Box
                  p={4}
                  borderWidth={2}
                  borderRadius="xl"
                  borderColor="gray.200"
                  bg="gray.50"
                  _hover={{ borderColor: 'teal.300', bg: 'white' }}
                  _focusWithin={{ 
                    borderColor: 'teal.500', 
                    boxShadow: '0 0 0 1px teal.500',
                    bg: 'white'
                  }}
                  transition="all 0.2s ease"
                >
                  <CardElement options={cardElementOptions} />
                </Box>
              </Box>

              <VStack spacing={3}>
                <Button
                  type="submit"
                  colorScheme="teal"
                  size="lg"
                  height="56px"
                  borderRadius="xl"
                  fontSize="lg"
                  fontWeight="600"
                  isLoading={isLoading}
                  loadingText="Processing Payment..."
                  isDisabled={!stripe || !clientSecret}
                  w="full"
                  leftIcon={<Icon as={FiShield} />}
                  _hover={{ transform: 'translateY(-1px)', shadow: 'lg' }}
                  transition="all 0.2s ease"
                >
                  Pay ₹{amount.toFixed(2)}
                </Button>

                <HStack spacing={4} justify="center" pt={2}>
                  <Text fontSize="xs" color="gray.500" textAlign="center">
                    🔒 Secured by Stripe
                  </Text>
                  <Text fontSize="xs" color="gray.500">
                    256-bit SSL encrypted
                  </Text>
                </HStack>
              </VStack>
            </VStack>
          </form>
        </VStack>
      </CardBody>
    </Card>
  );
};

// Enhanced Loading Skeleton Component
const CheckoutSkeleton = () => (
  <Container maxW="7xl" px={{ base: 4, md: 8 }} py={8}>
    <VStack spacing={8}>
      <Skeleton height="40px" width="200px" borderRadius="md" />
      <SimpleGrid columns={{ base: 1, lg: 3 }} spacing={8} w="full">
        <GridItem colSpan={{ base: 1, lg: 2 }}>
          <VStack spacing={6}>
            <Card w="full">
              <CardBody>
                <SkeletonText mt="4" noOfLines={8} spacing="4" />
              </CardBody>
            </Card>
            <Card w="full">
              <CardBody>
                <SkeletonText mt="4" noOfLines={6} spacing="4" />
              </CardBody>
            </Card>
          </VStack>
        </GridItem>
        <GridItem>
          <Card>
            <CardBody>
              <SkeletonText mt="4" noOfLines={8} spacing="4" />
            </CardBody>
          </Card>
        </GridItem>
      </SimpleGrid>
    </VStack>
  </Container>
);

function Checkout() {
  const { cart, dispatch: cartDispatch } = useCartContext();
  const { addresses = [], dispatch: addressDispatch } = useAddressContext();
  const { isLoading } = useProductDataContext();
  const [selectedAddress, setSelectedAddress] = useState("");
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [addressLoading, setAddressLoading] = useState(true);
  const [createdOrder, setCreatedOrder] = useState(null);
  const [showPayment, setShowPayment] = useState(false);
  const [stripeLoaded, setStripeLoaded] = useState(false);
  const toast = useToast();
  
  const isMobile = useBreakpointValue({ base: true, lg: false });
  const cardBg = useColorModeValue('white', 'gray.800');
  const bgGradient = useColorModeValue('linear(to-br, gray.50, white)', 'linear(to-br, gray.900, gray.800)');

  // Load Stripe
  useEffect(() => {
    getStripe().then((stripe) => {
      if (stripe) {
        setStripeLoaded(true);
      }
    });
  }, []);

  // Load cart and address data on component mount
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      loadUserCart(cartDispatch);
      loadAddressesData();
    }
  }, [cartDispatch, addressDispatch]);

  // Set default selected address
  useEffect(() => {
    if (addresses && addresses.length > 0) {
      const defaultAddress = addresses.find(addr => addr.isDefault);
      if (defaultAddress) {
        setSelectedAddress(defaultAddress.id.toString());
      } else {
        setSelectedAddress(addresses[0].id.toString());
      }
    }
  }, [addresses]);

  const loadAddressesData = async () => {
    try {
      setAddressLoading(true);
      await loadUserAddresses(addressDispatch);
    } catch (error) {
      console.error("Error loading addresses:", error);
      toast({
        title: "Error loading addresses",
        status: "error",
        duration: 3000,
        isClosable: true,
        position: "top",
      });
    } finally {
      setAddressLoading(false);
    }
  };

  // Calculate totals
  const subtotal = cart.reduce((acc, item) => acc + parseFloat(item.totalPrice || 0), 0);
  const discount = subtotal * 0.25;
  const deliveryCharges = subtotal > 500 ? 0 : 50;
  const total = subtotal - discount + deliveryCharges;

  const handleCreateOrder = async () => {
    try {
      if (!selectedAddress) {
        toast({
          title: "Please select an address",
          status: "warning",
          duration: 3000,
          isClosable: true,
          position: "top",
        });
        return;
      }

      if (cart.length === 0) {
        toast({
          title: "Your cart is empty",
          status: "warning",
          duration: 3000,
          isClosable: true,
          position: "top",
        });
        return;
      }

      setPaymentLoading(true);

      const address = addresses.find(addr => addr.id.toString() === selectedAddress);

      const orderRequestData = {
        shippingAddress: address,
        addressId: parseInt(selectedAddress),
        paymentMethod: 'stripe',
        notes: `Payment via Stripe for ${cart.length} items`
      };

      const orderResponse = await createOrder(orderRequestData, null);
      const order = orderResponse.data.order;
      
      setCreatedOrder(order);
      setShowPayment(true);

      toast({
        title: "Order created successfully",
        description: "Please complete the payment",
        status: "success",
        duration: 3000,
        isClosable: true,
        position: "top",
      });

    } catch (error) {
      console.error("Order creation error:", error);
      toast({
        title: "Failed to create order",
        description: error.message || "Something went wrong. Please try again.",
        status: "error",
        duration: 5000,
        isClosable: true,
        position: "top",
      });
    } finally {
      setPaymentLoading(false);
    }
  };

  const handlePaymentSuccess = (paymentIntent) => {
    toast({
      title: "Payment Successful! 🎉",
      description: "Your order has been placed successfully.",
      status: "success",
      duration: 5000,
      isClosable: true,
      position: "top",
    });

    setTimeout(() => {
      window.location.href = `/ordersuccess/${createdOrder.id}`;
    }, 2000);
  };

  const handlePaymentError = (error) => {
    toast({
      title: "Payment Failed",
      description: error.message || "Something went wrong. Please try again.",
      status: "error",
      duration: 5000,
      isClosable: true,
      position: "top",
    });
  };

  const handleAddressSelect = (addressId) => {
    setSelectedAddress(addressId);
  };

  if (isLoading) {
    return <CheckoutSkeleton />;
  }

  return (
    <Box minH="100vh" bg={bgGradient}>
      <Container maxW="7xl" mt={"4rem"} px={{ base: 4, md: 8 }} py={{ base: 6, md: 10 }}>
        <VStack spacing={{ base: 6, md: 10 }} align="stretch">
          {/* Enhanced Header */}
          <Box textAlign="center" py={4}>
            <Heading 
              size="2xl" 
              bgGradient="linear(to-r, teal.400, teal.600)"
              bgClip="text"
              fontWeight="700"
              mb={2}
            >
              Secure Checkout
            </Heading>
            <Text color="gray.600" fontSize="lg" maxW="md" mx="auto">
              Review your order and complete your purchase securely
            </Text>
          </Box>

          {cart.length === 0 ? (
            <Card maxW="md" mx="auto" shadow="xl" borderRadius="2xl">
              <CardBody p={8} textAlign="center">
                <Icon as={FiShoppingCart} boxSize={12} color="gray.400" mb={4} />
                <Alert status="info" borderRadius="xl" variant="subtle">
                  <AlertIcon />
                  <Box>
                    <AlertTitle fontSize="lg">Your cart is empty!</AlertTitle>
                    <AlertDescription mt={2}>
                      Add some items to your cart before proceeding to checkout.
                    </AlertDescription>
                  </Box>
                </Alert>
              </CardBody>
            </Card>
          ) : (
            <Grid 
              templateColumns={{ 
                base: "1fr", 
                lg: showPayment ? "1fr 1fr 1fr" : "2fr 1fr" 
              }} 
              gap={{ base: 6, md: 8 }}
            >
              {/* Left Column - Cart Items and Address */}
              <GridItem colSpan={{ base: 1, lg: showPayment ? 1 : 1 }}>
                <VStack spacing={6} align="stretch">
                  {/* Enhanced Cart Items */}
                  <Card shadow="xl" borderRadius="2xl" bg={cardBg}>
                    <CardHeader pb={3}>
                      <HStack spacing={3}>
                        <Icon as={FiShoppingCart} color="teal.500" boxSize={6} />
                        <Heading size="lg" color="gray.700" fontWeight="600">
                          Order Summary
                        </Heading>
                        <Badge colorScheme="teal" borderRadius="full" px={3}>
                          {cart.length} items
                        </Badge>
                      </HStack>
                    </CardHeader>

                    <CardBody pt={4}>
                      {isMobile ? (
                        // Enhanced Mobile Layout
                        <VStack spacing={4}>
                          {cart.map((cartItem) => {
                            const product = cartItem.product;
                            return (
                              <Box 
                                key={cartItem.id} 
                                p={5} 
                                borderWidth={1} 
                                borderRadius="xl" 
                                w="full"
                                bg="gray.50"
                                _hover={{ bg: 'white', shadow: 'md' }}
                                transition="all 0.2s ease"
                              >
                                <HStack spacing={4} align="start">
                                  <Image
                                    boxSize="80px"
                                    borderRadius="lg"
                                    objectFit="cover"
                                    src={
                                      product.mainImage && product.mainImage.startsWith("http")
                                        ? product.mainImage
                                        : `http://localhost:5000/uploads/${product.mainImage}`
                                    }
                                    alt={product.title}
                                    fallbackSrc="/default-avatar.png"
                                  />
                                  <VStack align="start" flex={1} spacing={2}>
                                    <Text fontWeight="600" fontSize="md" noOfLines={2}>
                                      {product.title}
                                    </Text>
                                    <HStack wrap="wrap" spacing={3}>
                                      <Badge colorScheme="blue" variant="subtle" borderRadius="md">
                                        Qty: {cartItem.quantity}
                                      </Badge>
                                      <Text fontSize="sm" color="gray.600" fontWeight="500">
                                        ₹{cartItem.price} each
                                      </Text>
                                    </HStack>
                                    <Text fontWeight="700" color="teal.600" fontSize="lg">
                                      ₹{cartItem.totalPrice}
                                    </Text>
                                  </VStack>
                                </HStack>
                              </Box>
                            );
                          })}
                        </VStack>
                      ) : (
                        // Enhanced Desktop Table
                        <TableContainer>
                          <Table variant="simple" size="md">
                            <Thead bg="gray.50" borderRadius="lg">
                              <Tr>
                                <Th fontWeight="600" color="gray.700" py={4}>Product</Th>
                                <Th fontWeight="600" color="gray.700" py={4}>Quantity</Th>
                                <Th fontWeight="600" color="gray.700" py={4}>Price</Th>
                                <Th fontWeight="600" color="gray.700" py={4}>Total</Th>
                              </Tr>
                            </Thead>
                            <Tbody>
                              {cart.map((cartItem, index) => {
                                const product = cartItem.product;
                                return (
                                  <Tr 
                                    key={cartItem.id}
                                    _hover={{ bg: 'gray.50' }}
                                    borderBottom={index === cart.length - 1 ? 'none' : '1px solid'}
                                    borderColor="gray.100"
                                  >
                                    <Td py={4}>
                                      <HStack spacing={4}>
                                        <Image
                                          boxSize="60px"
                                          borderRadius="lg"
                                          objectFit="cover"
                                          src={
                                            product.mainImage && product.mainImage.startsWith("http")
                                              ? product.mainImage
                                              : `http://localhost:5000/uploads/${product.mainImage}`
                                          }
                                          alt={product.title}
                                          fallbackSrc="/default-avatar.png"
                                        />
                                        <VStack align="start" spacing={1}>
                                          <Text fontWeight="600" noOfLines={2} maxW="200px">
                                            {product.title}
                                          </Text>
                                          <HStack spacing={2}>
                                            <Badge colorScheme="gray" variant="subtle" fontSize="xs">
                                              {cartItem.size}
                                            </Badge>
                                            <Badge colorScheme="gray" variant="subtle" fontSize="xs">
                                              {cartItem.color}
                                            </Badge>
                                          </HStack>
                                        </VStack>
                                      </HStack>
                                    </Td>
                                    <Td>
                                      <Badge colorScheme="teal" variant="subtle" borderRadius="md" px={3} py={1}>
                                        {cartItem.quantity}
                                      </Badge>
                                    </Td>
                                    <Td fontWeight="500">₹{cartItem.price}</Td>
                                    <Td fontWeight="700" color="teal.600" fontSize="lg">
                                      ₹{cartItem.totalPrice}
                                    </Td>
                                  </Tr>
                                );
                              })}
                            </Tbody>
                          </Table>
                        </TableContainer>
                      )}
                    </CardBody>
                  </Card>

                  {/* Enhanced Delivery Address */}
                  {!showPayment && (
                    <Card shadow="xl" borderRadius="2xl" bg={cardBg}>
                      <CardHeader pb={3}>
                        <Flex align="center" justify="space-between">
                          <HStack spacing={3}>
                            <Icon as={FiMapPin} color="teal.500" boxSize={6} />
                            <Heading size="lg" color="gray.700" fontWeight="600">
                              Delivery Address
                            </Heading>
                          </HStack>
                          <AddAddress />
                        </Flex>
                      </CardHeader>

                      <CardBody pt={4}>
                        {addressLoading ? (
                          <VStack spacing={4}>
                            {[1, 2].map((i) => (
                              <Box key={i} p={4} borderWidth={1} borderRadius="xl" w="full">
                                <SkeletonText noOfLines={3} spacing={2} />
                              </Box>
                            ))}
                          </VStack>
                        ) : addresses.length === 0 ? (
                          <Alert status="info" borderRadius="xl" variant="left-accent">
                            <AlertIcon />
                            <Box>
                              <AlertTitle fontWeight="600">No addresses found!</AlertTitle>
                              <AlertDescription mt={2}>
                                Please add a delivery address to proceed with your order.
                              </AlertDescription>
                            </Box>
                          </Alert>
                        ) : (
                          <RadioGroup value={selectedAddress} onChange={handleAddressSelect}>
                            <Stack spacing={4}>
                              {addresses.map((address) => (
                                <Box
                                  key={address.id}
                                  p={5}
                                  borderWidth={selectedAddress === address.id.toString() ? 2 : 1}
                                  borderColor={selectedAddress === address.id.toString() ? "teal.400" : "gray.200"}
                                  borderRadius="xl"
                                  bg={selectedAddress === address.id.toString() ? "teal.50" : "white"}
                                  cursor="pointer"
                                  onClick={() => handleAddressSelect(address.id.toString())}
                                  _hover={{ 
                                    borderColor: "teal.300", 
                                    shadow: 'md',
                                    transform: 'translateY(-1px)'
                                  }}
                                  transition="all 0.2s ease"
                                  position="relative"
                                >
                                  {selectedAddress === address.id.toString() && (
                                    <Box
                                      position="absolute"
                                      top={-1}
                                      right={-1}
                                      bg="teal.500"
                                      color="white"
                                      borderRadius="full"
                                      p={1}
                                    >
                                      <Icon as={FiTruck} boxSize={4} />
                                    </Box>
                                  )}

                                  <HStack spacing={4} align="start">
                                    <Radio 
                                      value={address.id.toString()} 
                                      colorScheme="teal" 
                                      mt={1}
                                      size="lg"
                                    />
                                    <VStack align="start" spacing={3} flex={1}>
                                      <HStack wrap="wrap" spacing={3}>
                                        <Text fontWeight="700" fontSize="lg" color="gray.800">
                                          {address.fullName}
                                        </Text>
                                        {address.isDefault && (
                                          <Badge colorScheme="green" variant="subtle" borderRadius="full">
                                            Default
                                          </Badge>
                                        )}
                                        <Badge colorScheme="blue" variant="outline" borderRadius="full">
                                          {address.addressType}
                                        </Badge>
                                      </HStack>
                                      <Text color="gray.600" lineHeight="1.6">
                                        {address.address}, {address.city}, {address.state} - {address.pincode}
                                      </Text>
                                      <Text color="gray.600" fontSize="sm" fontWeight="500">
                                        📞 {address.phone}
                                      </Text>
                                    </VStack>
                                  </HStack>
                                </Box>
                              ))}
                            </Stack>
                          </RadioGroup>
                        )}
                      </CardBody>
                    </Card>
                  )}
                </VStack>
              </GridItem>

              {/* Middle Column - Payment Form */}
              {showPayment && stripeLoaded && (
                <GridItem>
                  <Elements stripe={getStripe()}>
                    <PaymentForm
                      amount={total}
                      orderId={createdOrder?.id}
                      selectedAddress={addresses.find(addr => addr.id.toString() === selectedAddress)}
                      onSuccess={handlePaymentSuccess}
                      onError={handlePaymentError}
                    />
                  </Elements>
                </GridItem>
              )}

              {/* Right Column - Enhanced Price Summary */}
              <GridItem>
                <Card 
                  shadow="2xl" 
                  borderRadius="2xl" 
                  bg={cardBg}
                  position="sticky" 
                  top={6}
                  border="1px solid"
                  borderColor="gray.100"
                >
                  <CardHeader pb={3}>
                    <HStack spacing={3}>
                      <Icon as={FiGift} color="teal.500" boxSize={6} />
                      <Heading size="lg" color="gray.700" fontWeight="600">
                        Price Details
                      </Heading>
                    </HStack>
                  </CardHeader>

                  <CardBody pt={4}>
                    <VStack spacing={6} align="stretch">
                      <VStack spacing={4} align="stretch">
                        <Flex justify="space-between" align="center" py={2}>
                          <Text color="gray.600" fontWeight="500">
                            Price ({cart.length} items)
                          </Text>
                          <Text fontWeight="600" fontSize="lg">
                            ₹{subtotal.toFixed(2)}
                          </Text>
                        </Flex>

                        <Flex justify="space-between" align="center" py={2}>
                          <HStack>
                            <Text color="gray.600" fontWeight="500">Discount</Text>
                            <Badge colorScheme="green" variant="subtle" borderRadius="full">
                              25% OFF
                            </Badge>
                          </HStack>
                          <Text fontWeight="600" color="green.500" fontSize="lg">
                            - ₹{discount.toFixed(2)}
                          </Text>
                        </Flex>

                        <Flex justify="space-between" align="center" py={2}>
                          <Text color="gray.600" fontWeight="500">Delivery Charges</Text>
                          <Text 
                            fontWeight="600" 
                            color={deliveryCharges === 0 ? "green.500" : "gray.700"}
                            fontSize="lg"
                          >
                            {deliveryCharges === 0 ? "FREE" : `₹${deliveryCharges.toFixed(2)}`}
                          </Text>
                        </Flex>

                        {deliveryCharges === 0 && (
                          <Alert status="success" borderRadius="lg" variant="subtle" py={2}>
                            <AlertIcon boxSize={4} />
                            <Text fontSize="sm" fontWeight="500">
                              🎉 You saved ₹50 on delivery!
                            </Text>
                          </Alert>
                        )}

                        <Divider borderColor="gray.300" />

                        <Flex justify="space-between" align="center" py={3}>
                          <Text fontSize="xl" fontWeight="700" color="gray.800">
                            Total Amount
                          </Text>
                          <Text fontSize="2xl" fontWeight="800" color="teal.600">
                            ₹{total.toFixed(2)}
                          </Text>
                        </Flex>

                        <Box textAlign="center" py={2}>
                          <Text fontSize="sm" color="green.600" fontWeight="600">
                            💰 You will save ₹{discount.toFixed(2)} on this order
                          </Text>
                        </Box>
                      </VStack>

                      <VStack spacing={4}>
                        {!showPayment ? (
                          <Button
                            colorScheme="teal"
                            size="lg"
                            height="56px"
                            w="full"
                            borderRadius="xl"
                            fontSize="lg"
                            fontWeight="600"
                            onClick={handleCreateOrder}
                            isLoading={paymentLoading}
                            loadingText="Creating Order..."
                            isDisabled={!selectedAddress || cart.length === 0 || addresses.length === 0}
                            leftIcon={<Icon as={FiCreditCard} />}
                            _hover={{ 
                              transform: 'translateY(-2px)', 
                              shadow: 'lg',
                              bg: 'teal.600'
                            }}
                            _active={{ transform: 'translateY(0)' }}
                            transition="all 0.2s ease"
                            bgGradient="linear(to-r, teal.500, teal.600)"
                          >
                            Proceed to Payment
                          </Button>
                        ) : (
                          <Alert status="info" borderRadius="xl" variant="left-accent">
                            <AlertIcon />
                            <VStack align="start" spacing={1}>
                              <AlertTitle fontSize="md" fontWeight="600">
                                Complete Payment
                              </AlertTitle>
                              <AlertDescription>
                                Use the secure payment form to complete your order
                              </AlertDescription>
                            </VStack>
                          </Alert>
                        )}

                        {/* Enhanced Error Messages */}
                        {(!selectedAddress && addresses.length > 0) && (
                          <Alert status="warning" borderRadius="lg" variant="subtle">
                            <AlertIcon boxSize={4} />
                            <Text fontSize="sm" fontWeight="500">
                              Please select a delivery address to continue
                            </Text>
                          </Alert>
                        )}

                        {addresses.length === 0 && (
                          <Alert status="warning" borderRadius="lg" variant="subtle">
                            <AlertIcon boxSize={4} />
                            <Text fontSize="sm" fontWeight="500">
                              Please add a delivery address to proceed
                            </Text>
                          </Alert>
                        )}

                        {/* Trust Indicators */}
                        <VStack spacing={3} pt={4}>
                          <HStack spacing={4} justify="center" flexWrap="wrap">
                            <HStack spacing={2}>
                              <Icon as={FiShield} color="green.500" boxSize={4} />
                              <Text fontSize="xs" color="gray.600" fontWeight="500">
                                Secure Checkout
                              </Text>
                            </HStack>
                            <HStack spacing={2}>
                              <Icon as={FiTruck} color="blue.500" boxSize={4} />
                              <Text fontSize="xs" color="gray.600" fontWeight="500">
                                Fast Delivery
                              </Text>
                            </HStack>
                          </HStack>

                          <Text fontSize="xs" color="gray.500" textAlign="center" lineHeight="1.4">
                            By placing your order, you agree to our terms and conditions
                          </Text>
                        </VStack>
                      </VStack>
                    </VStack>
                  </CardBody>
                </Card>
              </GridItem>
            </Grid>
          )}
        </VStack>
      </Container>
    </Box>
  );
}

export default Checkout;