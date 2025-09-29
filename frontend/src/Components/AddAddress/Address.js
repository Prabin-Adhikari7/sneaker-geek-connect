

import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  Select,
  VStack,
  HStack,
  Textarea,
  Switch,
  FormErrorMessage,
  useToast,
  SimpleGrid,
} from '@chakra-ui/react';
import { addAddress, updateAddress } from '../../Services/AddressServices';

const Address = ({ userId, editingAddress, onClose,onSuccess }) => {
  const toast = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  
  // Simplified initial state - only essential fields
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    addressType: 'home',
    isDefault: false
  });

  // Pre-fill form when editing
  useEffect(() => {
    if (editingAddress) {
      setFormData({
        fullName: editingAddress.fullName || '',
        phone: editingAddress.phone || '',
        address: editingAddress.address ||  '',
        city: editingAddress.city || '',
        state: editingAddress.state || '',
        pincode: editingAddress.pincode ||  '',
        addressType: editingAddress.addressType || 'home',
        isDefault: editingAddress.isDefault || false
      });
    }
  }, [editingAddress]);

  // Simplified input handler
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear error when user types
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Simple validation
  const validateForm = () => {
    const errors = {};
    const required = ['fullName', 'phone', 'address', 'city', 'state', 'pincode'];
    
    required.forEach(field => {
      if (!formData[field]?.trim()) {
        errors[field] = `${field.replace(/([A-Z])/g, ' $1')} is required`;
      }
    });

    // Phone validation
    if (formData.phone && !/^\d{10}$/.test(formData.phone.replace(/\D/g, ''))) {
      errors.phone = 'Please enter a valid 10-digit phone number';
    }

    // Pincode validation
    if (formData.pincode && !/^\d{6}$/.test(formData.pincode)) {
      errors.pincode = 'Please enter a valid 6-digit pincode';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast({
        title: "Please fix the errors",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const addressData = {
        ...formData,
        userId,
        address: formData.address, // For backward compatibility

      };

      if (editingAddress) {
        await updateAddress(editingAddress.id, addressData);
        toast({
          title: "Address updated successfully!",
          status: "success",
          duration: 3000,
          isClosable: true,
        });
      } else {
        await addAddress(addressData);
        toast({
          title: "Address added successfully!",
          status: "success",
          duration: 3000,
          isClosable: true,
        });
      }

      onSuccess();
      
    } catch (error) {
      toast({
        title: "Error",
        description: error.message || "Something went wrong",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box as="form" onSubmit={handleSubmit}>
      <VStack spacing={4}>
        {/* Name and Phone */}
        <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4} w="full">
          <FormControl isRequired isInvalid={formErrors.fullName}>
            <FormLabel>Full Name</FormLabel>
            <Input
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Enter your full name"
            />
            <FormErrorMessage>{formErrors.fullName}</FormErrorMessage>
          </FormControl>

          <FormControl isRequired isInvalid={formErrors.phone}>
            <FormLabel>Phone Number</FormLabel>
            <Input
              name="phone"
              type="tel"
              value={formData.phone}
              onChange={handleChange}
              placeholder="10-digit phone number"
              maxLength={10}
            />
            <FormErrorMessage>{formErrors.phone}</FormErrorMessage>
          </FormControl>
        </SimpleGrid>

        {/* Address Lines */}
        <FormControl isRequired isInvalid={formErrors.address}>
          <FormLabel>Address</FormLabel>
          <Textarea
            name="address"
            value={formData.address}
            onChange={handleChange}
            placeholder="House number, street name"
            rows={2}
          />
          <FormErrorMessage>{formErrors.address}</FormErrorMessage>
        </FormControl>

        {/* City, State, Pincode */}
        <SimpleGrid columns={{ base: 1, md: 3 }} spacing={4} w="full">
          <FormControl isRequired isInvalid={formErrors.city}>
            <FormLabel>City</FormLabel>
            <Input
              name="city"
              value={formData.city}
              onChange={handleChange}
              placeholder="City"
            />
            <FormErrorMessage>{formErrors.city}</FormErrorMessage>
          </FormControl>

          <FormControl isRequired isInvalid={formErrors.state}>
            <FormLabel>State</FormLabel>
            <Input
              name="state"
              value={formData.state}
              onChange={handleChange}
              placeholder="State"
            />
            <FormErrorMessage>{formErrors.state}</FormErrorMessage>
          </FormControl>

          <FormControl isRequired isInvalid={formErrors.pincode}>
            <FormLabel>Pincode</FormLabel>
            <Input
              name="pincode"
              value={formData.pincode}
              onChange={handleChange}
              placeholder="6-digit pincode"
              maxLength={6}
            />
            <FormErrorMessage>{formErrors.pincode}</FormErrorMessage>
          </FormControl>
        </SimpleGrid>

        {/* Address Type and Default */}
        <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4} w="full">
          <FormControl>
            <FormLabel>Address Type</FormLabel>
            <Select
              name="addressType"
              value={formData.addressType}
              onChange={handleChange}
            >
              <option value="home">🏠 Home</option>
              <option value="work">🏢 Work</option>
              <option value="other">📍 Other</option>
            </Select>
          </FormControl>

          <FormControl display="flex" alignItems="center" justifyContent="space-between">
            <FormLabel mb="0">Set as default address</FormLabel>
            <Switch
              name="isDefault"
              isChecked={formData.isDefault}
              onChange={handleChange}
              colorScheme="blue"
            />
          </FormControl>
        </SimpleGrid>

        {/* Action Buttons */}
        <HStack spacing={4} w="full" justify="flex-end" pt={4}>
          <Button variant="outline" onClick={onClose} isDisabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            colorScheme="blue"
            isLoading={isSubmitting}
            loadingText={editingAddress ? "Updating..." : "Adding..."}
            minW="120px"
          >
            {editingAddress ? "Update Address" : "Add Address"}
          </Button>
        </HStack>
      </VStack>
    </Box>
  );
};

export default Address;