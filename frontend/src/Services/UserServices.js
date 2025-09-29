import { toast, axios } from "../Utils/CustomUtils";

// Load user profile
export async function loadUserProfile(dispatch) {
  try {
    const response = await axios({
      method: "GET",
      url: `/api/users/profile`,
    });
    
    dispatch({ type: "USERPROFILE", payload: response.data.data.user });
    return response.data.data.user;
  } catch (error) {
    console.log("Failed to load user profile:", error);
    return null;
  }
}

// Update user profile
export async function updateUserProfile(profileData, dispatch) {
  try {
    const response = await axios({
      method: "PUT",
      url: `/api/users/profile`,
      data: profileData,
    });
    
    dispatch({ type: "USERPROFILE", payload: response.data.data.user });
    toast.success("Profile updated successfully!");
    return response.data.data.user;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.response?.data?.errors?.[0]?.msg || "Failed to update profile";
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
}

// =====================
// ADDRESS MANAGEMENT
// =====================

// Get user addresses
export async function getUserAddresses(dispatch) {
  try {
    const response = await axios({
      method: "GET",
      url: `/api/users/addresses`,
    });
    
    const addresses = response.data.data.addresses;
    
    // Update addresses in global state
    try {
      dispatch({ type: "USER_ADDRESSES", payload: addresses });
    } catch (dispatchError) {
      console.log("USER_ADDRESSES action not found, skipping dispatch");
    }
    
    return addresses;
  } catch (error) {
    console.log("Failed to load addresses:", error);
    toast.error("Failed to load addresses");
    return [];
  }
}

// Add new address
export async function addUserAddress(addressData, dispatch) {
  try {
    // Frontend validation
    const requiredFields = ['fullName', 'phone', 'address', 'city', 'state', 'pincode'];
    for (const field of requiredFields) {
      if (!addressData[field] || addressData[field].toString().trim() === '') {
        toast.error(`${field.charAt(0).toUpperCase() + field.slice(1)} is required`);
        return null;
      }
    }

    // Phone validation
    if (!/^[0-9]{10}$/.test(addressData.phone)) {
      toast.error("Phone number must be 10 digits");
      return null;
    }

    const response = await axios({
      method: "POST",
      url: `/api/users/addresses`,
      data: {
        ...addressData,
        addressType: addressData.addressType || 'home',
        isDefault: addressData.isDefault || false
      },
    });
    
    // Reload addresses after adding
    await getUserAddresses(dispatch);
    toast.success("Address added successfully!");
    return response.data.data.address;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.response?.data?.errors?.[0]?.msg || "Failed to add address";
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
}

// Update address
export async function updateUserAddress(addressId, updateData, dispatch) {
  try {
    // Phone validation if phone is being updated
    if (updateData.phone && !/^[0-9]{10}$/.test(updateData.phone)) {
      toast.error("Phone number must be 10 digits");
      return null;
    }

    const response = await axios({
      method: "PUT",
      url: `/api/users/addresses/${addressId}`,
      data: updateData,
    });
    
    // Reload addresses after updating
    await getUserAddresses(dispatch);
    toast.success("Address updated successfully!");
    return response.data.data.address;
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.response?.data?.errors?.[0]?.msg || "Failed to update address";
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
}

// Delete address
export async function deleteUserAddress(addressId, dispatch) {
  try {
    const response = await axios({
      method: "DELETE",
      url: `/api/users/addresses/${addressId}`,
    });
    
    // Reload addresses after deleting
    await getUserAddresses(dispatch);
    toast.success("Address deleted successfully!");
    return true;
  } catch (error) {
    const errorMessage = error.response?.data?.error || "Failed to delete address";
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
}

// Set default address
export async function setDefaultAddress(addressId, dispatch) {
  try {
    const response = await axios({
      method: "PATCH",
      url: `/api/users/addresses/${addressId}/default`,
    });
    
    // Reload addresses after setting default
    await getUserAddresses(dispatch);
    toast.success("Default address updated successfully!");
    return true;
  } catch (error) {
    const errorMessage = error.response?.data?.error || "Failed to set default address";
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
}

// =====================
// ADMIN FUNCTIONS
// =====================

// Get all users (Admin only)
export async function getAllUsers(filters = {}) {
  try {
    const { page = 1, limit = 10, search = '', status = '' } = filters;
    
    const queryParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });

    if (search) queryParams.append('search', search);
    if (status) queryParams.append('status', status);

    const response = await axios({
      method: "GET",
      url: `/api/users?${queryParams.toString()}`,
    });
    
    return {
      users: response.data.data.users,
      pagination: response.data.data.pagination
    };
  } catch (error) {
    console.log("Failed to load users:", error);
    if (error.response?.status === 403) {
      toast.error("Access denied. Admin privileges required.");
    } else {
      toast.error("Failed to load users");
    }
    return {
      users: [],
      pagination: {
        currentPage: 1,
        totalPages: 0,
        totalItems: 0,
        // itemsPerPage: limit,
      }
    };
  }
}

// Get user by ID (Admin only)
export async function getUserById(userId) {
  try {
    const response = await axios({
      method: "GET",
      url: `/api/users/${userId}`,
    });
    
    return response.data.data.user;
  } catch (error) {
    console.log("Failed to load user:", error);
    if (error.response?.status === 403) {
      toast.error("Access denied. Admin privileges required.");
    } else if (error.response?.status === 404) {
      toast.error("User not found");
    } else {
      toast.error("Failed to load user details");
    }
    return null;
  }
}

// Update user status (Admin only)
export async function updateUserStatus(userId, isActive) {
  try {
    const response = await axios({
      method: "PATCH",
      url: `/api/users/${userId}/status`,
      data: { isActive },
    });
    
    toast.success(`User ${isActive ? 'activated' : 'deactivated'} successfully`);
    return response.data.data.user;
  } catch (error) {
    console.log("Failed to update user status:", error);
    const errorMessage = error.response?.data?.error || 
                         error.response?.data?.errors?.[0]?.msg || 
                         "Failed to update user status";
    
    if (error.response?.status === 403) {
      toast.error("Access denied. Admin privileges required.");
    } else {
      toast.error(errorMessage);
    }
    throw new Error(errorMessage);
  }
}

// =====================
// UTILITY FUNCTIONS
// =====================

// Refresh all user data at once
export async function refreshUserData(dispatch) {
  try {
    const [userProfile, addresses] = await Promise.all([
      loadUserProfile(dispatch),
      getUserAddresses(dispatch)
    ]);
    
    return {
      profile: userProfile,
      addresses: addresses
    };
  } catch (error) {
    console.log("Failed to refresh user data:", error);
    return {
      profile: null,
      addresses: []
    };
  }
}

// Find default address (utility function)
export function getDefaultAddress(addresses) {
  if (!addresses || !Array.isArray(addresses)) return null;
  return addresses.find(address => address.isDefault) || addresses[0] || null;
}

// Find addresses by type (utility function)
export function getAddressesByType(addresses, type) {
  if (!addresses || !Array.isArray(addresses)) return [];
  return addresses.filter(address => address.addressType === type);
}

// Validate address data (utility function)
export function validateAddressData(addressData) {
  const errors = [];
  
  const requiredFields = [
    { field: 'fullName', label: 'Full Name' },
    { field: 'phone', label: 'Phone' },
    { field: 'address', label: 'Address' },
    { field: 'city', label: 'City' },
    { field: 'state', label: 'State' },
    { field: 'pincode', label: 'Pincode' }
  ];
  
  // Check required fields
  requiredFields.forEach(({ field, label }) => {
    if (!addressData[field] || addressData[field].toString().trim() === '') {
      errors.push(`${label} is required`);
    }
  });
  
  // Phone validation
  if (addressData.phone && !/^[0-9]{10}$/.test(addressData.phone)) {
    errors.push('Phone number must be 10 digits');
  }
  
  // Address type validation
  if (addressData.addressType && !['home', 'work', 'other'].includes(addressData.addressType)) {
    errors.push('Address type must be home, work, or other');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

// Check if user has addresses (utility function)
export function hasAddresses(addresses) {
  return addresses && Array.isArray(addresses) && addresses.length > 0;
}

// Format address for display (utility function)
export function formatAddress(address) {
  if (!address) return '';
  
  const parts = [
    address.address,
    address.city,
    address.state,
    address.pincode
  ].filter(Boolean);
  
  return parts.join(', ');
}

// Get full address with name and phone (utility function)
export function getFullAddressString(address) {
  if (!address) return '';
  
  return `${address.fullName}
${address.address}
${address.city}, ${address.state} - ${address.pincode}
Phone: ${address.phone}`;
}

// Search addresses (utility function)
export function searchAddresses(addresses, searchTerm) {
  if (!addresses || !Array.isArray(addresses) || !searchTerm) return addresses;
  
  const lowercaseSearch = searchTerm.toLowerCase();
  return addresses.filter(address => 
    address.fullName.toLowerCase().includes(lowercaseSearch) ||
    address.address.toLowerCase().includes(lowercaseSearch) ||
    address.city.toLowerCase().includes(lowercaseSearch) ||
    address.state.toLowerCase().includes(lowercaseSearch) ||
    address.phone.includes(searchTerm) ||
    address.pincode.includes(searchTerm)
  );
}