import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  VStack,
  HStack,
  Text,
  Badge,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Select,
  IconButton,
  Card,
  CardBody,
  CardHeader,
  Divider,
  useToast,
} from '@chakra-ui/react';
import { EditIcon, DeleteIcon, AddIcon, StarIcon } from '@chakra-ui/icons';
import { useAddressContext } from '../../Context/AllContextIndex';
import { 
  addAddress, 
  updateAddress, 
  deleteAddress, 
  setDefaultAddress,
  loadUserAddresses 
} from '../../Services/AddressServices';
import { updateUserProfile, loadUserProfile } from '../../Services/UserServices';

function AddressManagement() {
  const { state, dispatch } = useAddressContext();
  const { addresses, userProfile } = state;
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();
  
  const [editingAddress, setEditingAddress] = useState(null);
  const [editingProfile, setEditingProfile] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    addressType: 'home'
  });
  const [profileData, setProfileData] = useState({
    firstName: '',
    lastName: '',
    phone: ''
  });

  useEffect(() => {
    if (userProfile) {
      setProfileData({
        firstName: userProfile.firstName || '',
        lastName: userProfile.lastName || '',
        phone: userProfile.phone || ''
      });
    }
  }, [userProfile]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingAddress) {
        await updateAddress(editingAddress.id, formData, dispatch);
      } else {
        await addAddress(formData, dispatch);
      }
      handleClose();
    } catch (error) {
      console.error('Error saving address:', error);
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateUserProfile(profileData, dispatch);
      setEditingProfile(false);
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  const handleEdit = (address) => {
    setEditingAddress(address);
    setFormData({
      fullName: address.fullName,
      phone: address.phone,
      address: address.address,
      city: address.city,
      state: address.state,
      pincode: address.pincode,
      addressType: address.addressType
    });
    onOpen();
  };

  const handleDelete = async (addressId) => {
    if (window.confirm('Are you sure you want to delete this address?')) {
      await deleteAddress(addressId, dispatch);
    }
  };

  const handleSetDefault = async (addressId) => {
    await setDefaultAddress(addressId, dispatch);
  };

  const handleClose = () => {
    setEditingAddress(null);
    setFormData({
      fullName: '',
      phone: '',
      address: '',
      city: '',
      state: '',
      pincode: '',
      addressType: 'home'
    });
    onClose();
  };

  const handleAddNew = () => {
    setEditingAddress(null);
    setFormData({
      fullName: '',
      phone: '',
      address: '',
      city: '',
      state: '',
      pincode: '',
      addressType: 'home'
    });
    onOpen();
  };

  return (
    <Box p={6} maxW="1200px" mx="auto">
      <VStack spacing={8} align="stretch">
        {/* Profile Section */}
        <Card>
          <CardHeader>
            <HStack justify="space-between">
              <Text fontSize="xl" fontWeight="bold">Profile Information</Text>
              <Button
                size="sm"
                colorScheme={editingProfile ? "green" : "blue"}
                onClick={() => setEditingProfile(!editingProfile)}
              >
                {editingProfile ? "Save" : "Edit"}
              </Button>
            </HStack>
          </CardHeader>
          <CardBody>
            {editingProfile ? (
              <form onSubmit={handleProfileSubmit}>
                <VStack spacing={4}>
                  <HStack spacing={4} w="full">
                    <FormControl isRequired>
                      <FormLabel>First Name</FormLabel>
                      <Input
                        name="firstName"
                        value={profileData.firstName}
                        onChange={handleProfileChange}
                        placeholder="First Name"
                      />
                    </FormControl>
                    <FormControl isRequired>
                      <FormLabel>Last Name</FormLabel>
                      <Input
                        name="lastName"
                        value={profileData.lastName}
                        onChange={handleProfileChange}
                        placeholder="Last Name"
                      />
                    </FormControl>
                  </HStack>
                  <FormControl isRequired>
                    <FormLabel>Phone Number</FormLabel>
                    <Input
                      name="phone"
                      value={profileData.phone}
                      onChange={handleProfileChange}
                      placeholder="Phone Number"
                      type="tel"
                    />
                  </FormControl>
                  <HStack w="full">
                    <Button type="submit" colorScheme="green">
                      Save Profile
                    </Button>
                    <Button onClick={() => setEditingProfile(false)}>
                      Cancel
                    </Button>
                  </HStack>
                </VStack>
              </form>
            ) : (
              <VStack align="start" spacing={3}>
                <Text><strong>Name:</strong> {userProfile?.firstName} {userProfile?.lastName}</Text>
                <Text><strong>Email:</strong> {userProfile?.email}</Text>
                <Text><strong>Phone:</strong> {userProfile?.phone || 'Not provided'}</Text>
              </VStack>
            )}
          </CardBody>
        </Card>

        {/* Addresses Section */}
        <Card>
          <CardHeader>
            <HStack justify="space-between">
              <Text fontSize="xl" fontWeight="bold">Addresses</Text>
              <Button leftIcon={<AddIcon />} colorScheme="blue" onClick={handleAddNew}>
                Add New Address
              </Button>
            </HStack>
          </CardHeader>
          <CardBody>
            {addresses && addresses.length > 0 ? (
              <VStack spacing={4} align="stretch">
                {addresses.map((address) => (
                  <Card key={address.id} variant="outline">
                    <CardBody>
                      <HStack justify="space-between" align="start">
                        <VStack align="start" spacing={2} flex={1}>
                          <HStack>
                            <Text fontWeight="bold">{address.fullName}</Text>
                            {address.isDefault && (
                              <Badge colorScheme="green">Default</Badge>
                            )}
                            <Badge colorScheme="blue">{address.addressType}</Badge>
                          </HStack>
                          <Text>{address.phone}</Text>
                          <Text>{address.address}</Text>
                          <Text>{address.city}, {address.state} - {address.pincode}</Text>
                        </VStack>
                        <VStack spacing={2}>
                          {!address.isDefault && (
                            <IconButton
                              size="sm"
                              icon={<StarIcon />}
                              onClick={() => handleSetDefault(address.id)}
                              title="Set as default"
                            />
                          )}
                          <IconButton
                            size="sm"
                            icon={<EditIcon />}
                            onClick={() => handleEdit(address)}
                            title="Edit address"
                          />
                          <IconButton
                            size="sm"
                            icon={<DeleteIcon />}
                            colorScheme="red"
                            onClick={() => handleDelete(address.id)}
                            title="Delete address"
                          />
                        </VStack>
                      </HStack>
                    </CardBody>
                  </Card>
                ))}
              </VStack>
            ) : (
              <Text textAlign="center" color="gray.500">
                No addresses found. Add your first address to get started.
              </Text>
            )}
          </CardBody>
        </Card>
      </VStack>

      {/* Add/Edit Address Modal */}
      <Modal isOpen={isOpen} onClose={handleClose} size="lg">
        <ModalOverlay />
        <ModalContent>
          <form onSubmit={handleSubmit}>
            <ModalHeader>
              {editingAddress ? 'Edit Address' : 'Add New Address'}
            </ModalHeader>
            <ModalCloseButton />
            <ModalBody>
              <VStack spacing={4}>
                <FormControl isRequired>
                  <FormLabel>Full Name</FormLabel>
                  <Input
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    placeholder="Full Name"
                  />
                </FormControl>
                <FormControl isRequired>
                  <FormLabel>Phone Number</FormLabel>
                  <Input
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="Phone Number"
                    type="tel"
                  />
                </FormControl>
                <FormControl isRequired>
                  <FormLabel>Address</FormLabel>
                  <Input
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    placeholder="Full Address"
                  />
                </FormControl>
                <HStack spacing={4} w="full">
                  <FormControl isRequired>
                    <FormLabel>City</FormLabel>
                    <Input
                      name="city"
                      value={formData.city}
                      onChange={handleInputChange}
                      placeholder="City"
                    />
                  </FormControl>
                  <FormControl isRequired>
                    <FormLabel>State</FormLabel>
                    <Input
                      name="state"
                      value={formData.state}
                      onChange={handleInputChange}
                      placeholder="State"
                    />
                  </FormControl>
                </HStack>
                <HStack spacing={4} w="full">
                  <FormControl isRequired>
                    <FormLabel>Pincode</FormLabel>
                    <Input
                      name="pincode"
                      value={formData.pincode}
                      onChange={handleInputChange}
                      placeholder="Pincode"
                    />
                  </FormControl>
                  <FormControl>
                    <FormLabel>Address Type</FormLabel>
                    <Select
                      name="addressType"
                      value={formData.addressType}
                      onChange={handleInputChange}
                    >
                      <option value="home">Home</option>
                      <option value="work">Work</option>
                      <option value="other">Other</option>
                    </Select>
                  </FormControl>
                </HStack>
              </VStack>
            </ModalBody>
            <ModalFooter>
              <Button variant="ghost" mr={3} onClick={handleClose}>
                Cancel
              </Button>
              <Button colorScheme="blue" type="submit">
                {editingAddress ? 'Update' : 'Add'} Address
              </Button>
            </ModalFooter>
          </form>
        </ModalContent>
      </Modal>
    </Box>
  );
}

export default AddressManagement; 