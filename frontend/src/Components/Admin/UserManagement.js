
import React, { useState, useEffect, useMemo } from 'react';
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
  Divider
} from '@chakra-ui/react';
import { ViewIcon, EditIcon } from '@chakra-ui/icons';
import { getAllUsers, getUserById, updateUserStatus } from '../../Services/UserServices';

function UserManagement() {
  const [allUsers, setAllUsers] = useState([]); // Store all users from initial load
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 10;

  const { isOpen, onOpen, onClose } = useDisclosure();
  const cardBg = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.600');

  useEffect(() => {
    loadAllUsers();
  }, []);

  const loadAllUsers = async () => {
    try {
      setLoading(true);
      const result = await getAllUsers({
        // Load all users without pagination
        page: 1,
        limit: 1000, // Large limit to get all users
        search: '',
        status: ''
      });
      
      if (result.users) {
        setAllUsers(result.users);
      }
    } catch (error) {
      console.error('Failed to load users:', error);
    } finally {
      setLoading(false);
    }
  };

  // Filter and search users on the frontend
  const filteredUsers = useMemo(() => {
    let filtered = [...allUsers];

    // Apply search filter
    if (searchTerm.trim()) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(user => 
        `${user.firstName} ${user.lastName}`.toLowerCase().includes(searchLower) ||
        user.email.toLowerCase().includes(searchLower) ||
        (user.phone && user.phone.toLowerCase().includes(searchLower))
      );
    }

    // Apply status filter
    if (statusFilter !== '') {
      const isActiveFilter = statusFilter === 'true';
      filtered = filtered.filter(user => user.isActive === isActiveFilter);
    }

    return filtered;
  }, [allUsers, searchTerm, statusFilter]);

  // Calculate pagination
  const paginationData = useMemo(() => {
    const totalUsers = filteredUsers.length;
    const totalPages = Math.ceil(totalUsers / usersPerPage);
    const startIndex = (currentPage - 1) * usersPerPage;
    const endIndex = startIndex + usersPerPage;
    const currentUsers = filteredUsers.slice(startIndex, endIndex);

    return {
      currentUsers,
      totalPages,
      totalUsers,
      currentPage
    };
  }, [filteredUsers, currentPage, usersPerPage]);

  // Calculate user statistics
  const userStats = useMemo(() => {
    const totalUsers = allUsers.length;
    const activeUsers = allUsers.filter(user => user.isActive).length;
    const inactiveUsers = totalUsers - activeUsers;

    return {
      totalUsers,
      activeUsers,
      inactiveUsers
    };
  }, [allUsers]);


  const handleSearch = () => {
    setCurrentPage(1); // Reset to first page when searching
  };

  const handleStatusFilter = (status) => {
    setStatusFilter(status);
    setCurrentPage(1); // Reset to first page when filtering
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setStatusFilter('');
    setCurrentPage(1);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleViewUser = async (userId) => {
    try {
      setLoading(true);
      const user = await getUserById(userId);
      if (user) {
        setSelectedUser(user);
        onOpen();
      }
    } catch (error) {
      console.error('Failed to load user details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusToggle = async (userId, currentStatus) => {
    try {
      await updateUserStatus(userId, !currentStatus);
      // Update the user in the local state
      setAllUsers(prevUsers => 
        prevUsers.map(user => 
          user.id === userId ? { ...user, isActive: !currentStatus } : user
        )
      );
    } catch (error) {
      console.error('Failed to update user status:', error);
    }
  };

  const getStatusColor = (isActive) => {
    return isActive ? 'green' : 'red';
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

  // Handle search on Enter key press
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <Box>
      <VStack spacing={6} align="stretch">
        {/* User Statistics */}
        <Grid templateColumns="repeat(auto-fit, minmax(200px, 1fr))" gap={4}>
          <GridItem>
            <Card bg={cardBg} borderColor={borderColor} borderWidth="1px">
              <CardBody>
                <Stat>
                  <StatLabel>Total Users</StatLabel>
                  <StatNumber color="blue.500">{userStats.totalUsers}</StatNumber>
                  <StatHelpText>All registered users</StatHelpText>
                </Stat>
              </CardBody>
            </Card>
          </GridItem>
          
          <GridItem>
            <Card bg={cardBg} borderColor={borderColor} borderWidth="1px">
              <CardBody>
                <Stat>
                  <StatLabel>Active Users</StatLabel>
                  <StatNumber color="green.500">{userStats.activeUsers}</StatNumber>
                  <StatHelpText>Currently active</StatHelpText>
                </Stat>
              </CardBody>
            </Card>
          </GridItem>
          
          <GridItem>
            <Card bg={cardBg} borderColor={borderColor} borderWidth="1px">
              <CardBody>
                <Stat>
                  <StatLabel>Inactive Users</StatLabel>
                  <StatNumber color="red.500">{userStats.inactiveUsers}</StatNumber>
                  <StatHelpText>Deactivated users</StatHelpText>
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
                placeholder="Search by name, email, or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                maxW="300px"
                onKeyPress={handleKeyPress}
              />
              
              <Select
                placeholder="Filter by status"
                value={statusFilter}
                onChange={(e) => handleStatusFilter(e.target.value)}
                maxW="200px"
              >
                <option value="">All Status</option>
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </Select>
              
              <Button colorScheme="teal" onClick={handleSearch}>
                Search
              </Button>
              
              <Button variant="outline" onClick={handleClearFilters}>
                Clear
              </Button>

              {/* Show filtered results count */}
              <Text fontSize="sm" color="gray.600">
                Showing {paginationData.currentUsers.length} of {paginationData.totalUsers} users
              </Text>
            </Flex>
          </CardBody>
        </Card>

        {/* Users Table */}
        <Card bg={cardBg} borderColor={borderColor} borderWidth="1px">
          <CardBody>
            {loading ? (
              <Flex justify="center" py={8}>
                <Spinner size="lg" color="teal.500" />
              </Flex>
            ) : paginationData.currentUsers.length === 0 ? (
              <Alert status="info">
                <AlertIcon />
                {searchTerm || statusFilter ? 'No users found matching your criteria' : 'No users found'}
              </Alert>
            ) : (
              <Box overflowX="auto">
                <Table variant="simple">
                  <Thead>
                    <Tr>
                      <Th>Name</Th>
                      <Th>Email</Th>
                      <Th>Phone</Th>
                      <Th>Status</Th>
                      <Th>Registered</Th>
                      <Th>Actions</Th>
                    </Tr>
                  </Thead>
                  <Tbody>
                    {paginationData.currentUsers.map((user) => (
                      <Tr key={user.id}>
                        <Td fontWeight="medium">
                          {user.firstName} {user.lastName}
                        </Td>
                        <Td>{user.email}</Td>
                        <Td>{user.phone || 'N/A'}</Td>
                        <Td>
                          <Badge colorScheme={getStatusColor(user.isActive)}>
                            {user.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </Td>
                        <Td>{formatDate(user.createdAt)}</Td>
                        <Td>
                          <HStack spacing={2}>
                            <IconButton
                              aria-label="View user"
                              icon={<ViewIcon />}
                              size="sm"
                              colorScheme="blue"
                              variant="ghost"
                              onClick={() => handleViewUser(user.id)}
                            />
                            <Button
                              size="sm"
                              colorScheme={user.isActive ? 'red' : 'green'}
                              variant="ghost"
                              onClick={() => handleStatusToggle(user.id, user.isActive)}
                            >
                              {user.isActive ? 'Deactivate' : 'Activate'}
                            </Button>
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

        {/* Pagination */}
        {paginationData.totalPages > 1 && (
          <Card bg={cardBg} borderColor={borderColor} borderWidth="1px">
            <CardBody>
              <Flex justify="center" align="center" gap={4}>
                <Button
                  disabled={currentPage === 1}
                  onClick={() => handlePageChange(currentPage - 1)}
                >
                  Previous
                </Button>
                
                <Text>
                  Page {currentPage} of {paginationData.totalPages}
                </Text>
                
                <Button
                  disabled={currentPage === paginationData.totalPages}
                  onClick={() => handlePageChange(currentPage + 1)}
                >
                  Next
                </Button>
              </Flex>
            </CardBody>
          </Card>
        )}
      </VStack>

      {/* User Details Modal */}
      <Modal isOpen={isOpen} onClose={onClose} size="lg">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>User Details</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            {selectedUser && (
              <VStack align="start" spacing={4}>
                <Box>
                  <Text fontWeight="bold">Personal Information</Text>
                  <Divider my={2} />
                  <Grid templateColumns="repeat(2, 1fr)" gap={4}>
                    <Box>
                      <Text fontSize="sm" color="gray.600">Name</Text>
                      <Text>{selectedUser.firstName} {selectedUser.lastName}</Text>
                    </Box>
                    <Box>
                      <Text fontSize="sm" color="gray.600">Email</Text>
                      <Text>{selectedUser.email}</Text>
                    </Box>
                    <Box>
                      <Text fontSize="sm" color="gray.600">Phone</Text>
                      <Text>{selectedUser.phone || 'N/A'}</Text>
                    </Box>
                    <Box>
                      <Text fontSize="sm" color="gray.600">Status</Text>
                      <Badge colorScheme={getStatusColor(selectedUser.isActive)}>
                        {selectedUser.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </Box>
                  </Grid>
                </Box>

                <Box>
                  <Text fontWeight="bold">Account Information</Text>
                  <Divider my={2} />
                  <Grid templateColumns="repeat(2, 1fr)" gap={4}>
                    <Box>
                      <Text fontSize="sm" color="gray.600">Registered</Text>
                      <Text>{formatDate(selectedUser.createdAt)}</Text>
                    </Box>
                    <Box>
                      <Text fontSize="sm" color="gray.600">Last Updated</Text>
                      <Text>{formatDate(selectedUser.updatedAt)}</Text>
                    </Box>
                    <Box>
                      <Text fontSize="sm" color="gray.600">Role</Text>
                      <Text>{selectedUser.role || 'User'}</Text>
                    </Box>
                   
                  </Grid>
                </Box>

                {selectedUser.addresses && selectedUser.addresses.length > 0 && (
                  <Box w="full">
                    <Text fontWeight="bold">Addresses ({selectedUser.addresses.length})</Text>
                    <Divider my={2} />
                    <VStack align="start" spacing={2}>
                      {selectedUser.addresses.slice(0, 3).map((address, index) => (
                        <Box key={index} p={3} bg="gray.50" borderRadius="md" w="full">
                          <Text fontSize="sm" fontWeight="medium">{address.fullName}</Text>
                          <Text fontSize="sm">{address.address}</Text>
                          <Text fontSize="sm">{address.city}, {address.state} - {address.pincode}</Text>
                          <Text fontSize="sm">Phone: {address.phone}</Text>
                          {address.isDefault && (
                            <Badge size="sm" colorScheme="blue">Default</Badge>
                          )}
                        </Box>
                      ))}
                    </VStack>
                  </Box>
                )}
              </VStack>
            )}
          </ModalBody>
          <ModalFooter>
            <Button onClick={onClose}>Close</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
}

export default UserManagement;