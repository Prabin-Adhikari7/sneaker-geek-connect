import { React, toast, axios } from "../Utils/CustomUtils";

// Load user's complete wishlist
export async function loadUserWishlist(dispatch) {
  try {
    const response = await axios({
      method: "GET",
      url: `/api/wishlist`,
    });
    
    dispatch({ type: "WISH", payload: response.data.data.items });
    return response.data.data.items;
  } catch (error) {
    console.log("Failed to load wishlist:", error);
    toast.error("Failed to load wishlist");
    return [];
  }
}

// Add item to wishlist
export const addToWishlist = async (productdata, dispatch) => {
  try {
    const response = await axios({
      method: "POST",
      url: `/api/wishlist`,
      data: { productId: productdata.id },
    });
    
    await loadUserWishlist(dispatch);
    toast.success("Item is added to wishlist.");
    return response.data;
  } catch (error) {
    if (error.response?.status === 401) {
      toast.error("Please login first");
    } else if (error.response?.status === 400 && error.response?.data?.error?.includes('already exists')) {
      toast.info("Item is already in your wishlist");
    } else {
      toast.error(error.response?.data?.error || "Failed to add to wishlist");
    }
    console.log(error);
    throw error;
  }
};

// Remove item from wishlist by wishlist item ID
export const deleteWishList = async (id, dispatch) => {
  try {
    const response = await axios({
      method: "DELETE",
      url: `/api/wishlist/product/${id}`,
    });
    
    await loadUserWishlist(dispatch);
    toast.success("Item is removed from wishlist.");
    return response.data;
  } catch (error) {
    if (error.response?.status === 404) {
      toast.error("Wishlist item not found");
    } else if (error.response?.status === 403) {
      toast.error("Not authorized to remove this item");
    } else {
      toast.error("Failed to remove from wishlist");
    }
    console.log(error);
    throw error;
  }
};

// Remove item from wishlist by product ID
export const removeFromWishlistByProduct = async (productId, dispatch) => {
  try {
    const response = await axios({
      method: "DELETE",
      url: `/api/wishlist/product/${productId}`,
    });
    
    await loadUserWishlist(dispatch);
    toast.success("Item is removed from wishlist.");
    return response.data;
  } catch (error) {
    if (error.response?.status === 404) {
      toast.error("Product not found in wishlist");
    } else {
      toast.error("Failed to remove from wishlist");
    }
    console.log(error);
    throw error;
  }
};

// Check if a product is in the wishlist
export const checkWishlistStatus = async (productId) => {
  try {
    const response = await axios({
      method: "GET",
      url: `/api/wishlist/check/${productId}`,
    });
    
    return response.data.data; // Returns { isInWishlist: boolean, wishlistId: number|null }
  } catch (error) {
    console.log("Failed to check wishlist status:", error);
    return { isInWishlist: false, wishlistId: null };
  }
};

// Get wishlist items count
export const getWishlistCount = async () => {
  try {
    const response = await axios({
      method: "GET",
      url: `/api/wishlist/count`,
    });
    
    return response.data.data.count;
  } catch (error) {
    console.log("Failed to get wishlist count:", error);
    return 0;
  }
};

// Clear entire wishlist
export const clearWishlist = async (dispatch) => {
  try {
    const response = await axios({
      method: "DELETE",
      url: `/api/wishlist/clear`,
    });
    
    await loadUserWishlist(dispatch);
    toast.success(`${response.data.data.deletedCount} items removed from wishlist`);
    return response.data;
  } catch (error) {
    toast.error("Failed to clear wishlist");
    console.log(error);
    throw error;
  }
};

// Toggle product in wishlist (add if not exists, remove if exists)
export const toggleWishlist = async (productId, dispatch) => {
  try {
    const response = await axios({
      method: "POST",
      url: `/api/wishlist/toggle`,
      data: { productId },
    });
    
    await loadUserWishlist(dispatch);
    
    const { action } = response.data.data;
    if (action === 'added') {
      toast.success("Item added to wishlist");
    } else {
      toast.success("Item removed from wishlist");
    }
    
    return response.data.data; // Returns { action: 'added'|'removed', isInWishlist: boolean, wishlistId?: number }
  } catch (error) {
    if (error.response?.status === 401) {
      toast.error("Please login first");
    } else if (error.response?.status === 404) {
      toast.error("Product not found");
    } else {
      toast.error("Failed to update wishlist");
    }
    console.log(error);
    throw error;
  }
};

// Utility function to update wishlist count in state (if you're tracking count separately)
export const updateWishlistCount = async (dispatch) => {
  try {
    const count = await getWishlistCount();
    dispatch({ type: "UPDATE_WISHLIST_COUNT", payload: count });
    return count;
  } catch (error) {
    console.log("Failed to update wishlist count:", error);
    return 0;
  }
};

// Batch operations helper - check multiple products at once
export const checkMultipleWishlistStatus = async (productIds) => {
  try {
    const promises = productIds.map(id => checkWishlistStatus(id));
    const results = await Promise.all(promises);
    
    // Return as object with productId as key
    return productIds.reduce((acc, productId, index) => {
      acc[productId] = results[index];
      return acc;
    }, {});
  } catch (error) {
    console.log("Failed to check multiple wishlist statuses:", error);
    return {};
  }
};