import { toast, axios } from "../Utils/CustomUtils";

// Load user cart data
export async function loadUserCart(dispatch) {
  try {
    const response = await axios({
      method: "GET",
      url: `/api/cart`,
    });
    
    dispatch({ type: "CART", payload: response.data.data.items });
    return response.data.data.items;
  } catch (error) {
    console.log("Failed to load cart:", error);
    return [];
  }
}

// Update item quantity using increment/decrement actions
export async function updateQty(actionType, id, dispatch) {
  try {
    // Validate action type
    if (!['increment', 'decrement'].includes(actionType)) {
      throw new Error('Invalid action type. Use "increment" or "decrement"');
    }

    const response = await axios({
      method: "PUT",
      url: `/api/cart/${id}`,
      data: {
        action: actionType,
      },
    });
    
    // Reload cart after update
    await loadUserCart(dispatch);
    toast.success("Item quantity updated.");
    return response.data.data.item;
  } catch (error) {
    toast.error(error.response?.data?.error || "Failed to update quantity");
    console.log(error);
    throw error;
  }
}

// Update item quantity with specific quantity value
export async function updateCartItemQuantity(id, quantity, dispatch) {
  try {
    // Frontend validation
    if (!quantity || quantity < 1) {
      toast.error("Quantity must be at least 1");
      return;
    }

    const response = await axios({
      method: "PUT",
      url: `/api/cart/${id}`,
      data: {
        quantity: parseInt(quantity),
      },
    });
    
    // Reload cart after update
    await loadUserCart(dispatch);
    toast.success("Item quantity updated.");
    return response.data.data.item;
  } catch (error) {
    toast.error(error.response?.data?.error || "Failed to update quantity");
    console.log(error);
    throw error;
  }
}

// Remove item from cart
export async function removeFromCart(id, dispatch) {
  try {
    const response = await axios({
      method: "DELETE",
      url: `/api/cart/${id}`,
    });
    
    await loadUserCart(dispatch);
    toast.success("Removed from cart.");
    return true;
  } catch (error) {
    toast.error("Failed to remove from cart");
    console.log(error);
    throw error;
  }
}

// Clear entire cart
export async function clearCart(dispatch) {
  try {
    const response = await axios({
      method: "DELETE",
      url: `/api/cart`,
    });
    
    // Update cart state to empty array
    dispatch({ type: "CART", payload: [] });
    
    toast.success("Cart cleared successfully.");
    return true;
  } catch (error) {
    toast.error("Failed to clear cart");
    console.log(error);
    throw error;
  }
}

// Add item to cart
export const addToCart = async (productdata, dispatch) => {
  try {
    const response = await axios({
      method: "POST",
      url: `/api/cart`,
      data: { 
        productId: productdata.id,
        quantity: 1,
        size: productdata.sizes?.[0]?.size || 'M',
        color: productdata.colors?.[0]?.name || 'Default'
      },
    });

    await loadUserCart(dispatch);
    toast.success("Added to cart.");
    return response.data.data.item;
  } catch (error) {
    if (error.response?.status === 401) {
      toast.error("Please login first");
    } else {
      toast.error(error.response?.data?.error || "Failed to add to cart");
    }
    console.log(error);
    throw error;
  }
};

// Add item to cart with custom options
export const addToCartWithOptions = async (productId, options = {}, dispatch) => {
  try {
    const { quantity = 1, size, color } = options;

    const response = await axios({
      method: "POST",
      url: `/api/cart`,
      data: { 
        productId: parseInt(productId),
        quantity: parseInt(quantity),
        size: size || 'M',
        color: color || 'Default'
      },
    });

    await loadUserCart(dispatch);
    toast.success("Added to cart.");
    return response.data.data.item;
  } catch (error) {
    if (error.response?.status === 401) {
      toast.error("Please login first");
    } else {
      toast.error(error.response?.data?.error || "Failed to add to cart");
    }
    console.log(error);
    throw error;
  }
};

// Get cart item count
export async function getCartCount(dispatch) {
  try {
    const response = await axios({
      method: "GET",
      url: `/api/cart/count`,
    });
    
    const count = response.data.data.count;
    
    // Update cart count in global state if you have this action type
    try {
      dispatch({ type: "CART_COUNT", payload: count });
    } catch (dispatchError) {
      // If CART_COUNT action doesn't exist, just continue
      console.log("CART_COUNT action not found, skipping dispatch");
    }
    
    return count;
  } catch (error) {
    console.log("Failed to get cart count:", error);
    return 0;
  }
}

// Get cart summary (total items and total price)
export async function getCartSummary(dispatch) {
  try {
    const response = await axios({
      method: "GET",
      url: `/api/cart/summary`,
    });
    
    const summary = {
      totalItems: response.data.data.totalItems,
      totalPrice: response.data.data.totalPrice
    };
    
    // Update cart summary in global state if you have this action type
    try {
      dispatch({ type: "CART_SUMMARY", payload: summary });
    } catch (dispatchError) {
      // If CART_SUMMARY action doesn't exist, just continue
      console.log("CART_SUMMARY action not found, skipping dispatch");
    }
    
    return summary;
  } catch (error) {
    console.log("Failed to get cart summary:", error);
    return {
      totalItems: 0,
      totalPrice: "0.00"
    };
  }
}

// Utility function to refresh all cart data at once
export async function refreshCartData(dispatch) {
  try {
    const [cartItems, cartCount, cartSummary] = await Promise.all([
      loadUserCart(dispatch),
      getCartCount(dispatch),
      getCartSummary(dispatch)
    ]);
    
    return {
      items: cartItems,
      count: cartCount,
      summary: cartSummary
    };
  } catch (error) {
    console.log("Failed to refresh cart data:", error);
    return {
      items: [],
      count: 0,
      summary: { totalItems: 0, totalPrice: "0.00" }
    };
  }
}

// Bulk operations helper
export async function updateMultipleCartItems(updates, dispatch) {
  try {
    const promises = updates.map(update => {
      if (update.action && ['increment', 'decrement'].includes(update.action)) {
        return updateQty(update.action, update.id, dispatch);
      } else if (update.quantity) {
        return updateCartItemQuantity(update.id, update.quantity, dispatch);
      }
    });
    
    await Promise.all(promises);
    toast.success("Cart updated successfully.");
    return true;
  } catch (error) {
    toast.error("Failed to update cart items");
    console.log(error);
    throw error;
  }
}

// Check if product is in cart (utility function)
export function isProductInCart(cartItems, productId, size = null) {
  if (!cartItems || !Array.isArray(cartItems)) return false;
  
  return cartItems.some(item => {
    const matchesProduct = item.productId === productId;
    const matchesSize = size ? item.size === size : true;
    return matchesProduct && matchesSize;
  });
}

// Get cart item by product ID and size (utility function)
export function getCartItem(cartItems, productId, size = null) {
  if (!cartItems || !Array.isArray(cartItems)) return null;
  
  return cartItems.find(item => {
    const matchesProduct = item.productId === productId;
    const matchesSize = size ? item.size === size : true;
    return matchesProduct && matchesSize;
  });
}