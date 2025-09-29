

// import { toast, axios } from "../Utils/CustomUtils";

// // Helper function to extract error message from API response
// const extractErrorMessage = (error, defaultMessage) => {
//   return (
//     error.response?.data?.error ||
//     error.response?.data?.errors?.[0]?.msg ||
//     error.response?.data?.message ||
//     defaultMessage
//   );
// };

// /* ------------------------ Payment Order Management ------------------------ */

// export const createPaymentOrderHandler = async (orderData) => {
//   try {
//     const { amount, currency = 'INR', receipt, orderId } = orderData;
    
//     const response = await axios.post(`/api/payments/create-order`, {
//       amount,
//       currency,
//       receipt,
//       orderId
//     });
    
//     return response.data;
//   } catch (error) {
//     console.error("Create payment order error:", error);
//     const errorMessage = extractErrorMessage(error, "Failed to create payment order");
//     toast.error(errorMessage);
//     throw new Error(errorMessage);
//   }
// };

// /* ------------------------ Payment Verification ------------------------ */

// export const verifyPaymentHandler = async (paymentData) => {
//   try {
//     const {
//       razorpay_order_id,
//       razorpay_payment_id,
//       razorpay_signature,
//       orderId
//     } = paymentData;

//     const response = await axios.post(`/api/payments/verify`, {
//       razorpay_order_id,
//       razorpay_payment_id,
//       razorpay_signature,
//       orderId
//     });
    
//     toast.success("Payment verified successfully!");
//     return response.data;
//   } catch (error) {
//     console.error("Payment verification error:", error);
//     const errorMessage = extractErrorMessage(error, "Payment verification failed");
//     toast.error(errorMessage);
//     throw new Error(errorMessage);
//   }
// };

// /* ------------------------ Payment Failure Handling ------------------------ */

// export const recordPaymentFailureHandler = async (failureData) => {
//   try {
//     const { orderId, razorpay_order_id, error_code, error_description } = failureData;

//     const response = await axios.post(`/api/payments/failure`, {
//       orderId,
//       razorpay_order_id,
//       error_code,
//       error_description
//     });
    
//     toast.error("Payment failed. Please try again.");
//     return response.data;
//   } catch (error) {
//     console.error("Record payment failure error:", error);
//     const errorMessage = extractErrorMessage(error, "Failed to record payment failure");
//     toast.error(errorMessage);
//     throw new Error(errorMessage);
//   }
// };

// /* ------------------------ Payment Details & Status ------------------------ */

// export const getPaymentDetailsHandler = async (paymentId) => {
//   try {
//     const response = await axios.get(`/api/payments/${paymentId}`);
    
//     return response.data;
//   } catch (error) {
//     console.error("Get payment details error:", error);
//     const errorMessage = extractErrorMessage(error, "Failed to fetch payment details");
//     toast.error(errorMessage);
//     throw new Error(errorMessage);
//   }
// };

// export const getOrderPaymentStatusHandler = async (orderId) => {
//   try {
//     const response = await axios.get(`/api/payments/order/${orderId}/status`);
    
//     return response.data;
//   } catch (error) {
//     console.error("Get order payment status error:", error);
//     const errorMessage = extractErrorMessage(error, "Failed to fetch order payment status");
//     throw new Error(errorMessage);
//   }
// };

// /* ------------------------ Razorpay Configuration ------------------------ */

// export const getStripeKeyHandler = async () => {
//   try {
//     const response = await axios.get(`/api/payments/key`);
//     return response.data;
//   } catch (error) {
//     console.error("Get Stripe key error:", error);
//     const errorMessage = extractErrorMessage(error, "Failed to fetch payment configuration");
//     toast.error(errorMessage);
//     throw new Error(errorMessage);
//   }
// };

// /* ------------------------ Payment Refunds ------------------------ */

// export const refundPaymentHandler = async (paymentId, refundData = {}) => {
//   try {
//     const { amount, notes } = refundData;

//     const response = await axios.post(`/api/payments/${paymentId}/refund`, {
//       amount,
//       notes
//     });
    
//     toast.success("Refund initiated successfully!");
//     return response.data;
//   } catch (error) {
//     console.error("Refund payment error:", error);
//     const errorMessage = extractErrorMessage(error, "Failed to process refund");
//     toast.error(errorMessage);
//     throw new Error(errorMessage);
//   }
// };

// /* ------------------------ Payment Processing Utilities ------------------------ */

// // Load Razorpay script dynamically
// export const loadStripe = async () => {
//   try {
//     const { loadStripe } = await import('@stripe/stripe-js');
//     const keyResponse = await getStripeKeyHandler();
//     return await loadStripe(keyResponse.data.publishableKey);
//   } catch (error) {
//     console.error('Failed to load Stripe:', error);
//     throw new Error('Failed to initialize payment system');
//   }
// };

// // Initialize Razorpay payment
// export const initiateStripePayment = async (orderData, userDetails) => {
//   try {
//     // Create payment intent
//     const orderResponse = await createPaymentOrderHandler(orderData);
//     const { clientSecret } = orderResponse.data;

