import express from 'express';
import { body, validationResult } from 'express-validator';
import { PrismaClient } from '@prisma/client';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

// All admin routes require authentication and admin role
router.use(protect);
router.use(authorize('admin'));

// @desc    Get all products for admin
// @route   GET /api/admin/products
// @access  Private/Admin
router.get('/products', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const [products, totalCount] = await Promise.all([
      prisma.product.findMany({
        orderBy: { createdAt: 'desc' },
        skip: offset,
        take: limit
      }),
      prisma.product.count()
    ]);

    res.json({
      success: true,
      data: {
        products,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalCount / limit),
          totalItems: totalCount,
          itemsPerPage: limit
        }
      }
    });
  } catch (error) {
    console.error('Get admin products error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching products'
    });
  }
});

// @desc    Create new product
// @route   POST /api/admin/products
// @access  Private/Admin
router.post('/products', [
  body('title')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Title is required and must be between 1-200 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required'),
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  body('categoryName')
    .isIn(['men', 'women', 'baby', 'sports', 'functional', 'retro', 'running', 'basketball', 'classic', 'skate', 'casual', 'lifestyle'])
    .withMessage('Invalid category'),
  body('brand')
    .trim()
    .notEmpty()
    .withMessage('Brand is required'),
  body('manufacturedBy')
    .trim()
    .notEmpty()
    .withMessage('Manufacturer is required'),
  body('mainImage')
    .isURL()
    .withMessage('Main image must be a valid URL'),
  body('totalStock')
    .isInt({ min: 0 })
    .withMessage('Total stock must be a non-negative integer')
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

    // Parse JSON strings for array/object fields
    const jsonFields = ['colors', 'sizes', 'tags', 'features', 'specifications', 'images'];
    const parsedData = { ...req.body };
    jsonFields.forEach(field => {
      if (parsedData[field] && typeof parsedData[field] === 'string') {
        try {
          parsedData[field] = JSON.parse(parsedData[field]);
        } catch (error) {
          console.error(`Failed to parse ${field}:`, error);
        }
      }
    });


    const {
      title,
      description,
      price,
      originalPrice,
      discount = 0,
      categoryId,
      brand,
      manufacturedBy,
      mainImage,
      images = [],
      colors = [],
      sizes = [],
      totalStock,
      features = [],
      specifications = {},
      tags = [],
      isFeatured = false,
      isNewArrival = false,
      isOnSale = false,
      saleEndDate
    } = parsedData;

    // Create product
    const product = await prisma.product.create({
      data: {
        title,
        description,
        price: parseFloat(price),
        originalPrice: originalPrice ? parseFloat(originalPrice) : parseFloat(price),
        discount,
        categoryId,
        brand,
        manufacturedBy,
        mainImage,
        images,
        colors,
        sizes,
        totalStock,
        features,
        specifications,
        tags,
        isFeatured,
        isNewArrival,
        isOnSale,
        saleEndDate: saleEndDate ? new Date(saleEndDate) : null
      }
    });

    res.status(201).json({
      success: true,
      data: {
        product
      },
      message: 'Product created successfully'
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while creating product'
    });
  }
});

// @desc    Update product
// @route   PUT /api/admin/products/:id
// @access  Private/Admin
router.put('/products/:id', [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Title must be between 1-200 characters'),
  body('description')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Description cannot be empty'),
  body('price')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  body('categoryName')
    .optional()
    .isIn(['men', 'women', 'baby', 'sports', 'functional', 'retro', 'running', 'basketball', 'classic', 'skate', 'casual', 'lifestyle'])
    .withMessage('Invalid category'),
  body('totalStock')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Total stock must be a non-negative integer')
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

    const product = await prisma.product.findUnique({
      where: { id: parseInt(req.params.id) }
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }

    // Prepare update data, converting numeric fields
    const updateData = { ...req.body };
    if (updateData.price) updateData.price = parseFloat(updateData.price);
    if (updateData.originalPrice) updateData.originalPrice = parseFloat(updateData.originalPrice);
    if (updateData.saleEndDate) updateData.saleEndDate = new Date(updateData.saleEndDate);

    // Remove undefined values
    Object.keys(updateData).forEach(key => {
      if (updateData[key] === undefined) {
        delete updateData[key];
      }
    });
    // Parse JSON strings for array/object fields
    const jsonFields = ['colors', 'sizes', 'tags', 'features', 'specifications', 'images'];
    jsonFields.forEach(field => {
      if (updateData[field] && typeof updateData[field] === 'string') {
        try {
          updateData[field] = JSON.parse(updateData[field]);
        } catch (error) {
          console.error(`Failed to parse ${field}:`, error);
          // Keep original value if parsing fails
        }
      }
    });

    // Update product
    const updatedProduct = await prisma.product.update({
      where: { id: parseInt(req.params.id) },
      data: updateData
    });

    res.json({
      success: true,
      data: {
        product: updatedProduct
      },
      message: 'Product updated successfully'
    });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while updating product'
    });
  }
});

