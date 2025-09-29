import express from 'express';
import { body, validationResult } from 'express-validator';
import { PrismaClient } from '@prisma/client';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

// Valid enum values for validation
const validNotificationTypes = ['order', 'offer', 'news', 'review', 'system', 'donation'];
const validPriorities = ['low', 'medium', 'high', 'urgent'];

// All notification routes require authentication
router.use(protect);

// @desc    Get user notifications
// @route   GET /api/notifications
// @access  Private
router.get('/', async (req, res) => {
  try {
    const userId = req.user.id;
    const { 
      page = 1, 
      limit = 20, 
      unreadOnly = 'false', 
      type,
      priority 
    } = req.query;
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Build where clause
    const whereClause = { userId };
    
    if (unreadOnly === 'true') {
      whereClause.isRead = false;
    }
    
    if (type && validNotificationTypes.includes(type)) {
      whereClause.type = type;
    }
    
    if (priority && validPriorities.includes(priority)) {
      whereClause.priority = priority;
    }

    // Add expiry filter - only show non-expired notifications
    whereClause.OR = [
      { expiresAt: null },
      { expiresAt: { gt: new Date() } }
    ];

    const [notifications, totalCount] = await Promise.all([
      prisma.notification.findMany({
        where: whereClause,
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        },
        skip: skip,
        take: parseInt(limit)
      }),
      prisma.notification.count({ where: whereClause })
    ]);

    const totalPages = Math.ceil(totalCount / parseInt(limit));
    const hasNextPage = parseInt(page) < totalPages;
    const hasPrevPage = parseInt(page) > 1;

    res.json({
      success: true,
      data: {
        notifications,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalItems: totalCount,
          hasNextPage,
          hasPrevPage,
          limit: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch notifications'
    });
  }
});

// @desc    Get unread notifications count
// @route   GET /api/notifications/unread-count
// @access  Private
router.get('/unread-count', async (req, res) => {
  try {
    const userId = req.user.id;
    
    const unreadCount = await prisma.notification.count({
      where: {
        userId,
        isRead: false,
        OR: [
          { expiresAt: null },
          { expiresAt: { gt: new Date() } }
        ]
      }
    });

    res.json({
      success: true,
      data: { unreadCount }
    });
  } catch (error) {
    console.error('Error fetching unread count:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch unread count'
    });
  }
});


// @desc    Delete all read notifications
// @route   DELETE /api/notifications/read
// @access  Private
router.delete('/read', async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await prisma.notification.deleteMany({
      where: {
        userId,
        isRead: true
      }
    });

    res.json({
      success: true,
      data: { deletedCount: result.count },
      message: 'All read notifications deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting read notifications:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete read notifications'
    });
  }
});


// @desc    Mark notification as read
// @route   PATCH /api/notifications/:id/read
// @access  Private
router.patch('/:id/read', async (req, res) => {
  try {
    const userId = req.user.id;
    const notificationId = parseInt(req.params.id);

    const notification = await prisma.notification.findFirst({
      where: { 
        id: notificationId, 
        userId 
      }
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        error: 'Notification not found'
      });
    }

    // Check if notification is expired
    if (notification.expiresAt && notification.expiresAt < new Date()) {
      return res.status(410).json({
        success: false,
        error: 'Cannot mark expired notification as read'
      });
    }

    const updatedNotification = await prisma.notification.update({
      where: { id: notificationId },
      data: { 
        isRead: true,
        updatedAt: new Date()
      }
    });

    res.json({
      success: true,
      data: { notification: updatedNotification },
      message: 'Notification marked as read'
    });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to mark notification as read'
    });
  }
});

// @desc    Mark all notifications as read
// @route   PATCH /api/notifications/mark-all-read
// @access  Private
router.patch('/mark-all-read', async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await prisma.notification.updateMany({
      where: {
        userId,
        isRead: false,
        OR: [
          { expiresAt: null },
          { expiresAt: { gt: new Date() } }
        ]
      },
      data: {
        isRead: true,
        updatedAt: new Date()
      }
    });

    res.json({
      success: true,
      data: { updatedCount: result.count },
      message: 'All notifications marked as read'
    });
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to mark all notifications as read'
    });
  }
});

// @desc    Delete notification
// @route   DELETE /api/notifications/:id
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const userId = req.user.id;
    const notificationId = parseInt(req.params.id);

    const notification = await prisma.notification.findFirst({
      where: { 
        id: notificationId, 
        userId 
      }
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        error: 'Notification not found'
      });
    }

    await prisma.notification.delete({
      where: { id: notificationId }
    });

    res.json({
      success: true,
      message: 'Notification deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting notification:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete notification'
    });
  }
});


// @desc    Create notification (Admin/Internal use)
// @route   POST /api/notifications
// @access  Private/Admin
router.post('/', authorize('admin'), [
  body('userId')
    .isInt()
    .withMessage('User ID must be a valid integer'),
  body('type')
    .isIn(validNotificationTypes)
    .withMessage(`Type must be one of: ${validNotificationTypes.join(', ')}`),
  body('title')
    .isString()
    .isLength({ min: 1, max: 255 })
    .withMessage('Title must be between 1 and 255 characters'),
  body('message')
    .isString()
    .isLength({ min: 1 })
    .withMessage('Message is required'),
  body('priority')
    .optional()
    .isIn(validPriorities)
    .withMessage(`Priority must be one of: ${validPriorities.join(', ')}`),
  body('metadata')
    .optional()
    .isObject()
    .withMessage('Metadata must be a valid object'),
  body('expiresAt')
    .optional()
    .isISO8601()
    .withMessage('Expires at must be a valid date')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { 
      userId, 
      type, 
      title, 
      message, 
      priority = 'medium', 
      metadata = null, 
      expiresAt = null 
    } = req.body;

    // Verify user exists
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    const notification = await prisma.notification.create({
      data: {
        userId,
        type,
        title,
        message,
        priority,
        metadata,
        expiresAt: expiresAt ? new Date(expiresAt) : null
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        }
      }
    });

    res.status(201).json({
      success: true,
      data: { notification },
      message: 'Notification created successfully'
    });
  } catch (error) {
    console.error('Error creating notification:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create notification'
    });
  }
});

