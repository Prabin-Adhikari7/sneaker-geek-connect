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

/* ------------------------ Notification Data Management ------------------------ */

export const loadUserNotifications = async (dispatch, params = {}) => {
  try {
    const {
      page = 1,
      limit = 20,
      unreadOnly = 'false',
      type,
      priority
    } = params;

    const queryParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      unreadOnly: unreadOnly.toString(),
      ...(type && { type }),
      ...(priority && { priority })
    });

    const response = await axios.get(`/api/notifications?${queryParams}`);
    
    // Update notifications in global state
    dispatch({ 
      type: "SET_NOTIFICATIONS", 
      payload: {
        notifications: response.data.data.notifications,
        pagination: response.data.data.pagination
      }
    });
    
    return response.data;
  } catch (error) {
    console.error("Error loading notifications:", error);
    const errorMessage = extractErrorMessage(error, "Failed to load notifications");
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
};

export const getUnreadNotificationsCount = async (dispatch) => {
  try {
    const response = await axios.get(`/api/notifications/unread-count`);
    
    // Update unread count in global state
    dispatch({ 
      type: "SET_UNREAD_NOTIFICATIONS_COUNT", 
      payload: response.data.data.unreadCount 
    });
    
    return response.data;
  } catch (error) {
    console.error("Error fetching unread count:", error);
    const errorMessage = extractErrorMessage(error, "Failed to fetch unread count");
    // Don't show toast for this as it's often called silently
    throw new Error(errorMessage);
  }
};

