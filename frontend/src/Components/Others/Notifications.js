import { React, useState, useEffect } from "../../Utils/CustomUtils";
import {
  Box,
  VStack,
  HStack,
  Text,
  Badge,
  Icon,
  Divider,
  Button,
  useToast,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  IconButton,
  Select,
  Switch,
  FormControl,
  FormLabel,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  useDisclosure,
  Alert,
  AlertIcon,
  AlertDescription,
  Skeleton,
  SkeletonText,
  ButtonGroup,
  Tooltip,
} from "@chakra-ui/react";
import {
  FiBell,
  FiPackage,
  FiTag,
  FiStar,
  FiTrendingUp,
  FiSettings,
  FiFilter,
  FiTrash2,
  FiCheck,
  FiGift,
  FiHeart,
  FiMessageSquare,
  FiUsers,
  FiRefreshCw,
  FiMoreHorizontal,
} from "react-icons/fi";
import { useNotificationContext } from "../../Context/NotificationContext";
import {
  loadUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  deleteAllReadNotifications,
  formatNotificationDate,
  filterNotificationsByType,
  filterNotificationsByPriority,
} from "../../Services/NotificationSevices";

function Notifications({ isDropdown = false, maxHeight = "400px" }) {
  const { notificationState, dispatch } = useNotificationContext();
  const {
    notifications,
    unreadCount,
    loading,
    error,
    preferences,
    filters,
    pagination
  } = notificationState;

  const toast = useToast();
  const { isOpen: isPreferencesOpen, onOpen: onPreferencesOpen, onClose: onPreferencesClose } = useDisclosure();
  const { isOpen: isFiltersOpen, onOpen: onFiltersOpen, onClose: onFiltersClose } = useDisclosure();

  const [localLoading, setLocalLoading] = useState({});
  const [showConfirmDelete, setShowConfirmDelete] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const token = localStorage.getItem('token');


  // Load notifications on component mount
  useEffect(() => {

    const initializeNotifications = async () => {
      try {
        dispatch({ type: 'SET_LOADING', payload: true });
        await loadUserNotifications(dispatch, {
          page: 1,
          limit: 20,
          unreadOnly: filters.unreadOnly,
          type: filters.type !== 'all' ? filters.type : undefined,
          priority: filters.priority !== 'all' ? filters.priority : undefined
        });
      } catch (error) {
        console.error('Failed to load notifications:', error);
      }
    };
    if (token) {
      initializeNotifications();
    }
  }, [dispatch, filters, token]);

  // Get notification icon based on type
  const getNotificationIcon = (type) => {
    const icons = {
      order: FiPackage,
      offer: FiTag,
      news: FiTrendingUp,
      review: FiStar,
      system: FiBell,
      donation: FiHeart,
      forum: FiMessageSquare,
      user: FiUsers,
      gift: FiGift,
    };
    return icons[type] || FiBell;
  };

  // Get notification color based on type
  const getNotificationColor = (type, priority) => {
    if (priority === 'urgent') return 'red.500';
    if (priority === 'high') return 'orange.500';

    const colors = {
      order: 'green.500',
      offer: 'purple.500',
      news: 'blue.500',
      review: 'yellow.500',
      system: 'gray.500',
      donation: 'pink.500',
      forum: 'teal.500',
      user: 'cyan.500',
      gift: 'purple.600',
    };
    return colors[type] || 'gray.500';
  };

  // Handle mark as read
  const handleMarkAsRead = async (notificationId) => {
    if (localLoading[notificationId]) return;

    setLocalLoading(prev => ({ ...prev, [notificationId]: true }));
    try {
      await markNotificationAsRead(notificationId, dispatch);
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    } finally {
      setLocalLoading(prev => ({ ...prev, [notificationId]: false }));
    }
  };

  // Handle mark all as read
  const handleMarkAllAsRead = async () => {
    if (unreadCount === 0) return;

    setLocalLoading(prev => ({ ...prev, markAll: true }));
    try {
      await markAllNotificationsAsRead(dispatch);
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
    } finally {
      setLocalLoading(prev => ({ ...prev, markAll: false }));
    }
  };

  // Handle delete notification
  const handleDeleteNotification = async (notificationId) => {
    setLocalLoading(prev => ({ ...prev, [notificationId]: true }));
    try {
      await deleteNotification(notificationId, dispatch);
      setShowConfirmDelete(null);
    } catch (error) {
      console.error('Failed to delete notification:', error);
    } finally {
      setLocalLoading(prev => ({ ...prev, [notificationId]: false }));
    }
  };

  // Handle delete all read notifications
  const handleDeleteAllRead = async () => {
    const readNotifications = notifications.filter(n => n.isRead);
    if (readNotifications.length === 0) {
      toast({
        title: "No read notifications to delete",
        status: "info",
        duration: 2000,
      });
      return;
    }

    setLocalLoading(prev => ({ ...prev, deleteAllRead: true }));
    try {
      await deleteAllReadNotifications(dispatch);
    } catch (error) {
      console.error('Failed to delete read notifications:', error);
    } finally {
      setLocalLoading(prev => ({ ...prev, deleteAllRead: false }));
    }
  };

  // Handle refresh
  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await loadUserNotifications(dispatch, {
        page: 1,
        limit: 20,
        unreadOnly: filters.unreadOnly,
        type: filters.type !== 'all' ? filters.type : undefined,
        priority: filters.priority !== 'all' ? filters.priority : undefined
      });
    } catch (error) {
      console.error('Failed to refresh notifications:', error);
    } finally {
      setRefreshing(false);
    }
  };

  // Handle filter change
  const handleFilterChange = (filterType, value) => {
    dispatch({
      type: 'SET_FILTERS',
      payload: { [filterType]: value }
    });
  };

  // Apply client-side filters
  const filteredNotifications = React.useMemo(() => {
    let filtered = [...notifications];

    if (filters.type !== 'all') {
      filtered = filterNotificationsByType(filtered, filters.type);
    }

    if (filters.priority !== 'all') {
      filtered = filterNotificationsByPriority(filtered, filters.priority);
    }

    if (filters.unreadOnly) {
      filtered = filtered.filter(n => !n.isRead);
    }

    return filtered;
  }, [notifications, filters]);

  // Notification item component
  const NotificationItem = ({ notification }) => {
    const IconComponent = getNotificationIcon(notification.type);
    const iconColor = getNotificationColor(notification.type, notification.priority);
    const isExpired = notification.expiresAt && new Date(notification.expiresAt) < new Date();

    return (
      <Box
        w="100%"
        p={4}
        bg={notification.isRead ? "transparent" : "blue.50"}
        _hover={{ bg: "gray.50" }}
        borderBottom="1px solid"
        borderColor="gray.100"
        opacity={isExpired ? 0.6 : 1}
        position="relative"
      >
        <HStack spacing={3} align="start">
          <Icon
            as={IconComponent}
            boxSize={5}
            color={iconColor}
            mt={0.5}
          />

          <VStack align="start" spacing={1} flex={1}>
            <HStack justify="space-between" w="100%" align="start">
              <VStack align="start" spacing={1} flex={1}>
                <HStack>
                  <Text fontSize="sm" fontWeight="semibold" color={isExpired ? "gray.400" : "inherit"}>
                    {notification.title}
                  </Text>
                  {notification.priority === 'urgent' && (
                    <Badge colorScheme="red" size="sm">Urgent</Badge>
                  )}
                  {notification.priority === 'high' && (
                    <Badge colorScheme="orange" size="sm">High</Badge>
                  )}
                  {!notification.isRead && (
                    <Badge colorScheme="blue" variant="solid" size="sm">New</Badge>
                  )}
                  {isExpired && (
                    <Badge colorScheme="gray" size="sm">Expired</Badge>
                  )}
                </HStack>

                <Text fontSize="xs" color="gray.600" noOfLines={2}>
                  {notification.message}
                </Text>

                <Text fontSize="xs" color="gray.400">
                  {formatNotificationDate(notification.createdAt)}
                </Text>
              </VStack>

              <Menu>
                <MenuButton
                  as={IconButton}
                  icon={<FiMoreHorizontal />}
                  variant="ghost"
                  size="sm"
                  isLoading={localLoading[notification.id]}
                />
                <MenuList>
                  {!notification.isRead && (
                    <MenuItem
                      icon={<FiCheck />}
                      onClick={() => handleMarkAsRead(notification.id)}
                    >
                      Mark as read
                    </MenuItem>
                  )}
                  <MenuItem
                    icon={<FiTrash2 />}
                    color="red.500"
                    onClick={() => setShowConfirmDelete(notification.id)}
                  >
                    Delete
                  </MenuItem>
                </MenuList>
              </Menu>
            </HStack>
          </VStack>
        </HStack>
      </Box>
    );
  };

  // Loading skeleton
  const LoadingSkeleton = () => (
    <VStack spacing={3} p={4}>
      {[...Array(3)].map((_, i) => (
        <HStack key={i} w="100%" spacing={3}>
          <Skeleton height="20px" width="20px" />
          <VStack flex={1} align="start" spacing={2}>
            <Skeleton height="16px" width="80%" />
            <SkeletonText noOfLines={2} spacing="4" skeletonHeight="12px" />
            <Skeleton height="12px" width="40%" />
          </VStack>
        </HStack>
      ))}
    </VStack>
  );

  return (
    <Box>
      {/* Header */}
      <HStack justify="space-between" p={3} borderBottom="1px solid" borderColor="gray.100">
        <HStack>
          <Icon as={FiBell} boxSize={5} />
          <Text fontWeight="semibold">Notifications</Text>
          {unreadCount > 0 && (
            <Badge colorScheme="red" borderRadius="full">{unreadCount}</Badge>
          )}
        </HStack>

        <HStack>
          <Tooltip label="Refresh">
            <IconButton
              icon={<FiRefreshCw />}
              size="sm"
              variant="ghost"
              onClick={handleRefresh}
              isLoading={refreshing}
            />
          </Tooltip>

          <Tooltip label="Filters">
            <IconButton
              icon={<FiFilter />}
              size="sm"
              variant="ghost"
              onClick={onFiltersOpen}
            />
          </Tooltip>

          <Menu>
            <MenuButton
              as={IconButton}
              icon={<FiSettings />}
              size="sm"
              variant="ghost"
            />
            <MenuList>
              <MenuItem onClick={onPreferencesOpen}>
                Preferences
              </MenuItem>
              <MenuItem
                onClick={handleMarkAllAsRead}
                isDisabled={unreadCount === 0}
              >
                Mark all as read
              </MenuItem>
              <MenuItem
                onClick={handleDeleteAllRead}
                color="red.500"
              >
                Delete all read
              </MenuItem>
            </MenuList>
          </Menu>
        </HStack>
      </HStack>

      {/* Error Alert */}
      {error && (
        <Alert status="error" size="sm">
          <AlertIcon />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Filters Bar */}
      <HStack p={3} spacing={3} borderBottom="1px solid" borderColor="gray.100">
        <Select
          size="sm"
          value={filters.type}
          onChange={(e) => handleFilterChange('type', e.target.value)}
          maxW="120px"
        >
          <option value="all">All Types</option>
          <option value="order">Orders</option>
          <option value="offer">Offers</option>
          <option value="news">News</option>
          <option value="review">Reviews</option>
          <option value="system">System</option>
        </Select>

        <Select
          size="sm"
          value={filters.priority}
          onChange={(e) => handleFilterChange('priority', e.target.value)}
          maxW="120px"
        >
          <option value="all">All Priority</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="urgent">Urgent</option>
        </Select>

        <FormControl display="flex" alignItems="center" maxW="fit-content">
          <FormLabel htmlFor="unread-only" mb="0" fontSize="sm">
            Unread only
          </FormLabel>
          <Switch
            id="unread-only"
            size="sm"
            isChecked={filters.unreadOnly}
            onChange={(e) => handleFilterChange('unreadOnly', e.target.checked)}
          />
        </FormControl>
      </HStack>

      {/* Notifications List */}
      <VStack spacing={0} maxH={maxHeight} overflowY="auto">
        {loading && filteredNotifications.length === 0 ? (
          <LoadingSkeleton />
        ) : filteredNotifications.length === 0 ? (
          <Box p={6} textAlign="center">
            <Icon as={FiBell} boxSize={12} color="gray.300" mb={3} />
            <Text color="gray.500" fontSize="lg" fontWeight="semibold" mb={2}>
              No notifications
            </Text>
            <Text color="gray.400" fontSize="sm">
              {filters.unreadOnly ? "No unread notifications" : "You're all caught up!"}
            </Text>
          </Box>
        ) : (
          filteredNotifications.map((notification) => (
            <NotificationItem key={notification.id} notification={notification} />
          ))
        )}
      </VStack>

      {/* Footer */}
      {filteredNotifications.length > 0 && (
        <>
          <Divider />
          <HStack justify="space-between" p={3}>
            <Text fontSize="xs" color="gray.500">
              {unreadCount} unread • {filteredNotifications.length} total
            </Text>
            <ButtonGroup size="xs" variant="ghost">
              <Button
                colorScheme="blue"
                onClick={handleMarkAllAsRead}
                isDisabled={unreadCount === 0}
                isLoading={localLoading.markAll}
              >
                Mark all read
              </Button>
              <Button
                colorScheme="red"
                onClick={handleDeleteAllRead}
                isLoading={localLoading.deleteAllRead}
              >
                Delete read
              </Button>
            </ButtonGroup>
          </HStack>
        </>
      )}

      {/* Preferences Modal */}
      <Modal isOpen={isPreferencesOpen} onClose={onPreferencesClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Notification Preferences</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <VStack spacing={4} align="stretch">
              <FormControl display="flex" alignItems="center" justifyContent="space-between">
                <FormLabel htmlFor="email-notifications" mb="0">
                  Email Notifications
                </FormLabel>
                <Switch id="email-notifications" defaultChecked={preferences.emailNotifications} />
              </FormControl>

              <FormControl display="flex" alignItems="center" justifyContent="space-between">
                <FormLabel htmlFor="push-notifications" mb="0">
                  Push Notifications
                </FormLabel>
                <Switch id="push-notifications" defaultChecked={preferences.pushNotifications} />
              </FormControl>

              <FormControl display="flex" alignItems="center" justifyContent="space-between">
                <FormLabel htmlFor="order-updates" mb="0">
                  Order Updates
                </FormLabel>
                <Switch id="order-updates" defaultChecked={preferences.orderUpdates} />
              </FormControl>

              <FormControl display="flex" alignItems="center" justifyContent="space-between">
                <FormLabel htmlFor="promotional-offers" mb="0">
                  Promotional Offers
                </FormLabel>
                <Switch id="promotional-offers" defaultChecked={preferences.promotionalOffers} />
              </FormControl>
            </VStack>
          </ModalBody>
          <ModalFooter>
            <Button colorScheme="blue" mr={3} onClick={onPreferencesClose}>
              Save Changes
            </Button>
            <Button variant="ghost" onClick={onPreferencesClose}>
              Cancel
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={!!showConfirmDelete} onClose={() => setShowConfirmDelete(null)}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Delete Notification</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            Are you sure you want to delete this notification? This action cannot be undone.
          </ModalBody>
          <ModalFooter>
            <Button
              colorScheme="red"
              mr={3}
              onClick={() => handleDeleteNotification(showConfirmDelete)}
              isLoading={localLoading[showConfirmDelete]}
            >
              Delete
            </Button>
            <Button variant="ghost" onClick={() => setShowConfirmDelete(null)}>
              Cancel
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
}

export default Notifications;