// @desc    Broadcast notification to all users (Admin only)
// @route   POST /api/notifications/broadcast
// @access  Private/Admin
router.post('/broadcast', authorize('admin'), [
  body('type')
    .isIn(validNotificationTypes)
    .withMessage(`Type must be one of: ${validNotificationTypes.join(', ')}`),
  body('title')
    .isString()
    .isLength({ min: 1, max: 255 })
    .withMessage('Title must be between 1 and 255 characters'),
  body('message')
    .isString()
    .isLength({ min: 1 })
    .withMessage('Message is required'),
  body('priority')
    .optional()
    .isIn(validPriorities)
    .withMessage(`Priority must be one of: ${validPriorities.join(', ')}`),
  body('userRole')
    .optional()
    .isIn(['user', 'admin'])
    .withMessage('User role must be either user or admin'),
  body('expiresAt')
    .optional()
    .isISO8601()
    .withMessage('Expires at must be a valid date')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { 
      type, 
      title, 
      message, 
      priority = 'medium', 
      metadata = null, 
      expiresAt = null,
      userRole = null
    } = req.body;

    // Get users based on role filter
    const whereClause = {
      isActive: true
    };

    if (userRole) {
      whereClause.role = userRole;
    }

    const users = await prisma.user.findMany({
      where: whereClause,
      select: { id: true }
    });

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'No users found for broadcast'
      });
    }

    // Create notifications for all users
    const notificationData = users.map(user => ({
      userId: user.id,
      type,
      title,
      message,
      priority,
      metadata,
      expiresAt: expiresAt ? new Date(expiresAt) : null
    }));

    const result = await prisma.notification.createMany({
      data: notificationData
    });

    res.status(201).json({
      success: true,
      data: { 
        createdCount: result.count,
        targetUsers: users.length
      },
      message: 'Broadcast notification sent successfully'
    });
  } catch (error) {
    console.error('Error broadcasting notification:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to broadcast notification'
    });
  }
});

// @desc    Get notification statistics
// @route   GET /api/notifications/stats
// @access  Private
router.get('/stats', async (req, res) => {
  try {
    const userId = req.user.id;

    // Get stats by type
    const statsByType = await prisma.notification.groupBy({
      by: ['type'],
      where: { userId },
      _count: {
        id: true
      },
      _sum: {
        isRead: true
      }
    });

    // Get total stats
    const totalStats = await prisma.notification.aggregate({
      where: { userId },
      _count: {
        id: true
      },
      _sum: {
        isRead: true
      }
    });

    // Format the response
    const formattedStatsByType = statsByType.map(stat => ({
      type: stat.type,
      total: stat._count.id,
      read: stat._sum.isRead || 0,
      unread: stat._count.id - (stat._sum.isRead || 0)
    }));

    const totalCount = totalStats._count.id;
    const totalRead = totalStats._sum.isRead || 0;
    const totalUnread = totalCount - totalRead;

    res.json({
      success: true,
      data: {
        byType: formattedStatsByType,
        total: {
          totalCount,
          totalRead,
          totalUnread
        }
      }
    });
  } catch (error) {
    console.error('Error fetching notification stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch notification statistics'
    });
  }
});

// @desc    Get notification preferences (returns current user preferences)
// @route   GET /api/notifications/preferences
// @access  Private
router.get('/preferences', async (req, res) => {
  try {
    const userId = req.user.id;

    console.log("userId", userId);

    const preferences = await prisma.userPreference.findUnique({
      where: { userId },
      select: {
        emailNotifications: true,
        pushNotifications: true,
        orderUpdates: true,
        promotionalEmails: true,
        newsletter: true
      }
    });

    if (!preferences) {
      // Return default preferences if none exist
      return res.json({
        success: true,
        data: {
          preferences: {
            emailNotifications: true,
            pushNotifications: true,
            orderUpdates: true,
            promotionalEmails: true,
            newsletter: true
          }
        }
      });
    }

    res.json({
      success: true,
      data: { preferences }
    });
  } catch (error) {
    console.error('Error fetching notification preferences:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch notification preferences'
    });
  }
});

// @desc    Clean expired notifications (Admin only)
// @route   DELETE /api/notifications/expired
// @access  Private/Admin
router.delete('/expired', authorize('admin'), async (req, res) => {
  try {
    const result = await prisma.notification.deleteMany({
      where: {
        expiresAt: {
          lt: new Date()
        }
      }
    });

    res.json({
      success: true,
      data: { deletedCount: result.count },
      message: 'Expired notifications cleaned successfully'
    });
  } catch (error) {
    console.error('Error cleaning expired notifications:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to clean expired notifications'
    });
  }
});

// @desc    Get single notification
// @route   GET /api/notifications/:id
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    const userId = req.user.id;
    const notificationId = parseInt(req.params.id);

    const notification = await prisma.notification.findFirst({
      where: { 
        id: notificationId, 
        userId 
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        }
      }
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        error: 'Notification not found'
      });
    }

    // Check if notification is expired
    if (notification.expiresAt && notification.expiresAt < new Date()) {
      return res.status(410).json({
        success: false,
        error: 'Notification has expired'
      });
    }

    res.json({
      success: true,
      data: { notification }
    });
  } catch (error) {
    console.error('Error fetching notification:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch notification'
    });
  }
});

export default router;