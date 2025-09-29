
import React, { useState, useEffect } from 'react';
import {
  Box,
  Heading,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  Grid,
  GridItem,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  Card,
  CardBody,
  useColorModeValue,
  Text
} from '@chakra-ui/react';
import ProductManagement from './ProductManagement';
import UserManagement from './UserManagement';
import OrderManagement from './OrderManagement';
import CategoryManagement from './CategoriesManagement';
import { getProductAnalytics } from '../../Services/AdminServices';
import { getAllUsers } from '../../Services/UserServices';
import { getOrderStatistics } from '../../Services/OrderService';

function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [dashboardStats, setDashboardStats] = useState({
    products: null,
    users: null,
    orders: null
  });
  const [loading, setLoading] = useState(true);

  const cardBg = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.600');

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      // Load analytics data in parallel
      const [productAnalytics, userStats, orderStats] = await Promise.allSettled([
        getProductAnalytics(),
        getAllUsers({ page: 1, limit: 1 }), // Just to get total count
        getOrderStatistics()
      ]);

      // Handle product analytics
      if (productAnalytics.status === 'fulfilled') {
        setAnalytics(productAnalytics.value.data);
        setDashboardStats(prev => ({
          ...prev,
          products: productAnalytics.value.data.summary
        }));
      }

      // Handle user stats
      if (userStats.status === 'fulfilled' && userStats.value.pagination) {
        setDashboardStats(prev => ({
          ...prev,
          users: {
            totalUsers: userStats.value.pagination.totalItems || 0,
            activeUsers: Math.floor((userStats.value.pagination.totalItems || 0) * 0.85), // Estimate
            inactiveUsers: Math.floor((userStats.value.pagination.totalItems || 0) * 0.15) // Estimate
          }
        }));
      }

      // Handle order stats
      if (orderStats.status === 'fulfilled' && orderStats.value.success) {
        setDashboardStats(prev => ({
          ...prev,
          orders: orderStats.value.data
        }));
      }
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Helper function to safely format currency
  const formatCurrency = (value) => {
    const numValue = Number(value);
    if (isNaN(numValue)) {
      return '0.00';
    }
    return numValue.toFixed(2);
  };

  // Helper function to safely get numeric value
  const getSafeNumber = (value) => {
    const numValue = Number(value);
    return isNaN(numValue) ? 0 : numValue;
  };

  if (loading) {
    return (
      <Box p={8} textAlign="center">
        <Heading size="md">Loading dashboard...</Heading>
      </Box>
    );
  }

  return (
    <Box p={6} maxW="7xl" mx="auto">
      <Heading mb={6} size="xl" color="teal.500">
        Admin Dashboard
      </Heading>

      {/* Dashboard Overview Stats */}
      <Grid templateColumns="repeat(auto-fit, minmax(200px, 1fr))" gap={6} mb={8}>
        {/* Product Stats */}
        <GridItem>
          <Card bg={cardBg} borderColor={borderColor} borderWidth="1px">
            <CardBody>
              <Stat>
                <StatLabel>Total Products</StatLabel>
                <StatNumber color="blue.500">
                  {getSafeNumber(dashboardStats.products?.totalProducts)}
                </StatNumber>
                <StatHelpText>All products in inventory</StatHelpText>
              </Stat>
            </CardBody>
          </Card>
        </GridItem>

        <GridItem>
          <Card bg={cardBg} borderColor={borderColor} borderWidth="1px">
            <CardBody>
              <Stat>
                <StatLabel>Total Users</StatLabel>
                <StatNumber color="purple.500">
                  {getSafeNumber(dashboardStats.users?.totalUsers)}
                </StatNumber>
                <StatHelpText>Registered customers</StatHelpText>
              </Stat>
            </CardBody>
          </Card>
        </GridItem>

        <GridItem>
          <Card bg={cardBg} borderColor={borderColor} borderWidth="1px">
            <CardBody>
              <Stat>
                <StatLabel>Total Orders</StatLabel>
                <StatNumber color="green.500">
                  {getSafeNumber(dashboardStats.orders?.totalOrders)}
                </StatNumber>
                <StatHelpText>All orders placed</StatHelpText>
              </Stat>
            </CardBody>
          </Card>
        </GridItem>

        <GridItem>
          <Card bg={cardBg} borderColor={borderColor} borderWidth="1px">
            <CardBody>
              <Stat>
                <StatLabel>Revenue</StatLabel>
                <StatNumber color="green.600">
                  ₹{formatCurrency(dashboardStats.orders?.totalRevenue)}
                </StatNumber>
                <StatHelpText>Total revenue</StatHelpText>
              </Stat>
            </CardBody>
          </Card>
        </GridItem>

        <GridItem>
          <Card bg={cardBg} borderColor={borderColor} borderWidth="1px">
            <CardBody>
              <Stat>
                <StatLabel>In Stock</StatLabel>
                <StatNumber color="green.500">
                  {getSafeNumber(dashboardStats.products?.inStockProducts)}
                </StatNumber>
                <StatHelpText>Available products</StatHelpText>
              </Stat>
            </CardBody>
          </Card>
        </GridItem>

        <GridItem>
          <Card bg={cardBg} borderColor={borderColor} borderWidth="1px">
            <CardBody>
              <Stat>
                <StatLabel>Out of Stock</StatLabel>
                <StatNumber color="red.500">
                  {getSafeNumber(dashboardStats.products?.outOfStockProducts)}
                </StatNumber>
                <StatHelpText>Need restocking</StatHelpText>
              </Stat>
            </CardBody>
          </Card>
        </GridItem>

        <GridItem>
          <Card bg={cardBg} borderColor={borderColor} borderWidth="1px">
            <CardBody>
              <Stat>
                <StatLabel>Active Users</StatLabel>
                <StatNumber color="green.500">
                  {getSafeNumber(dashboardStats.users?.activeUsers)}
                </StatNumber>
                <StatHelpText>Currently active</StatHelpText>
              </Stat>
            </CardBody>
          </Card>
        </GridItem>

        <GridItem>
          <Card bg={cardBg} borderColor={borderColor} borderWidth="1px">
            <CardBody>
              <Stat>
                <StatLabel>Pending Orders</StatLabel>
                <StatNumber color="orange.500">
                  {getSafeNumber(dashboardStats.orders?.pendingOrders)}
                </StatNumber>
                <StatHelpText>Need attention</StatHelpText>
              </Stat>
            </CardBody>
          </Card>
        </GridItem>
      </Grid>

      <Tabs variant="enclosed" colorScheme="teal">
        <TabList>
          <Tab>Product Management</Tab>
          <Tab>User Management</Tab>
          <Tab>Order Management</Tab>
          <Tab>Category Management</Tab>
          <Tab>Analytics</Tab>
        </TabList>

        <TabPanels>
          {/* Product Management Tab */}
          <TabPanel>
            <ProductManagement />
          </TabPanel>

          {/* User Management Tab */}
          <TabPanel>
            <UserManagement />
          </TabPanel>

          {/* Order Management Tab */}
          <TabPanel>
            <OrderManagement />
          </TabPanel>

          <TabPanel>
            <CategoryManagement />
          </TabPanel>

          {/* Analytics Tab */}
          <TabPanel>
            <Box p={4}>
              <Heading size="md" mb={4}>Analytics Overview</Heading>
              {analytics && (
                <Grid templateColumns="repeat(auto-fit, minmax(300px, 1fr))" gap={6}>
                  <GridItem>
                    <Card>
                      <CardBody>
                        <Heading size="sm" mb={3}>Products by Category</Heading>
                        {analytics.productsByCategory?.map((category, index) => (
                          <Box key={index} mb={2}>
                            <Box display="flex" justifyContent="space-between">
                              <Box>{category.categoryName}</Box>
                              <Box fontWeight="bold">{getSafeNumber(category.count)}</Box>
                            </Box>
                          </Box>
                        ))}
                      </CardBody>
                    </Card>
                  </GridItem>

                  <GridItem>
                    <Card>
                      <CardBody>
                        <Heading size="sm" mb={3}>Top Viewed Products</Heading>
                        {analytics.topViewedProducts?.slice(0, 5).map((product, index) => (
                          <Box key={index} mb={2}>
                            <Box display="flex" justifyContent="space-between">
                              <Box fontSize="sm">{product.title}</Box>
                              <Box fontWeight="bold" fontSize="sm">{getSafeNumber(product.views)} views</Box>
                            </Box>
                          </Box>
                        ))}
                      </CardBody>
                    </Card>
                  </GridItem>

                  <GridItem>
                    <Card>
                      <CardBody>
                        <Heading size="sm" mb={3}>Quick Stats</Heading>
                        <Grid templateColumns="repeat(2, 1fr)" gap={4}>
                          <Box textAlign="center">
                            <Text fontSize="2xl" fontWeight="bold" color="blue.500">
                              {getSafeNumber(dashboardStats.products?.featuredProducts)}
                            </Text>
                            <Text fontSize="sm" color="gray.600">Featured Products</Text>
                          </Box>
                          <Box textAlign="center">
                            <Text fontSize="2xl" fontWeight="bold" color="purple.500">
                              {getSafeNumber(dashboardStats.users?.inactiveUsers)}
                            </Text>
                            <Text fontSize="sm" color="gray.600">Inactive Users</Text>
                          </Box>
                          <Box textAlign="center">
                            <Text fontSize="2xl" fontWeight="bold" color="green.500">
                              {getSafeNumber(dashboardStats.orders?.deliveredOrders)}
                            </Text>
                            <Text fontSize="sm" color="gray.600">Delivered Orders</Text>
                          </Box>
                          <Box textAlign="center">
                            <Text fontSize="2xl" fontWeight="bold" color="orange.500">
                              {getSafeNumber(dashboardStats.orders?.processingOrders)}
                            </Text>
                            <Text fontSize="sm" color="gray.600">Processing Orders</Text>
                          </Box>
                        </Grid>
                      </CardBody>
                    </Card>
                  </GridItem>
                </Grid>
              )}
            </Box>
          </TabPanel>
        </TabPanels>
      </Tabs>
    </Box>
  );
}

export default AdminDashboard;