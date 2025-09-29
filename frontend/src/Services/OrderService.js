import { React, toast, axios } from "../Utils/CustomUtils";
import { createNotification } from './NotificationSevices';

export const getUserOrders = async (page = 1, limit = 10) => {
  try {
    const response = await axios({
      method: "GET",
      url: `/api/orders?page=${page}&limit=${limit}`,
    });

    return response.data;
  } catch (error) {
    toast.error("Failed to load orders");
    console.log(error);
    return { success: false, data: { orders: [], pagination: {} } };
  }
};

// Get single order by ID
export const getOrderById = async (orderId) => {
  try {
    const response = await axios({
      method: "GET",
      url: `/api/orders/${orderId}`,
    });

    return response.data;
  } catch (error) {
    if (error.response?.status === 404) {
      toast.error("Order not found");
    } else if (error.response?.status === 403) {
      toast.error("Not authorized to view this order");
    } else {
      toast.error("Failed to load order");
    }
    console.log(error);
    throw error;
  }
};

// Get order by order number
export const getOrderByNumber = async (orderNumber) => {
  try {
    const response = await axios({
      method: "GET",
      url: `/api/orders/number/${orderNumber}`,
    });

    return response.data;
  } catch (error) {
    if (error.response?.status === 404) {
      toast.error("Order not found");
    } else if (error.response?.status === 403) {
      toast.error("Not authorized to view this order");
    } else {
      toast.error("Failed to load order");
    }
    console.log(error);
    throw error;
  }
};

// Create new order
export const createOrder = async (orderData, dispatch) => {
  try {
    const response = await axios({
      method: "POST",
      url: "/api/orders",
      data: orderData,
    });

    toast.success("Order created successfully");
    
    // Update state if dispatch is provided
    if (dispatch) {
      dispatch({ type: "ORDER_CREATED", payload: response.data.data.order });
      // Clear cart after successful order
      dispatch({ type: "CLEAR_CART" });
    }
    
    return response.data;
  } catch (error) {
    if (error.response?.status === 400) {
      const errorMessage = error.response?.data?.error;
      if (errorMessage?.includes('Cart is empty')) {
        toast.error("Your cart is empty. Add items before placing order.");
      } else if (errorMessage?.includes('out of stock')) {
        toast.error(errorMessage);
      } else if (errorMessage?.includes('Insufficient stock')) {
        toast.error(errorMessage);
      } else if (error.response?.data?.errors) {
        const errors = error.response.data.errors;
        toast.error(errors[0]?.msg || "Invalid order data");
      } else {
        toast.error("Unable to create order. Please check your details.");
      }
    } else if (error.response?.status === 401) {
      toast.error("Please login first");
    } else {
      toast.error("Failed to create order");
    }
    console.log(error);
    throw error;
  }
};

// Update order status (Admin only)
// export const updateOrderStatus = async (orderId, statusData) => {
//   try {
//     const response = await axios({
//       method: "PUT",
//       url: `/api/orders/${orderId}/status`,
//       data: statusData,
//     });

//     toast.success("Order status updated successfully");
//     return response.data;
//   } catch (error) {
//     if (error.response?.status === 403) {
//       toast.error("Not authorized to update order status");
//     } else if (error.response?.status === 404) {
//       toast.error("Order not found");
//     } else if (error.response?.status === 400) {
//       const errors = error.response?.data?.errors;
//       if (errors && errors.length > 0) {
//         toast.error(errors[0].msg);
//       } else {
//         toast.error("Invalid status data");
//       }
//     } else {
//       toast.error("Failed to update order status");
//     }
//     console.log(error);
//     throw error;
//   }
// };



