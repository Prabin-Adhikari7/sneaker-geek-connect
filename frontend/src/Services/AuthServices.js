import {  toast, axios } from "../Utils/CustomUtils";
import { loadUserCart } from "./CartServices";
import { loadUserWishlist } from "./WishlistServices";
import { loadUserAddresses } from "./AddressServices";
import { loadUserProfile } from "./UserServices";

// Helper function to extract error message from API response
const extractErrorMessage = (error, defaultMessage) => {
  return (
    error.response?.data?.error ||
    error.response?.data?.errors?.[0]?.msg ||
    error.response?.data?.message ||
    defaultMessage
  );
};

// Helper function to load all user data after login/verification
const loadAllUserData = async (dispatch) => {
  try {
    await Promise.all([
      loadUserProfile(dispatch),
      loadUserCart(dispatch),
      loadUserWishlist(dispatch),
      loadUserAddresses(dispatch)
    ]);
  } catch (error) {
    console.error("Error loading user data:", error);
  }
};

/* ------------------------ Authentication Handlers ------------------------ */

export const signUpHandler = async (name, number, email, password) => {
  try {
    const response = await axios.post(`/api/auth/register`, {
      firstName: name,
      lastName: name,
      phone: number,
      email: email,
      password: password,
    });
    
    localStorage.setItem(`token`, response.data.data.token);
    toast.success("Signup success!");
    return response.data;
  } catch (error) {
    console.error("Signup error:", error);
    const errorMessage = extractErrorMessage(error, "Signup failed");
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
};

export const loginHandler = async (email, password, dispatch) => {
  try {
    const response = await axios.post(`/api/auth/login`, {
      email: email,
      password: password,
    });
    
    // Set user data and token
    dispatch({ type: "LOGINDATA", payload: response.data.data.user });
    localStorage.setItem(`token`, response.data.data.token);
    
    // Load all user data after successful login
    await loadAllUserData(dispatch);
    
    toast.success("Welcome!");
    return response.data;
  } catch (error) {
    console.error("Login error:", error);
    const errorMessage = extractErrorMessage(error, "Login failed");
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
};

export const logoutHandler = async (dispatch) => {
  try {
    // Call logout endpoint if token exists
    const token = localStorage.getItem('token');
    if (token) {
      await axios.post(`/api/auth/logout`);
    }
  } catch (error) {
    // Continue with logout even if API call fails
    console.error("Logout API error:", error);
  } finally {
    // Clear local storage and state
    localStorage.clear();
    if (dispatch) {
      dispatch({ type: "LOGOUT" });
    }
    toast.success("Logout success!");
    window.location.reload();
  }
};

/* ------------------------ Profile Management ------------------------ */

export const getUserProfile = async (dispatch) => {
  try {
    const response = await axios.get(`/api/auth/me`);

    // Update user profile in global state
    dispatch({ type: "SET_USER_PROFILE", payload: response.data.data.user });

    return response.data;
  } catch (error) {
    console.error("Error fetching user profile:", error);
    const errorMessage = extractErrorMessage(error, "Failed to fetch user profile");
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
};

export const updateProfileHandler = async (profileData, dispatch) => {
  try {
    const response = await axios.put(`/api/auth/profile`, profileData);
    
    // Update user profile in global state
    dispatch({ type: "UPDATE_USER_PROFILE", payload: response.data.data.user });
    
    toast.success("Profile updated successfully!");
    return response.data;
  } catch (error) {
    console.error("Update profile error:", error);
    const errorMessage = extractErrorMessage(error, "Failed to update profile");
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
};

/* ------------------------ Password Management ------------------------ */

export const changePasswordHandler = async (currentPassword, newPassword) => {
  try {
    const response = await axios.put(`/api/auth/change-password`, {
      currentPassword,
      newPassword
    });
    
    toast.success("Password changed successfully!");
    return response.data;
  } catch (error) {
    console.error("Change password error:", error);
    const errorMessage = extractErrorMessage(error, "Failed to change password");
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
};

export const forgotPasswordHandler = async (email) => {
  try {
    const response = await axios.post(`/api/auth/forgot-password`, { email });
    
    toast.success("Password reset link sent to your email!");
    return response.data;
  } catch (error) {
    console.error("Forgot password error:", error);
    const errorMessage = extractErrorMessage(error, "Failed to send reset email");
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
};

export const resetPasswordHandler = async (token, newPassword) => {
  try {
    const response = await axios.put(`/api/auth/reset-password/${token}`, {
      password: newPassword
    });
    
    toast.success("Password reset successfully! Please login with your new password.");
    return response.data;
  } catch (error) {
    console.error("Reset password error:", error);
    const errorMessage = extractErrorMessage(error, "Failed to reset password");
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
};

/* ------------------------ Session Management ------------------------ */

export const verifySessionHandler = async (dispatch) => {
  try {
    const response = await axios.get(`/api/auth/verify`);
    
    // Update user data in global state
    dispatch({ type: "SET_USER_PROFILE", payload: response.data.data.user });
    
    // Optionally load other user data
    await loadAllUserData(dispatch);
    
    return response.data;
  } catch (error) {
    console.error("Session verification error:", error);
    
    // If session is invalid, logout user
    if (error.response?.status === 401 || error.response?.status === 403) {
      logoutHandler(dispatch);
      return null;
    }
    
    const errorMessage = extractErrorMessage(error, "Session verification failed");
    throw new Error(errorMessage);
  }
};

/* ------------------------ Account Management ------------------------ */

export const deleteAccountHandler = async (password, dispatch) => {
  try {
    const response = await axios.delete(`/api/auth/account`, {
      data: { password }
    });
    
    // Clear all local data
    localStorage.clear();
    if (dispatch) {
      dispatch({ type: "LOGOUT" });
    }
    
    toast.success("Account deleted successfully!");
    
    // Redirect to home page or login
    window.location.href = '/';
    
    return response.data;
  } catch (error) {
    console.error("Delete account error:", error);
    const errorMessage = extractErrorMessage(error, "Failed to delete account");
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
};

/* ------------------------ Auth Utilities ------------------------ */

// Check if user is authenticated
export const isAuthenticated = () => {
  return !!localStorage.getItem('token');
};

// Get current user token
export const getAuthToken = () => {
  return localStorage.getItem('token');
};

// Initialize auth state (call this when app starts)
export const initializeAuth = async (dispatch) => {
  try {
    const token = getAuthToken();
    if (token) {
      // Verify session and load user data
      await verifySessionHandler(dispatch);
    }
  } catch (error) {
    console.error("Auth initialization error:", error);
    // If initialization fails, logout user
    logoutHandler();
  }
};

export default {
  signUpHandler,
  loginHandler,
  logoutHandler,
  getUserProfile,
  updateProfileHandler,
  changePasswordHandler,
  forgotPasswordHandler,
  resetPasswordHandler,
  verifySessionHandler,
  deleteAccountHandler,
  isAuthenticated,
  getAuthToken,
  initializeAuth
};