// @desc    Delete product
// @route   DELETE /api/admin/products/:id
// @access  Private/Admin
router.delete('/products/:id', async (req, res) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: parseInt(req.params.id) }
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }

    await prisma.product.delete({
      where: { id: parseInt(req.params.id) }
    });

    res.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while deleting product'
    });
  }
});

// @desc    Update product stock
// @route   PATCH /api/admin/products/:id/stock
// @access  Private/Admin
router.patch('/products/:id/stock', [
  body('totalStock')
    .isInt({ min: 0 })
    .withMessage('Total stock must be a non-negative integer'),
  body('sizes')
    .optional()
    .isArray()
    .withMessage('Sizes must be an array')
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

    const { totalStock, sizes } = req.body;
    const product = await prisma.product.findUnique({
      where: { id: parseInt(req.params.id) }
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }

    // Update stock
    const updateData = { totalStock };
    if (sizes) {
      updateData.sizes = sizes;
    }

    // Update inStock status based on totalStock
    updateData.inStock = totalStock > 0;

    const updatedProduct = await prisma.product.update({
      where: { id: parseInt(req.params.id) },
      data: updateData
    });

    res.json({
      success: true,
      data: {
        product: updatedProduct
      },
      message: 'Product stock updated successfully'
    });
  } catch (error) {
    console.error('Update product stock error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while updating product stock'
    });
  }
});

// @desc    Get product analytics
// @route   GET /api/admin/products/analytics
// @access  Private/Admin

router.get('/products/analytics', async (req, res) => {
  try {
    const [
      totalProducts,
      inStockProducts,
      outOfStockProducts,
      featuredProducts,
      productsByCategory,
      topViewedProducts
    ] = await Promise.all([
      prisma.product.count(),
      prisma.product.count({ where: { inStock: true } }),
      prisma.product.count({ where: { inStock: false } }),
      prisma.product.count({ where: { isFeatured: true } }),
      
      // Get products by category with category details
      prisma.category.findMany({
        include: {
          _count: {
            select: {
              products: true
            }
          }
        }
      }),
      
      // Get top viewed products
      prisma.product.findMany({
        orderBy: { views: 'desc' },
        take: 10,
        select: {
          id: true,
          title: true,
          views: true,
          soldCount: true
        }
      })
    ]);

    // Transform the category result to match expected format
    const formattedProductsByCategory = productsByCategory.map(category => ({
      categoryId: category.id,
      categoryName: category.title,
      count: category._count.products
    }));

    res.json({
      success: true,
      data: {
        summary: {
          totalProducts,
          inStockProducts,
          outOfStockProducts,
          featuredProducts
        },
        productsByCategory: formattedProductsByCategory,
        topViewedProducts
      }
    });
  } catch (error) {
    console.error('Get product analytics error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching analytics'
    });
  }
});

// @desc    Search products for admin
// @route   GET /api/admin/products/search
// @access  Private/Admin
router.get('/products/search', async (req, res) => {
  try {
    const { q, category, inStock, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    // Build where clause
    const where = {};

    if (q) {
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
        { brand: { contains: q, mode: 'insensitive' } }
      ];
    }

    if (category && category !== 'all') {
      where.categoryName = category;
    }

    if (inStock !== undefined) {
      where.inStock = inStock === 'true';
    }

    const [products, totalCount] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: offset,
        take: parseInt(limit)
      }),
      prisma.product.count({ where })
    ]);

    res.json({
      success: true,
      data: {
        products,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalCount / parseInt(limit)),
          totalItems: totalCount,
          itemsPerPage: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error('Search products error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while searching products'
    });
  }
});

export default router;