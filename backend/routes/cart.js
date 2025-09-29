import express from 'express';
import { body, validationResult } from 'express-validator';
import { PrismaClient } from '@prisma/client';
import { protect } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

// All cart routes require authentication
router.use(protect);

// @desc    Get user cart
// @route   GET /api/cart
// @access  Private
router.get('/', async (req, res) => {
  try {
    const cartItems = await prisma.cart.findMany({
      where: { userId: req.user.id },
      include: {
        product: {
          select: {
            id: true,
            title: true,
            mainImage: true,
            price: true,
            originalPrice: true,
            discount: true,
            inStock: true,
            totalStock: true,
            sizes: true,
            colors: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    // Calculate total
    const total = cartItems.reduce((sum, item) => {
      return sum + (parseFloat(item.totalPrice) || parseFloat(item.price) * item.quantity);
    }, 0);

    res.json({
      success: true,
      data: {
        items: cartItems,
        total: total.toFixed(2)
      }
    });
  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching cart'
    });
  }
});

// @desc    Add item to cart
// @route   POST /api/cart
// @access  Private
router.post('/', [
  body('productId')
    .isInt({ min: 1 })
    .withMessage('Product ID must be a positive integer'),
  body('quantity')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Quantity must be at least 1'),
  body('size')
    .optional()
    .trim(),
  body('color')
    .optional()
    .trim()
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Invalid or missing fields in request',
        errors: errors.array()
      });
    }

    const { productId, quantity = 1, size, color } = req.body;

    // Check if product exists and is in stock
    const product = await prisma.product.findUnique({
      where: { id: productId }
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }

    if (!product.inStock) {
      return res.status(400).json({
        success: false,
        error: 'Product is out of stock'
      });
    }

    // Parse JSON fields
    const productSizes = Array.isArray(product.sizes) ? product.sizes : JSON.parse(product.sizes || '[]');
    const productColors = Array.isArray(product.colors) ? product.colors : JSON.parse(product.colors || '[]');

    // Use default size and color if not provided
    const selectedSize = size || (productSizes && productSizes[0] ? productSizes[0].size : 'M');
    const selectedColor = color || (productColors && productColors[0] ? productColors[0].name : 'Default');

    // Check if size is available (if sizes exist)
    if (productSizes && productSizes.length > 0) {
      const sizeObj = productSizes.find(s => s.size === selectedSize);
      if (!sizeObj || !sizeObj.available || sizeObj.stock < quantity) {
        return res.status(400).json({
          success: false,
          error: 'Selected size is not available or insufficient stock'
        });
      }
    }

    // Check if item already exists in cart
    const existingItem = await prisma.cart.findFirst({
      where: {
        userId: req.user.id,
        productId: productId,
        size: selectedSize
      }
    });
    
    if (existingItem) {
      // Update quantity
      const newQuantity = existingItem.quantity + quantity;
      
      // Check stock again for updated quantity
      if (productSizes && productSizes.length > 0) {
        const sizeObj = productSizes.find(s => s.size === selectedSize);
        if (sizeObj && sizeObj.stock < newQuantity) {
          return res.status(400).json({
            success: false,
            error: 'Insufficient stock for requested quantity'
          });
        }
      }
      
      const updatedItem = await prisma.cart.update({
        where: { id: existingItem.id },
        data: { 
          quantity: newQuantity,
          totalPrice: parseFloat(product.price) * newQuantity
        },
        include: {
          product: {
            select: {
              id: true,
              title: true,
              mainImage: true,
              price: true
            }
          }
        }
      });
      
      res.json({
        success: true,
        data: {
          item: updatedItem
        },
        message: 'Cart item updated successfully'
      });
    } else {
      // Add new item
      const cartItem = await prisma.cart.create({
        data: {
          userId: req.user.id,
          productId,
          quantity,
          size: selectedSize,
          color: selectedColor,
          price: product.price,
          totalPrice: parseFloat(product.price) * quantity
        },
        include: {
          product: {
            select: {
              id: true,
              title: true,
              mainImage: true,
              price: true
            }
          }
        }
      });

      res.status(201).json({
        success: true,
        data: {
          item: cartItem
        },
        message: 'Item added to cart successfully'
      });
    }
  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while adding item to cart'
    });
  }
});

