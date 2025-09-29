import { createContext, useContext, useReducer } from 'react';

const NotificationContext = createContext();

const initialState = {
  notifications: [],
  unreadCount: 0,
  loading: false,
  error: null,
  preferences: {
    emailNotifications: true,
    pushNotifications: true,
    orderUpdates: true,
    promotionalOffers: false
  },
  filters: {
    type: 'all',
    priority: 'all',
    unreadOnly: false
  },
  pagination: {
    currentPage: 1,
    totalPages: 1,
    totalNotifications: 0
  }
};

const notificationReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };
    
    case 'SET_NOTIFICATIONS':
      return {
        ...state,
        notifications: action.payload.notifications,
        pagination: action.payload.pagination,
        loading: false,
        error: null
      };
    
    case 'SET_UNREAD_NOTIFICATIONS_COUNT':
      return { ...state, unreadCount: action.payload };
    
    case 'UPDATE_NOTIFICATION':
      return {
        ...state,
        notifications: state.notifications.map(notification =>
          notification.id === action.payload.id ? action.payload : notification
        )
      };
    
    case 'DELETE_NOTIFICATION':
      const updatedNotifications = state.notifications.filter(n => n.id !== action.payload);
      const wasUnread = state.notifications.find(n => n.id === action.payload && !n.isRead);
      return {
        ...state,
        notifications: updatedNotifications,
        unreadCount: wasUnread ? state.unreadCount - 1 : state.unreadCount
      };
    
    case 'MARK_ALL_NOTIFICATIONS_READ':
      return {
        ...state,
        notifications: state.notifications.map(notification => ({
          ...notification,
          isRead: true
        }))
      };
    
    case 'DELETE_ALL_READ_NOTIFICATIONS':
      return {
        ...state,
        notifications: state.notifications.filter(n => !n.isRead)
      };
    
    case 'DECREMENT_UNREAD_COUNT':
      return {
        ...state,
        unreadCount: Math.max(0, state.unreadCount - 1)
      };
    
    case 'SET_FILTERS':
      return {
        ...state,
        filters: { ...state.filters, ...action.payload }
      };
    
    case 'SET_NOTIFICATION_PREFERENCES':
      return {
        ...state,
        preferences: { ...state.preferences, ...action.payload }
      };
    
    default:
      return state;
  }
};

export const NotificationProvider = ({ children }) => {
  const [notificationState, dispatch] = useReducer(notificationReducer, initialState);

  return (
    <NotificationContext.Provider value={{ notificationState, dispatch }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotificationContext = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotificationContext must be used within a NotificationProvider');
  }
  return context;
};