export const getSingleNotification = async (notificationId) => {
  try {
    const response = await axios.get(`/api/notifications/${notificationId}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching notification:", error);
    const errorMessage = extractErrorMessage(error, "Failed to fetch notification");
    
    if (error.response?.status === 410) {
      toast.error("This notification has expired");
    } else if (error.response?.status === 404) {
      toast.error("Notification not found");
    } else {
      toast.error(errorMessage);
    }
    
    throw new Error(errorMessage);
  }
};

/* ------------------------ Notification Actions ------------------------ */

export const markNotificationAsRead = async (notificationId, dispatch) => {
  try {
    const response = await axios.patch(`/api/notifications/${notificationId}/read`);
    
    // Update notification in global state
    dispatch({ 
      type: "UPDATE_NOTIFICATION", 
      payload: response.data.data.notification 
    });
    
    // Update unread count
    dispatch({ type: "DECREMENT_UNREAD_COUNT" });
    
    return response.data;
  } catch (error) {
    console.error("Error marking notification as read:", error);
    const errorMessage = extractErrorMessage(error, "Failed to mark notification as read");
    
    if (error.response?.status === 410) {
      toast.error("Cannot mark expired notification as read");
    } else {
      toast.error(errorMessage);
    }
    
    throw new Error(errorMessage);
  }
};

export const markAllNotificationsAsRead = async (dispatch) => {
  try {
    const response = await axios.patch(`/api/notifications/mark-all-read`);
    
    // Update all notifications as read in global state
    dispatch({ type: "MARK_ALL_NOTIFICATIONS_READ" });
    
    // Reset unread count
    dispatch({ type: "SET_UNREAD_NOTIFICATIONS_COUNT", payload: 0 });
    
    toast.success(response.data.message || "All notifications marked as read");
    return response.data;
  } catch (error) {
    console.error("Error marking all notifications as read:", error);
    const errorMessage = extractErrorMessage(error, "Failed to mark all notifications as read");
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
};

export const deleteNotification = async (notificationId, dispatch) => {
  try {
    const response = await axios.delete(`/api/notifications/${notificationId}`);
    
    // Remove notification from global state
    dispatch({ 
      type: "DELETE_NOTIFICATION", 
      payload: notificationId 
    });
    
    toast.success("Notification deleted successfully");
    return response.data;
  } catch (error) {
    console.error("Error deleting notification:", error);
    const errorMessage = extractErrorMessage(error, "Failed to delete notification");
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
};

export const deleteAllReadNotifications = async (dispatch) => {
  try {
    const response = await axios.delete(`/api/notifications/read`);
    
    // Remove all read notifications from global state
    dispatch({ type: "DELETE_ALL_READ_NOTIFICATIONS" });
    
    toast.success(`${response.data.data.deletedCount} read notifications deleted`);
    return response.data;
  } catch (error) {
    console.error("Error deleting read notifications:", error);
    const errorMessage = extractErrorMessage(error, "Failed to delete read notifications");
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
};

/* ------------------------ Notification Statistics ------------------------ */

export const getNotificationStatistics = async (dispatch) => {
  try {
    const response = await axios.get(`/api/notifications/stats`);
    
    // Update stats in global state
    dispatch({ 
      type: "SET_NOTIFICATION_STATS", 
      payload: response.data.data 
    });
    
    return response.data;
  } catch (error) {
    console.error("Error fetching notification stats:", error);
    const errorMessage = extractErrorMessage(error, "Failed to fetch notification statistics");
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
};

/* ------------------------ Notification Preferences ------------------------ */

export const getNotificationPreferences = async (dispatch) => {
  try {
    const response = await axios.get(`/api/notifications/preferences`);
    
    // Update preferences in global state
    dispatch({ 
      type: "SET_NOTIFICATION_PREFERENCES", 
      payload: response.data.data.preferences 
    });
    
    return response.data;
  } catch (error) {
    console.error("Error fetching notification preferences:", error);
    const errorMessage = extractErrorMessage(error, "Failed to fetch notification preferences");
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
};

/* ------------------------ Admin Functions (if user has admin role) ------------------------ */

export const createNotification = async (notificationData) => {
  try {
    const response = await axios.post(`/api/notifications`, notificationData);
    
    toast.success("Notification created successfully");
    return response.data;
  } catch (error) {
    console.error("Error creating notification:", error);
    const errorMessage = extractErrorMessage(error, "Failed to create notification");
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
};

export const broadcastNotification = async (broadcastData) => {
  try {
    const response = await axios.post(`/api/notifications/broadcast`, broadcastData);
    
    toast.success(`Notification sent to ${response.data.data.targetUsers} users`);
    return response.data;
  } catch (error) {
    console.error("Error broadcasting notification:", error);
    const errorMessage = extractErrorMessage(error, "Failed to broadcast notification");
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
};

export const cleanExpiredNotifications = async () => {
  try {
    const response = await axios.delete(`/api/notifications/expired`);
    
    toast.success(`${response.data.data.deletedCount} expired notifications cleaned`);
    return response.data;
  } catch (error) {
    console.error("Error cleaning expired notifications:", error);
    const errorMessage = extractErrorMessage(error, "Failed to clean expired notifications");
    toast.error(errorMessage);
    throw new Error(errorMessage);
  }
};

/* ------------------------ Utility Functions ------------------------ */

// Filter notifications by type
export const filterNotificationsByType = (notifications, type) => {
  if (!type || type === 'all') return notifications;
  return notifications.filter(notification => notification.type === type);
};

// Filter notifications by priority
export const filterNotificationsByPriority = (notifications, priority) => {
  if (!priority || priority === 'all') return notifications;
  return notifications.filter(notification => notification.priority === priority);
};

// Get unread notifications
export const getUnreadNotifications = (notifications) => {
  return notifications.filter(notification => !notification.isRead);
};

// Check if notification is expired
export const isNotificationExpired = (notification) => {
  if (!notification.expiresAt) return false;
  return new Date(notification.expiresAt) < new Date();
};

// Format notification date
export const formatNotificationDate = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInHours = (now - date) / (1000 * 60 * 60);
  
  if (diffInHours < 1) {
    return 'Just now';
  } else if (diffInHours < 24) {
    return `${Math.floor(diffInHours)} hour${Math.floor(diffInHours) > 1 ? 's' : ''} ago`;
  } else if (diffInHours < 168) { // 7 days
    const days = Math.floor(diffInHours / 24);
    return `${days} day${days > 1 ? 's' : ''} ago`;
  } else {
    return date.toLocaleDateString();
  }
};

// Get notification priority color/class
export const getNotificationPriorityClass = (priority) => {
  const priorityClasses = {
    low: 'text-gray-500 bg-gray-100',
    medium: 'text-blue-500 bg-blue-100',
    high: 'text-yellow-500 bg-yellow-100',
    urgent: 'text-red-500 bg-red-100'
  };
  return priorityClasses[priority] || priorityClasses.medium;
};

// Get notification type icon/class
export const getNotificationTypeClass = (type) => {
  const typeClasses = {
    order: 'text-green-500',
    offer: 'text-purple-500',
    news: 'text-blue-500',
    review: 'text-yellow-500',
    system: 'text-gray-500',
    donation: 'text-pink-500'
  };
  return typeClasses[type] || typeClasses.system;
};

// Initialize notifications (call this when user logs in)
export const initializeNotifications = async (dispatch) => {
  try {
    await Promise.all([
      loadUserNotifications(dispatch, { page: 1, limit: 20 }),
      getUnreadNotificationsCount(dispatch),
      getNotificationPreferences(dispatch)
    ]);
  } catch (error) {
    console.error("Error initializing notifications:", error);
    // Don't show toast as this is called during app initialization
  }
};

export default {
  loadUserNotifications,
  getUnreadNotificationsCount,
  getSingleNotification,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  deleteAllReadNotifications,
  getNotificationStatistics,
  getNotificationPreferences,
  createNotification,
  broadcastNotification,
  cleanExpiredNotifications,
  filterNotificationsByType,
  filterNotificationsByPriority,
  getUnreadNotifications,
  isNotificationExpired,
  formatNotificationDate,
  getNotificationPriorityClass,
  getNotificationTypeClass,
  initializeNotifications
};