//     // Load Stripe
//     const stripe = await loadStripe();
//     if (!stripe) throw new Error('Failed to load Stripe');

//     // Confirm payment
//     const { error, paymentIntent } = await stripe.confirmPayment({
//       clientSecret,
//       confirmParams: {
//         return_url: window.location.origin + '/payment-success', // Create this page
//       },
//       redirect: 'if_required'
//     });

//     if (error) {
//       throw new Error(error.message);
//     }

//     if (paymentIntent.status === 'succeeded') {
//       // Verify payment
//       const verificationData = {
//         paymentIntentId: paymentIntent.id,
//         orderId: orderData.orderId
//       };

//       const verificationResponse = await verifyPaymentHandler(verificationData);
//       return {
//         success: true,
//         data: verificationResponse.data,
//         paymentDetails: paymentIntent
//       };
//     }

//     throw new Error('Payment not completed');
//   } catch (error) {
//     console.error("Stripe payment error:", error);
//     const errorMessage = extractErrorMessage(error, "Failed to process payment");
//     toast.error(errorMessage);
//     throw new Error(errorMessage);
//   }
// };
// /* ------------------------ Payment History & Management ------------------------ */

// // Get user's payment history (if you have such an endpoint)
// export const getUserPaymentHistoryHandler = async (page = 1, limit = 10) => {
//   try {
//     const response = await axios.get(`/api/payments/history?page=${page}&limit=${limit}`);
    
//     return response.data;
//   } catch (error) {
//     console.error("Get payment history error:", error);
//     const errorMessage = extractErrorMessage(error, "Failed to fetch payment history");
//     if (error.response?.status !== 404) {
//       toast.error(errorMessage);
//     }
//     throw new Error(errorMessage);
//   }
// };

// /* ------------------------ Payment Utilities ------------------------ */

// // Format amount for display
// export const formatAmount = (amount, currency = 'INR') => {
//   const formatter = new Intl.NumberFormat('en-IN', {
//     style: 'currency',
//     currency: currency,
//   });
  
//   return formatter.format(amount);
// };

// // Convert amount to smallest unit (paise for INR)
// export const convertToSmallestUnit = (amount, currency = 'INR') => {
//   return currency === 'INR' ? Math.round(amount * 100) : Math.round(amount * 100);
// };

// // Convert amount from smallest unit to main unit
// export const convertFromSmallestUnit = (amount, currency = 'INR') => {
//   return currency === 'INR' ? amount / 100 : amount / 100;
// };

// // Validate payment data
// export const validatePaymentData = (paymentData) => {
//   const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = paymentData;
  
//   if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
//     return {
//       isValid: false,
//       error: 'Missing required payment verification data'
//     };
//   }
  
//   return { isValid: true };
// };

// // Get payment status color for UI
// export const getPaymentStatusColor = (status) => {
//   const statusColors = {
//     'confirmed': 'green',
//     'pending': 'orange',
//     'failed': 'red',
//     'cancelled': 'gray',
//     'refunded': 'blue'
//   };
  
//   return statusColors[status] || 'gray';
// };

// // Get payment method display name
// export const getPaymentMethodDisplayName = (method) => {
//   const methodNames = {
//     'razorpay': 'Razorpay',
//     'cod': 'Cash on Delivery',
//     'wallet': 'Wallet',
//     'upi': 'UPI',
//     'card': 'Card',
//     'netbanking': 'Net Banking'
//   };
  
//   return methodNames[method] || method;
// };

// export default {
//   createPaymentOrderHandler,
//   verifyPaymentHandler,
//   recordPaymentFailureHandler,
//   getPaymentDetailsHandler,
//   getOrderPaymentStatusHandler,
//   refundPaymentHandler,
//   loadStripe,
//   initiateStripePayment,
//   getUserPaymentHistoryHandler,
//   formatAmount,
//   convertToSmallestUnit,
//   convertFromSmallestUnit,
//   validatePaymentData,
//   getPaymentStatusColor,
//   getPaymentMethodDisplayName
// };


import { toast, axios } from "../Utils/CustomUtils";

// Helper function to extract error message from API response
const extractErrorMessage = (error, defaultMessage) => {
  return (
    error.response?.data?.error ||
    error.response?.data?.errors?.[0]?.msg ||
    error.response?.data?.message ||
    defaultMessage
  );
};

/* ------------------------ Payment Order Management ------------------------ */

