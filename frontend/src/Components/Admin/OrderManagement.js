import React, { useState, useEffect } from 'react';
import {
  Box,
  Flex,
  Heading,
  Input,
  Select,
  Button,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Badge,
  IconButton,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Text,
  VStack,
  HStack,
  Spinner,
  Alert,
  AlertIcon,
  useColorModeValue,
  Card,
  CardBody,
  Grid,
  GridItem,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  Divider,
  FormControl,
  FormLabel,
  useToast
} from '@chakra-ui/react';
import { ViewIcon, EditIcon } from '@chakra-ui/icons';
import { 
  getUserOrders, 
  getOrderById, 
  updateOrderStatus, 
  getOrderStatistics,
  searchOrders,
  filterOrdersByStatus
} from '../../Services/OrderService';

function OrderManagement() {
  const [orders, setOrders] = useState([]);
  const [allOrders, setAllOrders] = useState([]); // For search and filter
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderStats, setOrderStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    processingOrders: 0,
    deliveredOrders: 0,
    totalRevenue: 0
  });
  const [newStatus, setNewStatus] = useState('');

  const { isOpen: isViewOpen, onOpen: onViewOpen, onClose: onViewClose } = useDisclosure();
  const { isOpen: isUpdateOpen, onOpen: onUpdateOpen, onClose: onUpdateClose } = useDisclosure();
  const cardBg = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const toast = useToast();

  const ORDER_STATUSES = [
    'pending',
    'confirmed',
    'processing', 
    'shipped',
    'delivered',
    'cancelled'
  ];

  const PAYMENT_STATUSES = [
    'pending',
    'paid',
    'failed',
    'refunded'
  ];

  useEffect(() => {
    loadOrders();
    loadOrderStatistics();
  }, []);

  useEffect(() => {
    // Apply search and filter
    let filtered = allOrders;
    
    if (searchTerm) {
      filtered = searchOrders(filtered, searchTerm);
    }
    
    if (statusFilter) {
      filtered = filterOrdersByStatus(filtered, statusFilter);
    }
    
    setOrders(filtered);
    calculateStats(filtered);
  }, [searchTerm, statusFilter, allOrders]);

  const loadOrders = async (page = 1) => {
    try {
      setLoading(true);
      
      // For admin, we need to modify the service to get all orders
      // Since getUserOrders is for user orders, we'll simulate admin orders
      const result = await getUserOrders(page, 50); // Get more orders for admin view
      
      if (result.success) {
        setAllOrders(result.data.orders);
        setOrders(result.data.orders);
        setPagination(result.data.pagination);
      }
    } catch (error) {
      console.error('Failed to load orders:', error);
      toast({
        title: 'Error',
        description: 'Failed to load orders',
        status: 'error',
        duration: 3000
      });
    } finally {
      setLoading(false);
    }
  };

  const loadOrderStatistics = async () => {
    try {
      const result = await getOrderStatistics();
      if (result.success) {
        setOrderStats(result.data);
      }
    } catch (error) {
      console.error('Failed to load order statistics:', error);
    }
  };

  const calculateStats = (orderList) => {
    if (orderList.length === 0) {
      setOrderStats(prev => ({
        ...prev,
        totalOrders: 0,
        pendingOrders: 0,
        processingOrders: 0,
        deliveredOrders: 0
      }));
      return;
    }

    const stats = {
      totalOrders: orderList.length,
      pendingOrders: orderList.filter(o => o.orderStatus === 'pending').length,
      processingOrders: orderList.filter(o => ['confirmed', 'processing', 'shipped'].includes(o.orderStatus)).length,
      deliveredOrders: orderList.filter(o => o.orderStatus === 'delivered').length,
      totalRevenue: orderList.reduce((sum, order) => sum + parseFloat(order.totalAmount || 0), 0)
    };

    setOrderStats(prev => ({ ...prev, ...stats }));
  };

  const handleSearch = () => {
    // Search is handled by useEffect
  };

  const handleViewOrder = async (orderId) => {
    try {
      setLoading(true);
      const result = await getOrderById(orderId);
      if (result.success) {
        setSelectedOrder(result.data.order);
        onViewOpen();
      }
    } catch (error) {
      console.error('Failed to load order details:', error);
      toast({
        title: 'Error',
        description: 'Failed to load order details',
        status: 'error',
        duration: 3000
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = (order) => {
    setSelectedOrder(order);
    setNewStatus(order.orderStatus);
    onUpdateOpen();
  };

  const handleStatusUpdate = async () => {
  if (!selectedOrder || !newStatus) return;

  try {
    const result = await updateOrderStatus(selectedOrder.id, {
      orderStatus: newStatus
    });

    if (result.success) {
      // Update local state
      const updatedOrders = allOrders.map(order => 
        order.id === selectedOrder.id 
          ? { ...order, orderStatus: newStatus }
          : order
      );
      setAllOrders(updatedOrders);
      onUpdateClose();
      
      toast({
        title: 'Success',
        description: 'Order status updated and customer notified',
        status: 'success',
        duration: 3000
      });
    }
  } catch (error) {
    console.error('Failed to update order status:', error);
    toast({
      title: 'Error',
      description: 'Failed to update order status',
      status: 'error',
      duration: 3000
    });
  }
};
  // const handleStatusUpdate = async () => {
  //   if (!selectedOrder || !newStatus) return;

  //   try {
  //     const result = await updateOrderStatus(selectedOrder.id, {
  //       orderStatus: newStatus
  //     });

  //     if (result.success) {
  //       // Update local state
  //       const updatedOrders = allOrders.map(order => 
  //         order.id === selectedOrder.id 
  //           ? { ...order, orderStatus: newStatus }
  //           : order
  //       );
  //       setAllOrders(updatedOrders);
  //       onUpdateClose();
        
  //       toast({
  //         title: 'Success',
  //         description: 'Order status updated successfully',
  //         status: 'success',
  //         duration: 3000
  //       });
  //     }
  //   } catch (error) {
  //     console.error('Failed to update order status:', error);
  //   }
  // };

  const getStatusColor = (status) => {
    const colorMap = {
      pending: 'orange',
      confirmed: 'blue',
      processing: 'cyan',
      shipped: 'purple',
      delivered: 'green',
      cancelled: 'red'
    };
    return colorMap[status] || 'gray';
  };

  const getPaymentStatusColor = (status) => {
    const colorMap = {
      pending: 'orange',
      paid: 'green',
      failed: 'red',
      refunded: 'purple'
    };
    return colorMap[status] || 'gray';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (amount) => {
    return `₹${parseFloat(amount || 0).toFixed(2)}`;
  };

  return (
    <Box>
      <VStack spacing={6} align="stretch">
        {/* Order Statistics */}
        <Grid templateColumns="repeat(auto-fit, minmax(200px, 1fr))" gap={4}>
          <GridItem>
            <Card bg={cardBg} borderColor={borderColor} borderWidth="1px">
              <CardBody>
                <Stat>
                  <StatLabel>Total Orders</StatLabel>
                  <StatNumber color="blue.500">{orderStats.totalOrders}</StatNumber>
                  <StatHelpText>All orders</StatHelpText>
                </Stat>
              </CardBody>
            </Card>
          </GridItem>
          
          <GridItem>
            <Card bg={cardBg} borderColor={borderColor} borderWidth="1px">
              <CardBody>
                <Stat>
                  <StatLabel>Pending Orders</StatLabel>
                  <StatNumber color="orange.500">{orderStats.pendingOrders}</StatNumber>
                  <StatHelpText>Need attention</StatHelpText>
                </Stat>
              </CardBody>
            </Card>
          </GridItem>
          
          <GridItem>
            <Card bg={cardBg} borderColor={borderColor} borderWidth="1px">
              <CardBody>
                <Stat>
                  <StatLabel>Processing</StatLabel>
                  <StatNumber color="cyan.500">{orderStats.processingOrders}</StatNumber>
                  <StatHelpText>In progress</StatHelpText>
                </Stat>
              </CardBody>
            </Card>
          </GridItem>
          
          <GridItem>
            <Card bg={cardBg} borderColor={borderColor} borderWidth="1px">
              <CardBody>
                <Stat>
                  <StatLabel>Delivered</StatLabel>
                  <StatNumber color="green.500">{orderStats.deliveredOrders}</StatNumber>
                  <StatHelpText>Completed</StatHelpText>
                </Stat>
              </CardBody>
            </Card>
          </GridItem>

          <GridItem>
            <Card bg={cardBg} borderColor={borderColor} borderWidth="1px">
              <CardBody>
                <Stat>
                  <StatLabel>Total Revenue</StatLabel>
                  <StatNumber color="green.600">{formatCurrency(orderStats.totalRevenue)}</StatNumber>
                  <StatHelpText>From all orders</StatHelpText>
                </Stat>
              </CardBody>
            </Card>
          </GridItem>
        </Grid>

        {/* Search and Filter Bar */}
        <Card bg={cardBg} borderColor={borderColor} borderWidth="1px">
          <CardBody>
            <Flex gap={4} wrap="wrap" align="center">
              <Input
                placeholder="Search by order number or product..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                maxW="300px"
              />
              
              <Select
                placeholder="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                maxW="200px"
              >
                <option value="">All Status</option>
                {ORDER_STATUSES.map(status => (
                  <option key={status} value={status}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </option>
                ))}
              </Select>
              
              <Button
                variant="outline"
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('');
                }}
              >
                Clear Filters
              </Button>

              <Button colorScheme="teal" onClick={loadOrders}>
                Refresh
              </Button>
            </Flex>
          </CardBody>
        </Card>

        {/* Orders Table */}
        <Card bg={cardBg} borderColor={borderColor} borderWidth="1px">
          <CardBody>
            {loading ? (
              <Flex justify="center" py={8}>
                <Spinner size="lg" color="teal.500" />
              </Flex>
            ) : orders.length === 0 ? (
              <Alert status="info">
                <AlertIcon />
                No orders found
              </Alert>
            ) : (
              <Box overflowX="auto">
                <Table variant="simple">
                  <Thead>
                    <Tr>
                      <Th>Order #</Th>
                      <Th>Customer</Th>
                      <Th>Items</Th>
                      <Th>Total</Th>
                      <Th>Order Status</Th>
                      <Th>Payment Status</Th>
                      <Th>Date</Th>
                      <Th>Actions</Th>
                    </Tr>
                  </Thead>
                  <Tbody>
                    {orders.map((order) => (
                      <Tr key={order.id}>
                        <Td fontWeight="medium">
                          {order.orderNumber || `#${order.id.slice(-8)}`}
                        </Td>
                        <Td>
                          <VStack align="start" spacing={0}>
                            <Text fontSize="sm" fontWeight="medium">
                              {order.shippingAddress?.fullName || 'N/A'}
                            </Text>
                            <Text fontSize="xs" color="gray.500">
                              {order.user?.email || 'N/A'}
                            </Text>
                          </VStack>
                        </Td>
                        <Td>{order.orderItems?.length || 0} items</Td>
                        <Td fontWeight="medium">{formatCurrency(order.totalAmount)}</Td>
                        <Td>
                          <Badge colorScheme={getStatusColor(order.orderStatus)}>
                            {order.orderStatus?.charAt(0).toUpperCase() + order.orderStatus?.slice(1)}
                          </Badge>
                        </Td>
                        <Td>
                          <Badge colorScheme={getPaymentStatusColor(order.paymentStatus)}>
                            {order.paymentStatus?.charAt(0).toUpperCase() + order.paymentStatus?.slice(1)}
                          </Badge>
                        </Td>
                        <Td>{formatDate(order.createdAt)}</Td>
                        <Td>
                          <HStack spacing={2}>
                            <IconButton
                              aria-label="View order"
                              icon={<ViewIcon />}
                              size="sm"
                              colorScheme="blue"
                              variant="ghost"
                              onClick={() => handleViewOrder(order.id)}
                            />
                            <IconButton
                              aria-label="Update status"
                              icon={<EditIcon />}
                              size="sm"
                              colorScheme="green"
                              variant="ghost"
                              onClick={() => handleUpdateStatus(order)}
                            />
                          </HStack>
                        </Td>
                      </Tr>
                    ))}
                  </Tbody>
                </Table>
              </Box>
            )}
          </CardBody>
        </Card>
      </VStack>

      {/* Order Details Modal */}
      <Modal isOpen={isViewOpen} onClose={onViewClose} size="xl">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Order Details</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            {selectedOrder && (
              <VStack align="start" spacing={4}>
                <Grid templateColumns="repeat(2, 1fr)" gap={4}>
                  <Box>
                    <Text fontWeight="bold">Order Information</Text>
                    <Divider my={2} />
                    <VStack align="start" spacing={2}>
                      <Box>
                        <Text fontSize="sm" color="gray.600">Order Number</Text>
                        <Text>{selectedOrder.orderNumber || `#${selectedOrder.id.slice(-8)}`}</Text>
                      </Box>
                      <Box>
                        <Text fontSize="sm" color="gray.600">Order Status</Text>
                        <Badge colorScheme={getStatusColor(selectedOrder.orderStatus)}>
                          {selectedOrder.orderStatus?.charAt(0).toUpperCase() + selectedOrder.orderStatus?.slice(1)}
                        </Badge>
                      </Box>
                      <Box>
                        <Text fontSize="sm" color="gray.600">Payment Status</Text>
                        <Badge colorScheme={getPaymentStatusColor(selectedOrder.paymentStatus)}>
                          {selectedOrder.paymentStatus?.charAt(0).toUpperCase() + selectedOrder.paymentStatus?.slice(1)}
                        </Badge>
                      </Box>
                      <Box>
                        <Text fontSize="sm" color="gray.600">Payment Method</Text>
                        <Text>{selectedOrder.paymentMethod?.toUpperCase() || 'N/A'}</Text>
                      </Box>
                      <Box>
                        <Text fontSize="sm" color="gray.600">Order Date</Text>
                        <Text>{formatDate(selectedOrder.createdAt)}</Text>
                      </Box>
                    </VStack>
                  </Box>

                  <Box>
                    <Text fontWeight="bold">Shipping Address</Text>
                    <Divider my={2} />
                    {selectedOrder.shippingAddress && (
                      <VStack align="start" spacing={1}>
                        <Text fontWeight="medium">{selectedOrder.shippingAddress.fullName}</Text>
                        <Text fontSize="sm">{selectedOrder.shippingAddress.address}</Text>
                        <Text fontSize="sm">
                          {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} - {selectedOrder.shippingAddress.pincode}
                        </Text>
                        <Text fontSize="sm">Phone: {selectedOrder.shippingAddress.phone}</Text>
                      </VStack>
                    )}
                  </Box>
                </Grid>

                <Box>
                  <Text fontWeight="bold">Order Items ({selectedOrder.orderItems?.length || 0})</Text>
                  <Divider my={2} />
                  <VStack align="start" spacing={3}>
                    {selectedOrder.orderItems?.map((item, index) => (
                      <Box key={index} p={3} bg="gray.50" borderRadius="md" w="full">
                        <Grid templateColumns="1fr auto" gap={4}>
                          <VStack align="start" spacing={1}>
                            <Text fontWeight="medium">{item.title || item.product?.title}</Text>
                            {item.size && <Text fontSize="sm">Size: {item.size}</Text>}
                            {item.color && <Text fontSize="sm">Color: {item.color}</Text>}
                            <Text fontSize="sm">Quantity: {item.quantity}</Text>
                            <Text fontSize="sm">Price: {formatCurrency(item.price)}</Text>
                          </VStack>
                          <VStack align="end">
                            <Text fontWeight="bold">{formatCurrency(item.total || item.totalPrice)}</Text>
                          </VStack>
                        </Grid>
                      </Box>
                    ))}
                  </VStack>
                </Box>

                <Box>
                  <Text fontWeight="bold">Order Summary</Text>
                  <Divider my={2} />
                  <VStack align="stretch" spacing={2}>
                    <Flex justify="space-between">
                      <Text>Subtotal:</Text>
                      <Text>{formatCurrency(selectedOrder.subtotal || selectedOrder.totalAmount)}</Text>
                    </Flex>
                    {selectedOrder.shippingCost && (
                      <Flex justify="space-between">
                        <Text>Shipping:</Text>
                        <Text>{formatCurrency(selectedOrder.shippingCost)}</Text>
                      </Flex>
                    )}
                    {selectedOrder.tax && (
                      <Flex justify="space-between">
                        <Text>Tax:</Text>
                        <Text>{formatCurrency(selectedOrder.tax)}</Text>
                      </Flex>
                    )}
                    <Divider />
                    <Flex justify="space-between" fontWeight="bold">
                      <Text>Total:</Text>
                      <Text>{formatCurrency(selectedOrder.totalAmount)}</Text>
                    </Flex>
                  </VStack>
                </Box>
              </VStack>
            )}
          </ModalBody>
          <ModalFooter>
            <Button onClick={onViewClose}>Close</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Update Status Modal */}
      <Modal isOpen={isUpdateOpen} onClose={onUpdateClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Update Order Status</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            {selectedOrder && (
              <VStack spacing={4}>
                <Box w="full">
                  <Text mb={2}>Order: {selectedOrder.orderNumber || `#${selectedOrder.id.slice(-8)}`}</Text>
                  <Text fontSize="sm" color="gray.600">
                    Current Status: {selectedOrder.orderStatus?.charAt(0).toUpperCase() + selectedOrder.orderStatus?.slice(1)}
                  </Text>
                </Box>
                
                <FormControl>
                  <FormLabel>New Status</FormLabel>
                  <Select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                  >
                    {ORDER_STATUSES.map(status => (
                      <option key={status} value={status}>
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </option>
                    ))}
                  </Select>
                </FormControl>
              </VStack>
            )}
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onUpdateClose}>
              Cancel
            </Button>
            <Button
              colorScheme="blue"
              onClick={handleStatusUpdate}
              isDisabled={!newStatus || newStatus === selectedOrder?.orderStatus}
            >
              Update Status
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
}

export default OrderManagement;