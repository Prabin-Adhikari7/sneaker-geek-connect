// Create this file: src/hooks/useAddress.js

import { useState, useEffect } from 'react';
import { useToast } from '@chakra-ui/react';
import { 
  loadUserAddresses, 
  addAddress, 
  updateAddress, 
  deleteAddress, 
  setDefaultAddress,
  getDefaultAddress 
} from '../Services/AddressServices';

export const useAddress = (dispatch) => {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const toast = useToast();

  // Load addresses on mount
  useEffect(() => {
    loadAddresses();
  }, []);

  // Load all addresses
  const loadAddresses = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await loadUserAddresses(dispatch);
      setAddresses(data);
    } catch (err) {
      setError(err.message);
      toast({
        title: "Error loading addresses",
        description: err.message,
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  // Add new address
  const handleAddAddress = async (addressData) => {
    try {
      await addAddress(addressData, dispatch);
      await loadAddresses(); // Refresh list
      toast({
        title: "Success",
        description: "Address added successfully!",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
      return { success: true };
    } catch (err) {
      toast({
        title: "Error",
        description: err.message,
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      return { success: false, error: err.message };
    }
  };

  // Update address
  const handleUpdateAddress = async (addressId, addressData) => {
    try {
      await updateAddress(addressId, addressData, dispatch);
      await loadAddresses(); // Refresh list
      toast({
        title: "Success",
        description: "Address updated successfully!",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
      return { success: true };
    } catch (err) {
      toast({
        title: "Error",
        description: err.message,
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      return { success: false, error: err.message };
    }
  };

  // Delete address with confirmation
  const handleDeleteAddress = async (addressId) => {
    if (!window.confirm('Are you sure you want to delete this address?')) {
      return { success: false, cancelled: true };
    }

    try {
      await deleteAddress(addressId, dispatch);
      await loadAddresses(); // Refresh list
      toast({
        title: "Success",
        description: "Address deleted successfully!",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
      return { success: true };
    } catch (err) {
      toast({
        title: "Error",
        description: err.message,
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      return { success: false, error: err.message };
    }
  };

  // Set default address
  const handleSetDefault = async (addressId) => {
    try {
      await setDefaultAddress(addressId, dispatch);
      await loadAddresses(); // Refresh list
      toast({
        title: "Success",
        description: "Default address updated!",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
      return { success: true };
    } catch (err) {
      toast({
        title: "Error",
        description: err.message,
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      return { success: false, error: err.message };
    }
  };

  // Get default address
  const defaultAddress = getDefaultAddress(addresses);

  return {
    // Data
    addresses,
    defaultAddress,
    loading,
    error,
    
    // Actions
    loadAddresses,
    handleAddAddress,
    handleUpdateAddress,
    handleDeleteAddress,
    handleSetDefault,
    
    // Utils
    hasAddresses: addresses.length > 0,
    addressCount: addresses.length
  };
};

export default useAddress;