// @desc    Update cart item quantity
// @route   PUT /api/cart/:id
// @access  Private
router.put('/:id', [
  body('quantity')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Quantity must be at least 1'),
  body('action')
    .optional()
    .isIn(['increment', 'decrement'])
    .withMessage('Action must be increment or decrement')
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

    const { quantity, action } = req.body;
    const cartItem = await prisma.cart.findUnique({
      where: { id: parseInt(req.params.id) },
      include: {
        product: true
      }
    });

    if (!cartItem) {
      return res.status(404).json({
        success: false,
        error: 'Cart item not found'
      });
    }

    // Check if cart item belongs to user
    if (cartItem.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to update this cart item'
      });
    }

    let newQuantity = quantity;
    
    // Handle action-based updates
    if (action) {
      if (action === 'increment') {
        newQuantity = cartItem.quantity + 1;
      } else if (action === 'decrement') {
        newQuantity = Math.max(1, cartItem.quantity - 1);
      }
    }

    // If no quantity or action provided, default to current quantity
    if (!quantity && !action) {
      newQuantity = cartItem.quantity;
    }

    // Check stock availability
    const productSizes = Array.isArray(cartItem.product.sizes) ? cartItem.product.sizes : JSON.parse(cartItem.product.sizes || '[]');
    if (productSizes && productSizes.length > 0) {
      const sizeObj = productSizes.find(s => s.size === cartItem.size);
      if (sizeObj && sizeObj.stock < newQuantity) {
        return res.status(400).json({
          success: false,
          error: 'Insufficient stock for requested quantity'
        });
      }
    }

    // Update quantity
    const updatedItem = await prisma.cart.update({
      where: { id: parseInt(req.params.id) },
      data: { 
        quantity: newQuantity,
        totalPrice: parseFloat(cartItem.product.price) * newQuantity
      },
      include: {
        product: {
          select: {
            id: true,
            title: true,
            mainImage: true,
            price: true
          }
        }
      }
    });

    res.json({
      success: true,
      data: {
        item: updatedItem
      },
      message: 'Cart item updated successfully'
    });
  } catch (error) {
    console.error('Update cart item error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while updating cart item'
    });
  }
});

// @desc    Remove item from cart
// @route   DELETE /api/cart/:id
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const cartItem = await prisma.cart.findUnique({
      where: { id: parseInt(req.params.id) }
    });

    if (!cartItem) {
      return res.status(404).json({
        success: false,
        error: 'Cart item not found'
      });
    }

    // Check if cart item belongs to user
    if (cartItem.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to remove this cart item'
      });
    }

    await prisma.cart.delete({
      where: { id: parseInt(req.params.id) }
    });

    res.json({
      success: true,
      message: 'Item removed from cart successfully'
    });
  } catch (error) {
    console.error('Remove cart item error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while removing cart item'
    });
  }
});

// @desc    Clear user cart
// @route   DELETE /api/cart
// @access  Private
router.delete('/', async (req, res) => {
  try {
    await prisma.cart.deleteMany({
      where: { userId: req.user.id }
    });

    res.json({
      success: true,
      message: 'Cart cleared successfully'
    });
  } catch (error) {
    console.error('Clear cart error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while clearing cart'
    });
  }
});

// @desc    Get cart count
// @route   GET /api/cart/count
// @access  Private
router.get('/count', async (req, res) => {
  try {
    const count = await prisma.cart.count({
      where: { userId: req.user.id }
    });

    res.json({
      success: true,
      data: {
        count
      }
    });
  } catch (error) {
    console.error('Get cart count error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching cart count'
    });
  }
});

// @desc    Get cart summary (total items and total price)
// @route   GET /api/cart/summary
// @access  Private
router.get('/summary', async (req, res) => {
  try {
    const cartItems = await prisma.cart.findMany({
      where: { userId: req.user.id }
    });

    const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cartItems.reduce((sum, item) => {
      return sum + (parseFloat(item.totalPrice) || parseFloat(item.price) * item.quantity);
    }, 0);

    res.json({
      success: true,
      data: {
        totalItems,
        totalPrice: totalPrice.toFixed(2)
      }
    });
  } catch (error) {
    console.error('Get cart summary error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching cart summary'
    });
  }
});

export default router;