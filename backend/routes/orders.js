import express from 'express';
import { body, validationResult } from 'express-validator';
import { PrismaClient } from '@prisma/client';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

// Helper function to generate order number
const generateOrderNumber = () => {
  const timestamp = Date.now().toString();
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `ORD${timestamp.slice(-8)}${random}`;
};

// Helper function to get user cart items
const getUserCart = async (userId) => {
  return await prisma.cart.findMany({
    where: { userId },
    include: {
      product: {
        select: {
          id: true,
          title: true,
          price: true,
          mainImage: true,
          sizes: true,
          totalStock: true,
          inStock: true
        }
      }
    }
  });
};

// Helper function to clear user cart
const clearUserCart = async (userId) => {
  await prisma.cart.deleteMany({
    where: { userId }
  });
};

// Helper function to update product stock
const updateProductStock = async (productId, size, quantity, operation) => {
  const product = await prisma.product.findUnique({
    where: { id: productId }
  });

  if (!product) return;

  let sizes = product.sizes || [];
  const sizeIndex = sizes.findIndex(s => s.size === size);

  if (sizeIndex !== -1) {
    if (operation === 'decrease') {
      sizes[sizeIndex].stock -= quantity;
    } else if (operation === 'increase') {
      sizes[sizeIndex].stock += quantity;
    }

    // Update total stock
    const totalStock = sizes.reduce((total, s) => total + s.stock, 0);
    const inStock = totalStock > 0;

    await prisma.product.update({
      where: { id: productId },
      data: {
        sizes: sizes,
        totalStock: totalStock,
        inStock: inStock
      }
    });
  }
};

// All order routes require authentication
router.use(protect);

// @desc    Get user orders
// @route   GET /api/orders
// @access  Private
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const whereClause = req.user.role === 'admin' ? {} : { userId: req.user.id };

    const [orders, totalCount] = await Promise.all([
      prisma.order.findMany({
        where: whereClause,
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              phone: true
            }
          },
          orderItems: {
            include: {
              product: {
                select: {
                  id: true,
                  title: true,
                  mainImage: true
                }
              }
            }
          },
          address: true
        },
        orderBy: {
          createdAt: 'desc'
        },
        skip: skip,
        take: limit
      }),
      prisma.order.count({ where: whereClause })
    ]);

    res.json({
      success: true,
      data: {
        orders,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalCount / limit),
          totalItems: totalCount,
          itemsPerPage: limit
        }
      }
    });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching orders'
    });
  }
});

// @desc    Get order statistics (Admin only)
// @route   GET /api/orders/stats
// @access  Private/Admin
// router.get('/stats', authorize('admin'), async (req, res) => {
//   try {
//     const [
//       totalOrders,
//       totalRevenue,
//       pendingOrders,
//       completedOrders,
//       cancelledOrders
//     ] = await Promise.all([
//       prisma.order.count(),
//       prisma.order.aggregate({
//         where: {
//           orderStatus: {
//             in: ['delivered', 'completed']
//           }
//         },
//         _sum: {
//           totalAmount: true
//         }
//       }),
//       prisma.order.count({
//         where: { orderStatus: 'pending' }
//       }),
//       prisma.order.count({
//         where: { orderStatus: 'delivered' }
//       }),
//       prisma.order.count({
//         where: { orderStatus: 'cancelled' }
//       })
//     ]);

//     res.json({
//       success: true,
//       data: {
//         totalOrders,
//         totalRevenue: totalRevenue._sum.totalAmount || 0,
//         pendingOrders,
//         completedOrders,
//         cancelledOrders
//       }
//     });
//   } catch (error) {
//     console.error('Get order statistics error:', error);
//     res.status(500).json({
//       success: false,
//       error: 'Server error while fetching order statistics'
//     });
//   }
// });