export const updateOrderStatus = async (orderId, statusData) => {
  try {
    const response = await axios({
      method: "PUT",
      url: `/api/orders/${orderId}/status`,
      data: statusData,
    });

    // Create notification for the customer
    if (response.data.success && response.data.data.order) {
      const order = response.data.data.order;
      await createOrderStatusNotification(order, statusData.orderStatus);
    }

    toast.success("Order status updated successfully");
    return response.data;
  } catch (error) {
    // existing error handling remains the same
    if (error.response?.status === 403) {
      toast.error("Not authorized to update order status");
    } else if (error.response?.status === 404) {
      toast.error("Order not found");
    } else if (error.response?.status === 400) {
      const errors = error.response?.data?.errors;
      if (errors && errors.length > 0) {
        toast.error(errors[0].msg);
      } else {
        toast.error("Invalid status data");
      }
    } else {
      toast.error("Failed to update order status");
    }
    console.log(error);
    throw error;
  }
};

// Cancel order
export const cancelOrder = async (orderId, dispatch) => {
  try {
    const response = await axios({
      method: "PUT",
      url: `/api/orders/${orderId}/cancel`,
    });

    toast.success("Order cancelled successfully");
    
    // Update state if dispatch is provided
    if (dispatch) {
      dispatch({ 
        type: "ORDER_CANCELLED", 
        payload: { 
          orderId, 
          order: response.data.data.order 
        } 
      });
    }
    
    return response.data;
  } catch (error) {
    if (error.response?.status === 403) {
      toast.error("Not authorized to cancel this order");
    } else if (error.response?.status === 404) {
      toast.error("Order not found");
    } else if (error.response?.status === 400) {
      const errorMessage = error.response?.data?.error;
      if (errorMessage?.includes('cannot be cancelled')) {
        toast.error("This order cannot be cancelled");
      } else {
        toast.error("Unable to cancel order");
      }
    } else {
      toast.error("Failed to cancel order");
    }
    console.log(error);
    throw error;
  }
};

// Get order statistics (Admin only)
export const getOrderStatistics = async () => {
  try {
    const response = await axios({
      method: "GET",
      url: "/api/orders/stats",
    });

    return response.data;
  } catch (error) {
    if (error.response?.status === 403) {
      toast.error("Not authorized to view order statistics");
    } else {
      toast.error("Failed to load order statistics");
    }
    console.log(error);
    return { success: false, data: {} };
  }
};

// ===================== UTILITY FUNCTIONS =====================

// Load user orders with state management
export const loadUserOrders = async (dispatch, page = 1, limit = 10) => {
  try {
    dispatch({ type: "ORDERS_LOADING", payload: true });
    const result = await getUserOrders(page, limit);
    
    if (result.success) {
      dispatch({ 
        type: "ORDERS_LOADED", 
        payload: {
          orders: result.data.orders,
          pagination: result.data.pagination
        }
      });
    }
    
    dispatch({ type: "ORDERS_LOADING", payload: false });
    return result;
  } catch (error) {
    dispatch({ type: "ORDERS_LOADING", payload: false });
    dispatch({ type: "ORDERS_ERROR", payload: "Failed to load orders" });
    return { success: false, data: { orders: [], pagination: {} } };
  }
};

// Load single order with state management
export const loadSingleOrder = async (orderId, dispatch) => {
  try {
    dispatch({ type: "SINGLE_ORDER_LOADING", payload: true });
    const result = await getOrderById(orderId);
    
    if (result.success) {
      dispatch({ type: "SINGLE_ORDER_LOADED", payload: result.data.order });
    }
    
    dispatch({ type: "SINGLE_ORDER_LOADING", payload: false });
    return result;
  } catch (error) {
    dispatch({ type: "SINGLE_ORDER_LOADING", payload: false });
    dispatch({ type: "SINGLE_ORDER_ERROR", payload: "Failed to load order" });
    throw error;
  }
};

