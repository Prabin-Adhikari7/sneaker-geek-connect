import React from "react";
import { Link } from "react-router-dom";
import {
  Box,
  Button,
  Heading,
  Text,
  VStack,
  Stack,
  useBreakpointValue,
  Badge,
  Divider,
  SimpleGrid,
} from "@chakra-ui/react";

function OrderConfirm({ orderData }) {
  const headingSize = useBreakpointValue({ base: "xl", md: "2xl" });

  // Helper function to format date
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Helper function to get status color
  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'confirmed': return 'green';
      case 'pending': return 'yellow';
      case 'cancelled': return 'red';
      case 'delivered': return 'blue';
      case 'processing': return 'orange';
      default: return 'gray';
    }
  };

  // Handle missing orderData
  if (!orderData) {
    return (
      <Box mt={"10rem"} p={4} maxW="container.md" mx="auto">
        <Box minH="100vh" py={6}>
          <Box
            bg="red.50"
            color="red.800"
            p={6}
            borderRadius="md"
            shadow="md"
            textAlign="center"
          >
            <Heading size="lg" mb={4}>
              Order Not Found
            </Heading>
            <Text mb={6}>
              We couldn't find your order details. Please try again.
            </Text>
            <Button as={Link} to="/" colorScheme="blue">
              Go to Home
            </Button>
          </Box>
        </Box>
      </Box>
    );
  }

  // Extract order items - handle both formats
  const orderItems = orderData.orderItems || orderData.cart || [];


  
  // Extract address - handle both formats
  const shippingAddress = orderData.shippingAddress || 
    (orderData.address && orderData.address[0]) || {};


  return (
    <Box mt={"6rem"} p={4} maxW="container.lg" mx="auto">
      <Box minH="100vh" py={6}>
        {/* Success Header */}
        <Box
          bg="green.600"
          color="white"
          p={8}
          borderRadius="lg"
          shadow="lg"
          textAlign="center"
          mb={8}
        >
          <Box
            as="svg"
            viewBox="0 0 24 24"
            color="white"
            boxSize={20}
            mx="auto"
            mb={6}
          >
            <path
              fill="currentColor"
              d="M12,0A12,12,0,1,0,24,12,12.014,12.014,0,0,0,12,0Zm6.927,8.2-6.845,9.289a1.011,1.011,0,0,1-1.43.188L5.764,13.769a1,1,0,1,1,1.25-1.562l4.076,3.261,6.227-8.451A1,1,0,1,1,18.927,8.2Z"
            />
          </Box>
          <VStack spacing={4}>
            <Heading size={headingSize} color="white">
              Order Confirmed!
            </Heading>
            <Text fontSize="lg" opacity={0.9}>
              Thank you for your purchase. Your order has been successfully placed.
            </Text>
            <Text fontWeight="bold" fontSize="xl">
              Order #{orderData.orderNumber || orderData.order_id}
            </Text>
          </VStack>
        </Box>

        {/* Order Details Card */}
        <Box bg="white" borderRadius="lg" shadow="lg" p={8} mb={6}>
          <Heading size="lg" mb={6} color="gray.800">
            Order Summary
          </Heading>
          
          {/* Order Info Grid */}
          <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6} mb={6}>
            <Box>
              <Text fontWeight="bold" color="gray.600" mb={2}>Order Information</Text>
              <VStack align="start" spacing={2}>
                <Text>
                  <Text as="span" fontWeight="bold">Order ID:</Text> {orderData.orderNumber || orderData.order_id}
                </Text>
                <Text>
                  <Text as="span" fontWeight="bold">Order Date:</Text> {formatDate(orderData.createdAt)}
                </Text>
                <Text>
                  <Text as="span" fontWeight="bold">Total Items:</Text> {orderItems.length}
                </Text>
                <Text display="flex" alignItems="center">
                  <Text as="span" fontWeight="bold" mr={2}>Status:</Text>
                  <Badge colorScheme={getStatusColor(orderData.orderStatus)} variant="solid">
                    {orderData.orderStatus || 'Pending'}
                  </Badge>
                </Text>
                {orderData.paymentStatus && (
                  <Text display="flex" alignItems="center">
                    <Text as="span" fontWeight="bold" mr={2}>Payment:</Text>
                    <Badge 
                      colorScheme={orderData.paymentStatus === 'completed' ? 'green' : 'yellow'} 
                      variant="solid"
                    >
                      {orderData.paymentStatus}
                    </Badge>
                  </Text>
                )}
              </VStack>
            </Box>

            <Box>
              <Text fontWeight="bold" color="gray.600" mb={2}>Delivery Address</Text>
              {(shippingAddress.fullName || shippingAddress.fullname) ? (
                <Box p={4} bg="gray.50" borderRadius="md" border="1px solid" borderColor="gray.200">
                  <Text fontWeight="bold">{shippingAddress.fullName || shippingAddress.fullname}</Text>
                  <Text>{shippingAddress.phone}</Text>
                  <Text mt={2}>{shippingAddress.address}</Text>
                  <Text>{shippingAddress.city}, {shippingAddress.state}</Text>
                  <Text>PIN: {shippingAddress.pincode}</Text>
                </Box>
              ) : (
                <Text color="gray.500">Address not available</Text>
              )}
            </Box>
          </SimpleGrid>

          <Divider mb={6} />

          {/* Order Items */}
          <Box>
            <Heading size="md" mb={4} color="gray.800">
              Items Ordered
            </Heading>
            
            {orderItems.length > 0 ? (
              <Box overflowX="auto">
                <Box as="table" width="100%" style={{ borderCollapse: 'collapse' }}>
                  <Box as="thead">
                    <Box as="tr" bg="gray.50">
                      <Box as="th" p={4} textAlign="left" fontWeight="bold" borderBottom="2px solid" borderColor="gray.200">
                        Product
                      </Box>
                      <Box as="th" p={4} textAlign="center" fontWeight="bold" borderBottom="2px solid" borderColor="gray.200">
                        Image
                      </Box>
                      <Box as="th" p={4} textAlign="center" fontWeight="bold" borderBottom="2px solid" borderColor="gray.200">
                        Quantity
                      </Box>
                      <Box as="th" p={4} textAlign="right" fontWeight="bold" borderBottom="2px solid" borderColor="gray.200">
                        Price
                      </Box>
                      <Box as="th" p={4} textAlign="right" fontWeight="bold" borderBottom="2px solid" borderColor="gray.200">
                        Total
                      </Box>
                    </Box>
                  </Box>
                  <Box as="tbody">
                    {orderItems.map((item, index) => (
                      <Box as="tr" key={index} borderBottom="1px solid" borderColor="gray.100">
                        <Box as="td" p={4}>
                          <Text fontWeight="medium">
                            {item.title || item.product?.title || item.name || 'Product Name'}
                          </Text>
                          {(item.size || item.color) && (
                            <Text fontSize="sm" color="gray.600" mt={1}>
                              {item.size && `Size: ${item.size}`}
                              {item.size && item.color && ' | '}
                              {item.color && `Color: ${item.color}`}
                            </Text>
                          )}
                        </Box>
                        <Box as="td" p={4} textAlign="center">
                          {(item.image || item.product?.image) ? (
                            <Box
                              as="img"
                        
                              src={`http://localhost:5000/uploads/${item.image || item.product?.image}`}
                              alt="product"
                              boxSize="60px"
                              objectFit="cover"
                              borderRadius="md"
                              mx="auto"
                              border="1px solid"
                              borderColor="gray.200"
                            />
                          ) : (
                            <Box
                              boxSize="60px"
                              bg="gray.100"
                              borderRadius="md"
                              mx="auto"
                              display="flex"
                              alignItems="center"
                              justifyContent="center"
                            >
                              <Text fontSize="xs" color="gray.500">No Image</Text>
                            </Box>
                          )}
                        </Box>
                        <Box as="td" p={4} textAlign="center">
                          <Text fontWeight="medium">{item.quantity || item.qty || 1}</Text>
                        </Box>
                        <Box as="td" p={4} textAlign="right">
                          <Text fontWeight="medium">₹{item.price || 0}</Text>
                        </Box>
                        <Box as="td" p={4} textAlign="right">
                          <Text fontWeight="bold" color="green.600">
                            ₹{item.total || ((item.quantity || item.qty || 1) * (item.price || 0))}
                          </Text>
                        </Box>
                      </Box>
                    ))}
                  </Box>
                </Box>
              </Box>
            ) : (
              <Text color="gray.500" textAlign="center" py={8}>
                No items found in this order
              </Text>
            )}
          </Box>

          <Divider my={6} />

          {/* Total Amount */}
          <Box textAlign="right">
            <Text fontSize="2xl" fontWeight="bold" color="green.600">
              Total Paid: ₹{orderData.totalAmount || orderData.amount || 0}
            </Text>
          </Box>
        </Box>

        {/* Action Buttons */}
        <Stack 
          direction={{ base: "column", md: "row" }} 
          spacing={4} 
          justify="center"
          mb={8}
        >
          <Button 
            as={Link} 
            to="/" 
            colorScheme="blue" 
            size="lg"
            px={8}
          >
            Continue Shopping
          </Button>
          <Button 
            as={Link} 
            to="/AccountPage" 
            variant="outline" 
            colorScheme="blue"
            size="lg"
            px={8}
          >
            View All Orders
          </Button>
          <Button 
            onClick={() => window.print()}
            variant="outline" 
            colorScheme="gray"
            size="lg"
            px={8}
          >
            Print Receipt
          </Button>
        </Stack>

        {/* Additional Info */}
        <Box 
          bg="blue.50" 
          p={6} 
          borderRadius="md" 
          textAlign="center"
          border="1px solid"
          borderColor="blue.200"
        >
          <Text color="blue.800" fontWeight="medium">
            🎉 Thank you for shopping with us! You will receive an email confirmation shortly.
          </Text>
          <Text color="blue.600" fontSize="sm" mt={2}>
            If you have any questions, please contact our support team.
          </Text>
        </Box>
      </Box>
    </Box>
  );
}

export default OrderConfirm;