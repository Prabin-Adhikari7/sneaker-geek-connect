import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalHeader,
  ModalOverlay,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  VStack,
  HStack,
  Text,
  Card,
  CardBody,
  CardHeader,
  Divider,
  Badge,
  IconButton,
  useDisclosure,
  useToast,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Image,
  Flex,
  Spinner,
  Grid,
  GridItem,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
} from "@chakra-ui/react";
import { EditIcon, DeleteIcon, AddIcon, StarIcon } from "@chakra-ui/icons";
import {
  useAddressContext,
  useCartContext,
  useWishlistContext,
} from "../../Context/AllContextIndex";
import { Accountdetails, Address } from "../AllComponentIndex";
import {
  deleteAddress,
  loadUserAddresses,
  setDefaultAddress,
} from "../../Services/AddressServices";
import { loadUserCart } from "../../Services/CartServices";
import { loadUserWishlist } from "../../Services/WishlistServices";
import { getUserOrders, cancelOrder } from "../../Services/OrderService";

const userId = JSON.parse(localStorage.getItem("user"))?.id;


function AccountTabs() {
  const { state: addressState, dispatch: addressDispatch } = useAddressContext();
  const { cart, totalprice } = useCartContext();
  const { wish } = useWishlistContext();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersPagination, setOrdersPagination] = useState({});
  const [cancellingOrderId, setCancellingOrderId] = useState(null);

  const [isLoading, setIsLoading] = useState(true);
  const [editingAddress, setEditingAddress] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        await Promise.all([
          loadUserAddresses(addressDispatch),
          loadOrders() // Add this new function call
        ]);
      } catch (error) {
        console.error('Error loading data:', error);
        toast({
          title: "Error",
          description: "Failed to load account data",
          status: "error",
          duration: 3000,
          isClosable: true,
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [addressDispatch, toast]);

  const loadOrders = async (page = 1, limit = 10) => {
    try {
      setOrdersLoading(true);
      const response = await getUserOrders(page, limit);
      if (response.success) {
        setOrders(response.data.orders);
        setOrdersPagination(response.data.pagination);
      }
    } catch (error) {
      console.error('Error loading orders:', error);
      toast({
        title: "Error",
        description: "Failed to load orders",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setOrdersLoading(false);
    }
  };

  const handleCancelOrder = async (orderId) => {
    try {
      setCancellingOrderId(orderId);

      const result = await cancelOrder(orderId);

      if (result.success) {
        // Update the local orders state
        setOrders(prevOrders =>
          prevOrders.map(order =>
            order.id === orderId
              ? { ...order, orderStatus: 'cancelled' }
              : order
          )
        );

        toast({
          title: "Success",
          description: "Order cancelled successfully",
          status: "success",
          duration: 3000,
          isClosable: true,
        });
      }
    } catch (error) {
      console.error('Error cancelling order:', error);
      // The error toast is already handled in the OrderService
    } finally {
      setCancellingOrderId(null);
    }
  };


  const handleModalClose = () => {
    setEditingAddress(null);
    onClose();
  };



  const handleDeleteAddress = async (addressId) => {
    try {
      await deleteAddress(addressId, addressDispatch);
      toast({
        title: "Success",
        description: "Address deleted successfully",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete address",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  const handleSetDefaultAddress = async (addressId) => {
    try {
      await setDefaultAddress(addressId, addressDispatch);
      toast({
        title: "Success",
        description: "Default address updated",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to set default address",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  const handleEditAddress = (address) => {
    setEditingAddress(address);
    onOpen();
  };

  const handleAddAddress = () => {
    setEditingAddress(null);
    onOpen();
  };

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minH="400px">
        <Spinner size="xl" />
      </Box>
    );
  }



  return (
    <Box mt={24} px={6} maxW="1200px" mx="auto">
      <VStack spacing={8} align="stretch">
        {/* Account Overview */}
        <Card>
          <CardHeader>
            <Text fontSize="2xl" fontWeight="bold">Account Overview</Text>
          </CardHeader>
          <CardBody>
            <Grid templateColumns="repeat(auto-fit, minmax(200px, 1fr))" gap={6}>
              <Stat>
                <StatLabel>Total Orders</StatLabel>
                <StatNumber>{orders?.length || 0}</StatNumber>
                <StatHelpText>Orders placed</StatHelpText>
              </Stat>
              <Stat>
                <StatLabel>Cart Items</StatLabel>
                <StatNumber>{cart?.length || 0}</StatNumber>
                <StatHelpText>Items in your cart</StatHelpText>
              </Stat>
              <Stat>
                <StatLabel>Wishlist Items</StatLabel>
                <StatNumber>{wish?.length || 0}</StatNumber>
                <StatHelpText>Items in your wishlist</StatHelpText>
              </Stat>
              <Stat>
                <StatLabel>Addresses</StatLabel>
                <StatNumber>{addressState?.addresses?.length || 0}</StatNumber>
                <StatHelpText>Saved addresses</StatHelpText>
              </Stat>
            </Grid>
          </CardBody>
        </Card>

        <Tabs variant="enclosed" colorScheme="blue">
          <TabList>
            <Tab>Account Details</Tab>
            <Tab>Addresses</Tab>
            <Tab>Orders</Tab>
          </TabList>

          <TabPanels>
            {/* Account Details Tab */}
            <TabPanel>
              <Card>
                <CardHeader>
                  <Text fontSize="xl" fontWeight="bold">Personal Information</Text>
                </CardHeader>
                <CardBody>
                  <Accountdetails />
                </CardBody>
              </Card>
            </TabPanel>



            <TabPanel>
              <Card>
                <CardHeader>
                  <HStack justify="space-between">
                    <Text fontSize="xl" fontWeight="bold">
                      My Addresses ({addressState?.addresses?.length || 0})
                    </Text>
                    <Button
                      leftIcon={<AddIcon />}
                      colorScheme="blue"
                      onClick={handleAddAddress}
                      size="md"
                    >
                      Add Address
                    </Button>
                  </HStack>
                </CardHeader>
                <CardBody>
                  {addressState?.addresses?.length === 0 ? (
                    // Empty state - make it more appealing
                    <Box textAlign="center" py={12}>
                      <Text fontSize="6xl" mb={4}>📍</Text>
                      <Text color="gray.500" fontSize="lg" mb={2}>
                        No addresses saved yet
                      </Text>
                      <Text color="gray.400" fontSize="sm" mb={6}>
                        Add your first address to get started with deliveries
                      </Text>
                      <Button
                        colorScheme="blue"
                        size="lg"
                        onClick={handleAddAddress}
                      >
                        Add Your First Address
                      </Button>
                    </Box>
                  ) : (
                    // Address list - simplified layout
                    <VStack spacing={4} align="stretch">
                      {addressState?.addresses?.map((address) => (
                        <Card
                          key={address.id}
                          variant="outline"
                          border={address.isDefault ? "2px solid" : "1px solid"}
                          borderColor={address.isDefault ? "blue.200" : "gray.200"}
                          bg={address.isDefault ? "blue.50" : "white"}
                        >
                          <CardBody>
                            <HStack justify="space-between" align="start">
                              <VStack align="start" spacing={3} flex={1}>
                                {/* Name and Default Badge */}
                                <HStack>
                                  <Text fontWeight="bold" fontSize="lg">
                                    {address.fullName}
                                  </Text>
                                  {address.isDefault && (
                                    <Badge colorScheme="blue" variant="solid">
                                      ⭐ Default
                                    </Badge>
                                  )}
                                  <Badge
                                    variant="outline"
                                    colorScheme={
                                      address.addressType === 'home' ? 'green' :
                                        address.addressType === 'work' ? 'purple' : 'gray'
                                    }
                                  >
                                    {address.addressType === 'home' ? '🏠 Home' :
                                      address.addressType === 'work' ? '🏢 Work' : '📍 Other'}
                                  </Badge>
                                </HStack>

                                {/* Phone */}
                                <Text color="gray.600" fontSize="sm">
                                  📞 {address.phone}
                                </Text>

                                {/* Address */}
                                <Text color="gray.700">
                                  {address.addressLine1}
                                  {address.addressLine2 && `, ${address.addressLine2}`}
                                  <br />
                                  {address.city}, {address.state} - {address.pincode}
                                </Text>
                              </VStack>

                              {/* Action Buttons */}
                              <VStack spacing={2}>
                                {!address.isDefault && (
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    colorScheme="blue"
                                    leftIcon={<StarIcon />}
                                    onClick={() => handleSetDefaultAddress(address.id)}
                                  >
                                    Set Default
                                  </Button>
                                )}
                                <HStack>
                                  <IconButton
                                    icon={<EditIcon />}
                                    size="sm"
                                    variant="ghost"
                                    colorScheme="blue"
                                    onClick={() => handleEditAddress(address)}
                                    title="Edit address"
                                  />
                                  <IconButton
                                    icon={<DeleteIcon />}
                                    size="sm"
                                    variant="ghost"
                                    colorScheme="red"
                                    onClick={() => {
                                      if (window.confirm('Are you sure you want to delete this address?')) {
                                        handleDeleteAddress(address.id);
                                      }
                                    }}
                                    title="Delete address"
                                  />
                                </HStack>
                              </VStack>
                            </HStack>
                          </CardBody>
                        </Card>
                      ))}
                    </VStack>
                  )}
                </CardBody>
              </Card>
            </TabPanel>


            {/* Orders Tab */}
            <TabPanel>
              <Card>
                <CardHeader>
                  <Text fontSize="xl" fontWeight="bold">Order History</Text>
                </CardHeader>
                <CardBody>
                  {ordersLoading ? (
                    <Box textAlign="center" py={8}>
                      <Spinner size="lg" />
                      <Text mt={4} color="gray.500">Loading your orders...</Text>
                    </Box>
                  ) : orders?.length === 0 ? (
                    <Box textAlign="center" py={12}>
                      <Text fontSize="6xl" mb={4}>📦</Text>
                      <Text color="gray.500" fontSize="lg" mb={2}>
                        No orders yet
                      </Text>
                      <Text color="gray.400" fontSize="sm" mb={6}>
                        Start shopping to see your orders here
                      </Text>
                      <Button
                        colorScheme="blue"
                        size="lg"
                        onClick={() => window.location.href = '/'}
                      >
                        Start Shopping
                      </Button>
                    </Box>
                  ) : (
                    <VStack spacing={4} align="stretch">
                      {orders.map((order) => (
                        <Card
                          key={order._id || order.id}
                          variant="outline"
                          border="1px solid"
                          borderColor="gray.200"
                        >
                          <CardBody>
                            <HStack justify="space-between" align="start" mb={4}>
                              <VStack align="start" spacing={2}>
                                <HStack>
                                  <Text fontWeight="bold" fontSize="lg">
                                    Order #{order.orderNumber}
                                  </Text>
                                  <Badge
                                    colorScheme={
                                      order.orderStatus === 'delivered' ? 'green' :
                                        order.orderStatus === 'confirmed' ? 'blue' :
                                          order.orderStatus === 'cancelled' ? 'red' : 'yellow'
                                    }
                                    variant="solid"
                                  >
                                    {order.orderStatus}
                                  </Badge>
                                </HStack>
                                <Text color="gray.600" fontSize="sm">
                                  Placed on {new Date(order.createdAt).toLocaleDateString('en-IN')}
                                </Text>
                                <Text fontWeight="bold" color="green.600">
                                  Total: ₹{order.totalAmount}
                                </Text>
                              </VStack>
                              <VStack spacing={2}>
                                <Button
                                  size="sm"
                                  colorScheme="blue"
                                  variant="outline"
                                  onClick={() => window.location.href = `/ordersuccess/${order.id}`}
                                >
                                  View Details
                                </Button>
                                {order.orderStatus === 'pending' && (
                                  <Button
                                    size="sm"
                                    colorScheme="red"
                                    variant="ghost"
                                    isLoading={cancellingOrderId === order.id}
                                    loadingText="Cancelling..."
                                    onClick={() => {
                                      if (window.confirm('Are you sure you want to cancel this order? This action cannot be undone.')) {
                                        handleCancelOrder(order.id);
                                      }
                                    }}
                                  >
                                    Cancel Order
                                  </Button>
                                )}
                              </VStack>
                            </HStack>

                            <Divider mb={4} />

                            {/* Order Items Summary */}
                            <Box>
                              <Text fontSize="sm" fontWeight="bold" mb={3}>
                                Items ({order.orderItems?.length || 0}):
                              </Text>
                              <HStack spacing={4} overflowX="auto" pb={2}>
                                {order.orderItems?.slice(0, 3).map((item, index) => (
                                  <Box key={index} minW="100px">
                                    <Image

                                      src={`http://localhost:5000/uploads/${item.image || item.product?.image}`}
                                      alt={item.title || item.product?.title}
                                      boxSize="60px"
                                      objectFit="cover"
                                      borderRadius="md"
                                      border="1px solid"
                                      borderColor="gray.200"
                                    />
                                    <Text fontSize="xs" mt={1} noOfLines={2}>
                                      {item.title || item.product?.title}
                                    </Text>
                                  </Box>
                                ))}
                                {order.orderItems?.length > 3 && (
                                  <Box minW="60px" textAlign="center">
                                    <Box
                                      boxSize="60px"
                                      bg="gray.100"
                                      borderRadius="md"
                                      display="flex"
                                      alignItems="center"
                                      justifyContent="center"
                                      border="1px solid"
                                      borderColor="gray.200"
                                    >
                                      <Text fontSize="sm" color="gray.600">
                                        +{order.orderItems.length - 3}
                                      </Text>
                                    </Box>
                                  </Box>
                                )}
                              </HStack>
                            </Box>
                          </CardBody>
                        </Card>
                      ))}

                      {/* Pagination if needed */}
                      {ordersPagination?.totalPages > 1 && (
                        <HStack justify="center" mt={6}>
                          <Button
                            size="sm"
                            disabled={ordersPagination.currentPage === 1}
                            onClick={() => loadOrders(ordersPagination.currentPage - 1)}
                          >
                            Previous
                          </Button>
                          <Text>
                            Page {ordersPagination.currentPage} of {ordersPagination.totalPages}
                          </Text>
                          <Button
                            size="sm"
                            disabled={ordersPagination.currentPage === ordersPagination.totalPages}
                            onClick={() => loadOrders(ordersPagination.currentPage + 1)}
                          >
                            Next
                          </Button>
                        </HStack>
                      )}
                    </VStack>
                  )}
                </CardBody>
              </Card>
            </TabPanel>
          </TabPanels>
        </Tabs>
      </VStack>

      {/* Address Modal */}
      <Modal isOpen={isOpen} onClose={handleModalClose} size={{ base: "full", md: "xl" }}>
        <ModalOverlay />
        <ModalContent mx={{ base: 0, md: 4 }} my={{ base: 0, md: 16 }}>
          <ModalHeader bg="blue.50" borderRadius="md">
            <HStack>
              <Text>
                {editingAddress ? '✏️ Edit Address' : '➕ Add New Address'}
              </Text>
            </HStack>
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <Address
              userId={userId}
              editingAddress={editingAddress}
              onClose={handleModalClose}
              onSuccess={() => {
                handleModalClose();
                loadUserAddresses(addressDispatch);
              }}
            />
          </ModalBody>
        </ModalContent>
      </Modal>
    </Box>
  );
}

export default AccountTabs;