router.get('/stats', authorize('admin'), async (req, res) => {
  try {
    const [
      totalOrders,
      totalRevenue,
      pendingOrders,
      completedOrders,
      cancelledOrders
    ] = await Promise.all([
      prisma.order.count(),
      prisma.order.aggregate({
        where: {
          orderStatus: {
            in: ['delivered'] // Remove 'completed', use only 'delivered'
          }
        },
        _sum: {
          totalAmount: true
        }
      }),
      prisma.order.count({
        where: { orderStatus: 'pending' }
      }),
      prisma.order.count({
        where: { orderStatus: 'delivered' }
      }),
      prisma.order.count({
        where: { orderStatus: 'cancelled' }
      })
    ]);

    res.json({
      success: true,
      data: {
        totalOrders,
        totalRevenue: totalRevenue._sum.totalAmount || 0,
        pendingOrders,
        completedOrders,
        cancelledOrders
      }
    });
  } catch (error) {
    console.error('Get order statistics error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching order statistics'
    });
  }
});

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: parseInt(req.params.id) },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true
          }
        },
        orderItems: {
          include: {
            product: {
              select: {
                id: true,
                title: true,
                mainImage: true,
                brand: true
              }
            }
          }
        },
        address: true
      }
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found'
      });
    }

    // Check if order belongs to user or user is admin
    if (order.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to view this order'
      });
    }

    res.json({
      success: true,
      data: {
        order
      }
    });
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching order'
    });
  }
});

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
router.post('/', [
  body('shippingAddress')
    .isObject()
    .withMessage('Shipping address is required'),
  body('paymentMethod')
    .isIn(['razorpay', 'cod', 'card', 'paypal', 'stripe'])
    .withMessage('Invalid payment method'),
  body('addressId')
    .optional()
    .isInt()
    .withMessage('Address ID must be a valid integer')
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

    const { shippingAddress, paymentMethod, addressId, notes } = req.body;

    // Get user cart
    const cartItems = await getUserCart(req.user.id);
    
    if (cartItems.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Cart is empty'
      });
    }

    // Calculate totals and validate stock
    let subtotal = 0;
    const orderItemsData = [];

    for (const cartItem of cartItems) {
      const product = cartItem.product;

  
      
      // Check size-specific stock availability
      const sizes = product.sizes || [];
      const sizeObj = sizes.find(s => s.size === cartItem.size);
      
 
      const itemTotal = parseFloat(cartItem.totalPrice);
      subtotal += itemTotal;

      orderItemsData.push({
        productId: product.id,
        title: product.title,
        price: product.price,
        quantity: cartItem.quantity,
        size: cartItem.size,
        color: cartItem.color,
        image: product.mainImage,
        total: itemTotal
      });
    }

    // Calculate tax and shipping
    const tax = subtotal * 0.18; // 18% GST
    const shippingCost = subtotal > 1000 ? 0 : 100; // Free shipping above ₹1000
    const totalAmount = subtotal + tax + shippingCost;

    // Generate unique order number
    let orderNumber;
    let orderExists = true;
    do {
      orderNumber = generateOrderNumber();
      const existingOrder = await prisma.order.findUnique({
        where: { orderNumber }
      });
      orderExists = !!existingOrder;
    } while (orderExists);

    // Create order with order items in a transaction
    const order = await prisma.$transaction(async (tx) => {
      // Create the order
      const newOrder = await tx.order.create({
        data: {
          orderNumber,
          userId: req.user.id,
          subtotal,
          tax,
          shippingCost,
          totalAmount,
          shippingAddress,
          paymentMethod,
          addressId,
          notes,
          orderStatus: 'pending',
          paymentStatus: paymentMethod === 'cod' ? 'pending' : 'pending'
        }
      });

      // Create order items
      for (const itemData of orderItemsData) {
        await tx.orderItem.create({
          data: {
            orderId: newOrder.id,
            ...itemData
          }
        });
      }

      // Update product stocks
      for (const cartItem of cartItems) {
        if (cartItem.size) {
          await updateProductStock(cartItem.productId, cartItem.size, cartItem.quantity, 'decrease');
        }
      }

      // Clear user cart
      await tx.cart.deleteMany({
        where: { userId: req.user.id }
      });

      return newOrder;
    });

    // Fetch the complete order with relations
    const completeOrder = await prisma.order.findUnique({
      where: { id: order.id },
      include: {
        orderItems: {
          include: {
            product: {
              select: {
                id: true,
                title: true,
                mainImage: true,
                brand: true
              }
            }
          }
        },
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        },
        address: true
      }
    });

    res.status(201).json({
      success: true,
      data: {
        order: completeOrder
      },
      message: 'Order created successfully'
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while creating order'
    });
  }
});

// @desc    Update order status (Admin only)
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
router.put('/:id/status', authorize('admin'), [
  body('orderStatus')
    .isIn(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'])
    .withMessage('Invalid order status'),
  body('paymentStatus')
    .optional()
    .isIn(['pending', 'completed', 'failed', 'refunded'])
    .withMessage('Invalid payment status')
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

    const { orderStatus, paymentStatus } = req.body;
    const orderId = parseInt(req.params.id);

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        orderItems: true
      }
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found'
      });
    }

    // Prepare update data
    const updateData = {
      orderStatus: orderStatus,
      updatedAt: new Date()
    };

    if (paymentStatus) {
      updateData.paymentStatus = paymentStatus;
    }

    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: updateData,
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        },
        orderItems: {
          include: {
            product: {
              select: {
                id: true,
                title: true,
                mainImage: true
              }
            }
          }
        }
      }
    });

    res.json({
      success: true,
      data: {
        order: updatedOrder
      },
      message: 'Order status updated successfully'
    });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while updating order status'
    });
  }
});

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
// @access  Private
router.put('/:id/cancel', async (req, res) => {
  try {
    const orderId = parseInt(req.params.id);

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        orderItems: true
      }
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found'
      });
    }

    // Check if order belongs to user or user is admin
    if (order.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to cancel this order'
      });
    }

    // Check if order can be cancelled
    if (order.orderStatus === 'delivered' || order.orderStatus === 'cancelled') {
      return res.status(400).json({
        success: false,
        error: 'Order cannot be cancelled'
      });
    }

    // Update order status and restore stock in transaction
    const updatedOrder = await prisma.$transaction(async (tx) => {
      // Update order status
      const cancelledOrder = await tx.order.update({
        where: { id: orderId },
        data: {
          orderStatus: 'cancelled',
          updatedAt: new Date()
        },
        include: {
          orderItems: true,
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

      // Restore product stock
      for (const item of order.orderItems) {
        if (item.size) {
          await updateProductStock(item.productId, item.size, item.quantity, 'increase');
        }
      }

      return cancelledOrder;
    });

    res.json({
      success: true,
      data: {
        order: updatedOrder
      },
      message: 'Order cancelled successfully'
    });
  } catch (error) {
    console.error('Cancel order error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while cancelling order'
    });
  }
});

// @desc    Get order by order number
// @route   GET /api/orders/number/:orderNumber
// @access  Private
router.get('/number/:orderNumber', async (req, res) => {
  try {
    const order = await prisma.order.findUnique({
      where: { orderNumber: req.params.orderNumber },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true
          }
        },
        orderItems: {
          include: {
            product: {
              select: {
                id: true,
                title: true,
                mainImage: true,
                brand: true
              }
            }
          }
        },
        address: true
      }
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found'
      });
    }

    // Check if order belongs to user or user is admin
    if (order.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to view this order'
      });
    }

    res.json({
      success: true,
      data: {
        order
      }
    });
  } catch (error) {
    console.error('Get order by number error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching order'
    });
  }
});



export default router;