// Process order creation with validation
export const processOrder = async (orderData, dispatch) => {
  try {
    // Validate required fields
    if (!orderData.shippingAddress) {
      toast.error("Shipping address is required");
      return false;
    }
    
    if (!orderData.paymentMethod) {
      toast.error("Payment method is required");
      return false;
    }

    // Validate payment method
    const validPaymentMethods = ['razorpay', 'cod', 'card', 'paypal', 'stripe'];
    if (!validPaymentMethods.includes(orderData.paymentMethod)) {
      toast.error("Please select a valid payment method");
      return false;
    }

    dispatch({ type: "ORDER_PROCESSING", payload: true });
    const result = await createOrder(orderData, dispatch);
    dispatch({ type: "ORDER_PROCESSING", payload: false });
    
    return result;
  } catch (error) {
    dispatch({ type: "ORDER_PROCESSING", payload: false });
    throw error;
  }
};

// Track order status changes
export const trackOrderStatus = async (orderId) => {
  try {
    const result = await getOrderById(orderId);
    if (result.success) {
      const order = result.data.order;
      return {
        orderNumber: order.orderNumber,
        status: order.orderStatus,
        paymentStatus: order.paymentStatus,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
        totalAmount: order.totalAmount
      };
    }
    return null;
  } catch (error) {
    console.log("Failed to track order status:", error);
    return null;
  }
};

// Get order summary for checkout
export const getOrderSummary = (cartItems) => {
  if (!cartItems || cartItems.length === 0) {
    return {
      subtotal: 0,
      tax: 0,
      shippingCost: 0,
      totalAmount: 0,
      itemCount: 0
    };
  }

  const subtotal = cartItems.reduce((total, item) => total + parseFloat(item.totalPrice || 0), 0);
  const tax = subtotal * 0.18; // 18% GST
  const shippingCost = subtotal > 1000 ? 0 : 100; // Free shipping above ₹1000
  const totalAmount = subtotal + tax + shippingCost;
  const itemCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  return {
    subtotal: subtotal.toFixed(2),
    tax: tax.toFixed(2),
    shippingCost: shippingCost.toFixed(2),
    totalAmount: totalAmount.toFixed(2),
    itemCount
  };
};

// Filter orders by status
export const filterOrdersByStatus = (orders, status) => {
  if (!orders || !Array.isArray(orders)) return [];
  if (!status || status === 'all') return orders;
  
  return orders.filter(order => order.orderStatus === status);
};

// Search orders by order number or product name
export const searchOrders = (orders, searchTerm) => {
  if (!orders || !Array.isArray(orders) || !searchTerm) return orders;
  
  const term = searchTerm.toLowerCase();
  return orders.filter(order => {
    // Search by order number
    if (order.orderNumber?.toLowerCase().includes(term)) return true;
    
    // Search by product names in order items
    if (order.orderItems?.some(item => 
      item.title?.toLowerCase().includes(term) ||
      item.product?.title?.toLowerCase().includes(term)
    )) return true;
    
    return false;
  });
};

