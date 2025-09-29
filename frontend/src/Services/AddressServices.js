
import { axios } from "../Utils/CustomUtils";

// Simple error handler
const handleError = (error, defaultMessage) => {
  const message = error.response?.data?.message ||
    error.response?.data?.error ||
    error.message ||
    defaultMessage;
  throw new Error(message);
};

/* ===== CORE ADDRESS OPERATIONS ===== */

// 1. Load all user addresses
export async function loadUserAddresses(dispatch) {
  try {
    const response = await axios({
      method: "GET",
      url: `/api/addresses`,
    });

    const addresses = response.data?.data?.addresses || [];

    if (dispatch) {
      dispatch({
        type: "SET_ADDRESSES",
        payload: addresses
      });
    }

    return addresses;
  } catch (error) {
    console.error("Failed to load addresses:", error);

    // Don't throw error for 401 (user might be logged out)
    if (error.response?.status === 401) {
      return [];
    }

    handleError(error, "Failed to load addresses");
  }
}

// 2. Add new address
export async function addAddress(addressData, dispatch) {
  try {
    const response = await axios({
      method: "POST",
      url: `/api/addresses`,
      data: addressData,
    });

    // Refresh the addresses list
    if (dispatch) {
      await loadUserAddresses(dispatch);
    }

    return response.data;
  } catch (error) {
    console.error("Failed to add address:", error);
    handleError(error, "Failed to add address");
  }
}

// 3. Update existing address
export async function updateAddress(addressId, addressData, dispatch) {
  try {
    const response = await axios({
      method: "PUT",
      url: `/api/addresses/${addressId}`,
      data: addressData,
    });

    // Refresh the addresses list
    if (dispatch) {
      await loadUserAddresses(dispatch);
    }

    return response.data;
  } catch (error) {
    console.error("Failed to update address:", error);
    handleError(error, "Failed to update address");
  }
}

// 4. Delete address
export async function deleteAddress(addressId, dispatch) {
  try {
    const response = await axios({
      method: "DELETE",
      url: `/api/addresses/${addressId}`,
    });

    // Refresh the addresses list
    if (dispatch) {
      await loadUserAddresses(dispatch);
    }

    return response.data;
  } catch (error) {
    console.error("Failed to delete address:", error);
    handleError(error, "Failed to delete address");
  }
}

// 5. Set default address
export async function setDefaultAddress(addressId, dispatch) {
  try {
    const response = await axios({
      method: "PATCH",
      url: `/api/addresses/${addressId}/default`,
    });

    // Refresh the addresses list
    if (dispatch) {
      await loadUserAddresses(dispatch);
    }

    return response.data;
  } catch (error) {
    console.error("Failed to set default address:", error);
    handleError(error, "Failed to set default address");
  }
}

/* ===== UTILITY FUNCTIONS ===== */

// Get the default address
export function getDefaultAddress(addresses) {
  if (!Array.isArray(addresses) || addresses.length === 0) return null;
  return addresses.find(address => address.isDefault) || addresses[0];
}

// Format address for display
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

// Simple validation
export function validateAddress(addressData) {
  const errors = [];
  const required = ['fullName', 'phone', 'address', 'city', 'state', 'pincode'];

  // Check required fields
  required.forEach(field => {
    if (!addressData[field]?.trim()) {
      errors.push(`${field.replace(/([A-Z])/g, ' $1').toLowerCase()} is required`);
    }
  });

  // Validate phone (10 digits)
  if (addressData.phone && !/^\d{10}$/.test(addressData.phone.replace(/\D/g, ''))) {
    errors.push('Phone must be 10 digits');
  }

  // Validate pincode (6 digits)
  if (addressData.pincode && !/^\d{6}$/.test(addressData.pincode)) {
    errors.push('Pincode must be 6 digits');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

// Search addresses
export function searchAddresses(addresses, searchTerm) {
  if (!searchTerm || !Array.isArray(addresses)) return addresses;

  const term = searchTerm.toLowerCase();
  return addresses.filter(address =>
    address.fullName.toLowerCase().includes(term) ||
    address.address.toLowerCase().includes(term) ||
    address.city.toLowerCase().includes(term) ||
    address.state.toLowerCase().includes(term)
  );
}

/* ===== BULK OPERATIONS (Optional) ===== */

// Delete multiple addresses
export async function deleteMultipleAddresses(addressIds, dispatch) {
  const results = [];
  const errors = [];

  for (const id of addressIds) {
    try {
      await deleteAddress(id, null); // Don't update state for each
      results.push(id);
    } catch (error) {
      errors.push({ id, error: error.message });
    }
  }

  // Update state once at the end
  if (dispatch) {
    await loadUserAddresses(dispatch);
  }

  return { success: results, failed: errors };
}

/* ===== EXPORT ALL FUNCTIONS ===== */
export default {
  // Core operations
  loadUserAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,

  // Utilities
  getDefaultAddress,
  formatAddress,
  validateAddress,
  searchAddresses,

  // Bulk operations
  deleteMultipleAddresses
};