export const createPaymentOrderHandler = async (orderData) => {
  try {
    const { amount, currency = 'INR', orderId } = orderData;
    
    const response = await axios.post(`/api/payments/create-order`, {
      amount, // Send amount in rupees, backend will convert to paise
      currency,
      orderId
    });
    
    return response.data;
  } catch (error) {
    console.error("Create payment order error:", error);
    const errorMessage = extractErrorMessage(error, "Failed to create payment order");
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
};

/* ------------------------ Payment Verification ------------------------ */

export const verifyPaymentHandler = async (paymentData) => {
  try {
    const { paymentIntentId, orderId } = paymentData;

    const response = await axios.post(`/api/payments/verify`, {
      paymentIntentId,
      orderId
    });
    
    toast.success("Payment verified successfully!");
    return response.data;
  } catch (error) {
    console.error("Payment verification error:", error);
    const errorMessage = extractErrorMessage(error, "Payment verification failed");
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
};

/* ------------------------ Get Stripe Key ------------------------ */

export const getStripeKeyHandler = async () => {
  try {
    const response = await axios.get(`/api/payments/key`);
    return response.data;
  } catch (error) {
    console.error("Get Stripe key error:", error);
    const errorMessage = extractErrorMessage(error, "Failed to fetch payment configuration");
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
};

/* ------------------------ Load Stripe ------------------------ */

export const loadStripe = async () => {
  try {
    const { loadStripe } = await import('@stripe/stripe-js');
    const keyResponse = await getStripeKeyHandler();
    
    if (!keyResponse.success || !keyResponse.data.publishableKey) {
      throw new Error('Invalid Stripe configuration');
    }
    
    return await loadStripe(keyResponse.data.publishableKey);
  } catch (error) {
    console.error('Failed to load Stripe:', error);
    throw new Error('Failed to initialize payment system');
  }
};

/* ------------------------ Stripe Payment Integration ------------------------ */

// This function creates payment intent and returns client secret for frontend confirmation
export const initiateStripePayment = async (orderData, userDetails) => {
  try {
    console.log('Creating payment intent with data:', orderData);
    
    // 1. Create PaymentIntent on your backend
    const orderResponse = await createPaymentOrderHandler({
      amount: orderData.amount, // Amount in rupees
      currency: orderData.currency || 'INR',
      orderId: orderData.orderId
    });

    if (!orderResponse.success) {
      throw new Error('Failed to create payment intent');
    }

    const { clientSecret, paymentIntentId } = orderResponse.data;
    console.log('Payment intent created:', paymentIntentId);

    // Return the client secret for frontend to confirm payment
    return {
      success: true,
      clientSecret,
      paymentIntentId,
      orderId: orderData.orderId
    };
  } catch (error) {
    console.error("Stripe payment initiation error:", error);
    const errorMessage = extractErrorMessage(error, "Failed to initiate payment");
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
};

/* ------------------------ Confirm Payment with Card Details ------------------------ */

export const confirmStripePayment = async (stripe, elements, clientSecret, userDetails) => {
  try {
    if (!stripe || !elements) {
      throw new Error('Stripe has not loaded properly');
    }

    const cardElement = elements.getElement('card');
    if (!cardElement) {
      throw new Error('Card element not found');
    }

    // Confirm payment with card details
    const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
      payment_method: {
        card: cardElement,
        billing_details: {
          name: userDetails.name,
          email: userDetails.email,
          phone: userDetails.phone,
        },
      },
    });

    if (error) {
      console.error('Payment confirmation error:', error);
      toast.error(error.message);
      throw new Error(error.message);
    }

    if (paymentIntent.status === 'succeeded') {
      console.log('Payment succeeded:', paymentIntent.id);
      return {
        success: true,
        paymentIntent
      };
    } else {
      throw new Error(`Payment status: ${paymentIntent.status}`);
    }
  } catch (error) {
    console.error("Payment confirmation error:", error);
    throw error;
  }
};

/* ------------------------ Complete Payment Flow ------------------------ */

export const processStripePayment = async (orderData, userDetails) => {
  try {
    // 1. Initiate payment (create PaymentIntent)
    const initResult = await initiateStripePayment(orderData, userDetails);
    
    // 2. Load Stripe
    const stripe = await loadStripe();
    if (!stripe) {
      throw new Error('Failed to load Stripe');
    }

    // 3. Create Elements
    const elements = stripe.elements();
    const cardElement = elements.create('card', {
      style: {
        base: {
          fontSize: '16px',
          color: '#424770',
          '::placeholder': {
            color: '#aab7c4',
          },
        },
      },
    });

    // Mount card element (this should be done in your component)
    // cardElement.mount('#card-element');

    // Return stripe instance, elements, and payment data for component use
    return {
      stripe,
      elements,
      cardElement,
      clientSecret: initResult.clientSecret,
      paymentIntentId: initResult.paymentIntentId,
      orderId: initResult.orderId
    };
  } catch (error) {
    console.error("Process Stripe payment error:", error);
    throw error;
  }
};

/* ------------------------ Payment Utilities ------------------------ */

// Format amount for display
export const formatAmount = (amount, currency = 'INR') => {
  const formatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: currency,
  });
  
  return formatter.format(amount);
};

// Get payment status color for UI
export const getPaymentStatusColor = (status) => {
  const statusColors = {
    'confirmed': 'green',
    'pending': 'orange',
    'failed': 'red',
    'cancelled': 'gray',
    'refunded': 'blue',
    'succeeded': 'green',
    'requires_payment_method': 'orange',
    'requires_confirmation': 'orange'
  };
  
  return statusColors[status] || 'gray';
};

export default {
  createPaymentOrderHandler,
  verifyPaymentHandler,
  getStripeKeyHandler,
  loadStripe,
  initiateStripePayment,
  confirmStripePayment,
  processStripePayment,
  formatAmount,
  getPaymentStatusColor
};