// Calculate order metrics for dashboard
export const calculateOrderMetrics = (orders) => {
  if (!orders || !Array.isArray(orders)) {
    return {
      totalOrders: 0,
      totalSpent: 0,
      averageOrderValue: 0,
      statusCounts: {}
    };
  }

  const totalOrders = orders.length;
  const totalSpent = orders.reduce((sum, order) => sum + parseFloat(order.totalAmount || 0), 0);
  const averageOrderValue = totalOrders > 0 ? totalSpent / totalOrders : 0;
  
  const statusCounts = orders.reduce((acc, order) => {
    const status = order.orderStatus || 'unknown';
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {});

  return {
    totalOrders,
    totalSpent: totalSpent.toFixed(2),
    averageOrderValue: averageOrderValue.toFixed(2),
    statusCounts
  };
};

// Handle order status update with optimistic update
export const handleOrderStatusUpdate = async (orderId, statusData, dispatch) => {
  try {
    // Optimistic update
    dispatch({ 
      type: "ORDER_STATUS_OPTIMISTIC_UPDATE", 
      payload: { orderId, statusData } 
    });
    
    const result = await updateOrderStatus(orderId, statusData);
    
    if (result.success) {
      dispatch({
        type: "ORDER_STATUS_CONFIRMED",
        payload: {
          orderId,
          order: result.data.order
        }
      });
    } else {
      // Revert optimistic update
      dispatch({ type: "ORDER_STATUS_UPDATE_FAILED", payload: { orderId } });
    }
    
    return result;
  } catch (error) {
    // Revert optimistic update
    dispatch({ type: "ORDER_STATUS_UPDATE_FAILED", payload: { orderId } });
    throw error;
  }
};

// Batch operations for multiple orders
export const loadMultipleOrders = async (orderIds) => {
  try {
    const promises = orderIds.map(id => getOrderById(id).catch(error => ({ error, orderId: id })));
    const results = await Promise.all(promises);
    
    const successfulOrders = results.filter(result => !result.error && result.success);
    const failedOrders = results.filter(result => result.error);
    
    return {
      successful: successfulOrders.map(result => result.data.order),
      failed: failedOrders.map(result => ({ orderId: result.orderId, error: result.error }))
    };
  } catch (error) {
    console.log("Failed to load multiple orders:", error);
    return { successful: [], failed: [] };
  }
};

// Export order data for user
export const exportOrderHistory = (orders, format = 'json') => {
  if (!orders || !Array.isArray(orders)) return null;
  
  const exportData = orders.map(order => ({
    orderNumber: order.orderNumber,
    date: new Date(order.createdAt).toLocaleDateString(),
    status: order.orderStatus,
    paymentStatus: order.paymentStatus,
    totalAmount: order.totalAmount,
    items: order.orderItems?.map(item => ({
      product: item.title,
      quantity: item.quantity,
      size: item.size,
      color: item.color,
      price: item.price,
      total: item.total
    })) || []
  }));
  
  if (format === 'csv') {
    // Convert to CSV format (basic implementation)
    const headers = ['Order Number', 'Date', 'Status', 'Payment Status', 'Total Amount'];
    const csvContent = [
      headers.join(','),
      ...exportData.map(order => [
        order.orderNumber,
        order.date,
        order.status,
        order.paymentStatus,
        order.totalAmount
      ].join(','))
    ].join('\n');
    
    return csvContent;
  }
  
  return JSON.stringify(exportData, null, 2);
};



// Helper function to create order status notifications
const createOrderStatusNotification = async (order, newStatus) => {
  try {
    // Define notification messages for each status
    const statusMessages = {
      pending: {
        title: "Order Received",
        message: `Your order #${order.orderNumber || order.id.slice(-8)} has been received and is being processed.`
      },
      confirmed: {
        title: "Order Confirmed",
        message: `Great news! Your order #${order.orderNumber || order.id.slice(-8)} has been confirmed and will be prepared for shipment.`
      },
      processing: {
        title: "Order Being Processed",
        message: `Your order #${order.orderNumber || order.id.slice(-8)} is currently being prepared and will be shipped soon.`
      },
      shipped: {
        title: "Order Shipped",
        message: `Exciting! Your order #${order.orderNumber || order.id.slice(-8)} has been shipped and is on its way to you.`
      },
      delivered: {
        title: "Order Delivered",
        message: `Your order #${order.orderNumber || order.id.slice(-8)} has been delivered successfully. We hope you love your purchase!`
      },
      cancelled: {
        title: "Order Cancelled",
        message: `Your order #${order.orderNumber || order.id.slice(-8)} has been cancelled. If you have any questions, please contact our support team.`
      }
    };

    const notificationData = statusMessages[newStatus];
    
    if (notificationData && order.userId) {
      const notification = {
        userId: order.userId,
        type: 'order',
        title: notificationData.title,
        message: notificationData.message,
        priority: newStatus === 'cancelled' ? 'high' : 'medium',
        metadata: {
          orderId: order.id,
          orderNumber: order.orderNumber || order.id.slice(-8),
          orderStatus: newStatus,
          totalAmount: order.totalAmount
        }
      };

      await createNotification(notification);
    }
  } catch (error) {
    // Log error but don't fail the order update
    console.error('Failed to create order status notification:', error);
  }
};