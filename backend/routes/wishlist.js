import express from 'express';
import { body, validationResult } from 'express-validator';
import { PrismaClient } from '@prisma/client';
import { protect } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

// All wishlist routes require authentication
router.use(protect);

// @desc    Get user wishlist
// @route   GET /api/wishlist
// @access  Private
router.get('/', async (req, res) => {
  try {
    const wishlistItems = await prisma.wishlist.findMany({
      where: { userId: req.user.id },
      include: {
        product: {
          select: {
            id: true,
            title: true,
            description: true,
            price: true,
            originalPrice: true,
            discount: true,
            mainImage: true,
            images: true,
            colors: true,
            sizes: true,
            rating: true,
            numReviews: true,
            inStock: true,
            brand: true,
            categoryId: true,
            isOnSale: true,
            saleEndDate: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({
      success: true,
      data: {
        items: wishlistItems
      }
    });
  } catch (error) {
    console.error('Get wishlist error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching wishlist'
    });
  }
});

// @desc    Add item to wishlist
// @route   POST /api/wishlist
// @access  Private
router.post('/', [
  body('productId')
    .isInt({ min: 1 })
    .withMessage('Product ID must be a positive integer')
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

    const { productId } = req.body;

    // Check if product exists
    const product = await prisma.product.findUnique({
      where: { id: productId }
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }

    // Check if item already exists in wishlist
    const existingItem = await prisma.wishlist.findUnique({
      where: {
        userId_productId: {
          userId: req.user.id,
          productId: productId
        }
      }
    });
    
    if (existingItem) {
      return res.status(400).json({
        success: false,
        error: 'Product already exists in wishlist'
      });
    }

    // Add to wishlist
    const wishlistItem = await prisma.wishlist.create({
      data: {
        userId: req.user.id,
        productId: productId
      },
      include: {
        product: {
          select: {
            id: true,
            title: true,
            price: true,
            mainImage: true,
            brand: true
          }
        }
      }
    });

    res.status(201).json({
      success: true,
      data: {
        item: wishlistItem
      },
      message: 'Item added to wishlist successfully'
    });
  } catch (error) {
    console.error('Add to wishlist error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while adding item to wishlist'
    });
  }
});

// @desc    Remove item from wishlist
// @route   DELETE /api/wishlist/:id
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const wishlistItemId = parseInt(req.params.id);

    // Find the wishlist item and verify ownership
    const wishlistItem = await prisma.wishlist.findUnique({
      where: { id: wishlistItemId }
    });

    if (!wishlistItem) {
      return res.status(404).json({
        success: false,
        error: 'Wishlist item not found'
      });
    }

    // Check if wishlist item belongs to user
    if (wishlistItem.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to remove this wishlist item'
      });
    }

    // Remove from wishlist
    await prisma.wishlist.delete({
      where: { id: wishlistItemId }
    });

    res.json({
      success: true,
      message: 'Item removed from wishlist successfully'
    });
  } catch (error) {
    console.error('Remove wishlist item error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while removing wishlist item'
    });
  }
});

// @desc    Remove item from wishlist by product ID
// @route   DELETE /api/wishlist/product/:productId
// @access  Private
router.delete('/product/:productId', async (req, res) => {
  try {
    const productId = parseInt(req.params.productId);

    // Find and remove the wishlist item
    const wishlistItem = await prisma.wishlist.findUnique({
      where: {
        userId_productId: {
          userId: req.user.id,
          productId: productId
        }
      }
    });

    if (!wishlistItem) {
      return res.status(404).json({
        success: false,
        error: 'Product not found in wishlist'
      });
    }

    await prisma.wishlist.delete({
      where: {
        userId_productId: {
          userId: req.user.id,
          productId: productId
        }
      }
    });

    res.json({
      success: true,
      message: 'Item removed from wishlist successfully'
    });
  } catch (error) {
    console.error('Remove wishlist item by product error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while removing wishlist item'
    });
  }
});

// @desc    Check if product is in wishlist
// @route   GET /api/wishlist/check/:productId
// @access  Private
router.get('/check/:productId', async (req, res) => {
  try {
    const productId = parseInt(req.params.productId);

    const wishlistItem = await prisma.wishlist.findUnique({
      where: {
        userId_productId: {
          userId: req.user.id,
          productId: productId
        }
      }
    });

    res.json({
      success: true,
      data: {
        isInWishlist: !!wishlistItem,
        wishlistId: wishlistItem?.id || null
      }
    });
  } catch (error) {
    console.error('Check wishlist error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while checking wishlist'
    });
  }
});

// @desc    Get wishlist count
// @route   GET /api/wishlist/count
// @access  Private
router.get('/count', async (req, res) => {
  try {
    const count = await prisma.wishlist.count({
      where: { userId: req.user.id }
    });

    res.json({
      success: true,
      data: {
        count
      }
    });
  } catch (error) {
    console.error('Get wishlist count error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching wishlist count'
    });
  }
});

// @desc    Clear entire wishlist
// @route   DELETE /api/wishlist/clear
// @access  Private
router.delete('/clear', async (req, res) => {
  try {
    const deletedItems = await prisma.wishlist.deleteMany({
      where: { userId: req.user.id }
    });

    res.json({
      success: true,
      data: {
        deletedCount: deletedItems.count
      },
      message: 'Wishlist cleared successfully'
    });
  } catch (error) {
    console.error('Clear wishlist error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while clearing wishlist'
    });
  }
});

// @desc    Toggle product in wishlist (add if not exists, remove if exists)
// @route   POST /api/wishlist/toggle
// @access  Private
router.post('/toggle', [
  body('productId')
    .isInt({ min: 1 })
    .withMessage('Product ID must be a positive integer')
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

    const { productId } = req.body;

    // Check if product exists
    const product = await prisma.product.findUnique({
      where: { id: productId }
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }

    // Check if item exists in wishlist
    const existingItem = await prisma.wishlist.findUnique({
      where: {
        userId_productId: {
          userId: req.user.id,
          productId: productId
        }
      }
    });

    if (existingItem) {
      // Remove from wishlist
      await prisma.wishlist.delete({
        where: {
          userId_productId: {
            userId: req.user.id,
            productId: productId
          }
        }
      });

      res.json({
        success: true,
        data: {
          action: 'removed',
          isInWishlist: false
        },
        message: 'Item removed from wishlist'
      });
    } else {
      // Add to wishlist
      const wishlistItem = await prisma.wishlist.create({
        data: {
          userId: req.user.id,
          productId: productId
        }
      });

      res.json({
        success: true,
        data: {
          action: 'added',
          isInWishlist: true,
          wishlistId: wishlistItem.id
        },
        message: 'Item added to wishlist'
      });
    }
  } catch (error) {
    console.error('Toggle wishlist error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while toggling wishlist item'
    });
  }
});

export default router;