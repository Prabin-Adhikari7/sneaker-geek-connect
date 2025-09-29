import express from 'express';
import { query, body, validationResult } from 'express-validator';
import { PrismaClient } from '@prisma/client';
import { protect, authorize } from '../middleware/auth.js';
import multer from 'multer';
import path from 'path';

const router = express.Router();
const prisma = new PrismaClient();

// Multer setup for image upload
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/'); // Make sure this folder exists
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// Utility function to parse JSON fields safely
const parseJsonField = (value, fallback = null) => {
  if (typeof value === 'string') {
    try {
      return JSON.parse(value);
    } catch {
      return fallback;
    }
  }
  return value || fallback;
};

// Utility function for product search with filtering
const searchProducts = async (searchQuery, options = {}) => {
  const {
    categoryId,
    brand,
    minPrice,
    maxPrice,
    rating,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    page = 1,
    limit = 12
  } = options;

  const skip = (page - 1) * limit;
  let whereClause = { inStock: true };
  let orderBy = {};

  // Build where clause
  if (categoryId) whereClause.categoryId = parseInt(categoryId);
  if (brand) whereClause.brand = brand;

  if (minPrice || maxPrice) {
    whereClause.price = {};
    if (minPrice) whereClause.price.gte = minPrice;
    if (maxPrice) whereClause.price.lte = maxPrice;
  }

  if (rating) {
    whereClause.rating = { gte: rating };
  }

  if (searchQuery) {
    whereClause.OR = [
      { title: { contains: searchQuery, mode: 'insensitive' } },
      { description: { contains: searchQuery, mode: 'insensitive' } },
      { brand: { contains: searchQuery, mode: 'insensitive' } }
    ];
  }

  // Build order clause
  orderBy[sortBy] = sortOrder.toLowerCase();

  const [products, totalCount] = await prisma.$transaction([
    prisma.product.findMany({
      where: whereClause,
      orderBy,
      skip,
      take: limit,
      include: {
        reviews: {
          select: {
            id: true,
            rating: true
          }
        }
      }
    }),
    prisma.product.count({ where: whereClause })
  ]);

  return {
    rows: products,
    count: totalCount
  };
};

// Move specific routes before parameterized routes to avoid conflicts

// @desc    Get featured products
// @route   GET /api/products/featured
// @access  Public
router.get('/featured', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const products = await prisma.product.findMany({
      where: {
        isFeatured: true,
        inStock: true
      },
      orderBy: { createdAt: 'desc' },
      take: limit
    });

    res.json({
      success: true,
      data: {
        products
      }
    });
  } catch (error) {
    console.error('Get featured products error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching featured products'
    });
  }
});

// @desc    Get new arrivals
// @route   GET /api/products/new-arrivals
// @access  Public
router.get('/new-arrivals', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const products = await prisma.product.findMany({
      where: {
        isNewArrival: true,
        inStock: true
      },
      orderBy: { createdAt: 'desc' },
      take: limit
    });

    res.json({
      success: true,
      data: {
        products
      }
    });
  } catch (error) {
    console.error('Get new arrivals error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching new arrivals'
    });
  }
});

// @desc    Get sale products
// @route   GET /api/products/sale
// @access  Public
router.get('/sale', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const products = await prisma.product.findMany({
      where: {
        isOnSale: true,
        inStock: true
      },
      orderBy: { discount: 'desc' },
      take: limit
    });

    res.json({
      success: true,
      data: {
        products
      }
    });
  } catch (error) {
    console.error('Get sale products error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching sale products'
    });
  }
});

// @desc    Get all brands
// @route   GET /api/products/brands
// @access  Public
router.get('/brands', async (req, res) => {
  try {
    const brands = await prisma.product.findMany({
      where: { inStock: true },
      select: { brand: true },
      distinct: ['brand'],
      orderBy: { brand: 'asc' }
    });

    res.json({
      success: true,
      data: {
        brands: brands.map(item => item.brand)
      }
    });
  } catch (error) {
    console.error('Get brands error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching brands'
    });
  }
});

// @desc    Get all categories
// @route   GET /api/products/categories
// @access  Public
router.get('/categories', async (req, res) => {
  try {
    const categories = await prisma.product.findMany({
      where: { inStock: true },
      select: { categoryName: true },
      distinct: ['categoryName'],
      orderBy: { categoryName: 'asc' }
    });

    res.json({
      success: true,
      data: {
        categories: categories.map(item => item.categoryName)
      }
    });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching categories'
    });
  }
});

// @desc    Get products by category
// @route   GET /api/products/category/:category
// @access  Public
router.get('/category/:category', [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { category } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    const [products, totalCount] = await prisma.$transaction([
      prisma.product.findMany({
        where: {
          categoryName: category,
          inStock: true
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.product.count({
        where: {
          categoryName: category,
          inStock: true
        }
      })
    ]);

    res.json({
      success: true,
      data: {
        products,
        category,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalCount / limit),
          totalItems: totalCount,
          itemsPerPage: limit
        }
      }
    });
  } catch (error) {
    console.error('Get products by category error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching products by category'
    });
  }
});

// @desc    Get products by brand
// @route   GET /api/products/brand/:brand
// @access  Public
router.get('/brand/:brand', [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { brand } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    const [products, totalCount] = await prisma.$transaction([
      prisma.product.findMany({
        where: {
          brand,
          inStock: true
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.product.count({
        where: {
          brand,
          inStock: true
        }
      })
    ]);

    res.json({
      success: true,
      data: {
        products,
        brand,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalCount / limit),
          totalItems: totalCount,
          itemsPerPage: limit
        }
      }
    });
  } catch (error) {
    console.error('Get products by brand error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching products by brand'
    });
  }
});

// @desc    Create a new product
// @route   POST /api/products
// @access  Private (admin)
router.post('/', protect, authorize('admin'), upload.single('mainImage'), [
  body('title').notEmpty().isLength({ max: 200 }).withMessage('Title is required and must be under 200 characters'),
  body('description').notEmpty().withMessage('Description is required'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('categoryId').optional().isInt({ min: 1 }).withMessage('Category ID must be a valid integer'),
  body('brand').notEmpty().withMessage('Brand is required'),
  body('manufacturedBy').notEmpty().withMessage('Manufacturer is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const {
      title, description, price, originalPrice, discount, categoryId,
      manufacturedBy, brand, colors, sizes, tags, features,
      specifications, isFeatured, isNewArrival, isOnSale, saleEndDate, totalStock
    } = req.body;

    const mainImage = req.file ? req.file.filename : null;


    const product = await prisma.product.create({
      data: {
        title,
        description,
        price: parseFloat(price),
        originalPrice: originalPrice ? parseFloat(originalPrice) : null,
        discount: discount ? parseInt(discount) : 0,
        categoryId: categoryId ? parseInt(categoryId) : null,
        manufacturedBy,
        brand,
        mainImage,
        colors: parseJsonField(colors, []),
        sizes: parseJsonField(sizes, []),
        tags: parseJsonField(tags, []),
        features: parseJsonField(features, []),
        specifications: parseJsonField(specifications, {}),
        isFeatured: isFeatured === 'true' || isFeatured === true,
        isNewArrival: isNewArrival === 'true' || isNewArrival === true,
        isOnSale: isOnSale === 'true' || isOnSale === true,
        saleEndDate: saleEndDate ? new Date(saleEndDate) : null,
        totalStock: totalStock ? parseInt(totalStock) : 0,
        inStock: totalStock > 0
      }
    });

    res.status(201).json({
      success: true,
      data: { product }
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Server error while creating product'
    });
  }
});

// @desc    Get all products with filtering and pagination
// @route   GET /api/products
// @access  Public
router.get('/', [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
  query('search').optional().trim(),
  query('categoryId').optional().isInt({ min: 1 }).withMessage('Category ID must be a valid integer'),
  query('brand').optional().trim(),
  query('minPrice').optional().isFloat({ min: 0 }).withMessage('Min price must be a positive number'),
  query('maxPrice').optional().isFloat({ min: 0 }).withMessage('Max price must be a positive number'),
  query('rating').optional().isFloat({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  query('sortBy').optional().isIn(['price', 'rating', 'createdAt', 'title']).withMessage('Invalid sort field'),
  query('sortOrder').optional().isIn(['ASC', 'DESC', 'asc', 'desc']).withMessage('Sort order must be ASC or DESC')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const {
      page = 1,
      limit = 12,
      search,
      categoryId,
      brand,
      minPrice,
      maxPrice,
      rating,
      sortBy = 'createdAt',
      sortOrder = 'DESC'
    } = req.query;

    const options = {
      categoryId,
      brand,
      minPrice: minPrice ? parseFloat(minPrice) : undefined,
      maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
      rating: rating ? parseFloat(rating) : undefined,
      sortBy,
      sortOrder: sortOrder.toLowerCase(),
      page: parseInt(page),
      limit: parseInt(limit)
    };

    const result = await searchProducts(search, options);

    res.json({
      success: true,
      data: {
        products: result.rows,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(result.count / limit),
          totalItems: result.count,
          itemsPerPage: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching products'
    });
  }
});

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const productId = parseInt(req.params.id);

    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: {
        reviews: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                avatar: true
              }
            }
          },
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }

    // Increment views
    await prisma.product.update({
      where: { id: productId },
      data: { views: product.views + 1 }
    });

    res.json({
      success: true,
      data: {
        product
      }
    });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching product'
    });
  }
});

// @desc    Add a review to a product
// @route   POST /api/products/:id/reviews
// @access  Private (user)
router.post('/:id/reviews', protect, [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { rating, comment } = req.body;
    const productId = parseInt(req.params.id);
    const userId = req.user.id;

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

    // Check if user already reviewed
    const existingReview = await prisma.review.findFirst({
      where: {
        productId,
        userId
      }
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        error: 'You have already reviewed this product'
      });
    }

    // Create review and update product rating in transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create the review
      const review = await tx.review.create({
        data: {
          productId,
          userId,
          rating: parseInt(rating),
          comment
        },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              avatar: true
            }
          }
        }
      });

      // Calculate new average rating
      const reviewStats = await tx.review.aggregate({
        where: { productId },
        _avg: {
          rating: true
        },
        _count: {
          rating: true
        }
      });

      // Update product with new rating and review count
      await tx.product.update({
        where: { id: productId },
        data: {
          rating: reviewStats._avg.rating || 0,
          numReviews: reviewStats._count.rating
        }
      });

      return review;
    });

    res.status(201).json({
      success: true,
      data: { review: result }
    });
  } catch (error) {
    console.error('Add review error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while adding review'
    });
  }
});

// @desc    Get all reviews for a product
// @route   GET /api/products/:id/reviews
// @access  Public
router.get('/:id/reviews', async (req, res) => {
  try {
    const productId = parseInt(req.params.id);
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [reviews, totalCount] = await prisma.$transaction([
      prisma.review.findMany({
        where: { productId },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              avatar: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.review.count({ where: { productId } })
    ]);

    res.json({
      success: true,
      data: {
        reviews,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalCount / limit),
          totalItems: totalCount,
          itemsPerPage: limit
        }
      }
    });
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching reviews'
    });
  }
});

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private (admin)
router.put('/:id', protect, authorize('admin'), upload.single('mainImage'), async (req, res) => {
  try {
    const productId = parseInt(req.params.id);

    const product = await prisma.product.findUnique({
      where: { id: productId }
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }

    const {
      title, description, price, originalPrice, discount,categoryId, manufacturedBy, brand, colors, sizes, tags, features,
      specifications, isFeatured, isNewArrival, isOnSale, saleEndDate, totalStock
    } = req.body;



    const updateData = {};

    // Only update fields that are provided
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (price !== undefined) updateData.price = parseFloat(price);
    if (originalPrice !== undefined) updateData.originalPrice = originalPrice ? parseFloat(originalPrice) : null;
    if (discount !== undefined) updateData.discount = parseInt(discount) || 0;
    if (categoryId !== undefined) updateData.categoryId = parseInt(categoryId) || null;
    if (manufacturedBy !== undefined) updateData.manufacturedBy = manufacturedBy;
    if (brand !== undefined) updateData.brand = brand;
    if (colors !== undefined) updateData.colors = parseJsonField(colors, product.colors);
    if (sizes !== undefined) updateData.sizes = parseJsonField(sizes, product.sizes);
    if (tags !== undefined) updateData.tags = parseJsonField(tags, product.tags);
    if (features !== undefined) updateData.features = parseJsonField(features, product.features);
    if (specifications !== undefined) updateData.specifications = parseJsonField(specifications, product.specifications);
    if (isFeatured !== undefined) updateData.isFeatured = isFeatured === 'true' || isFeatured === true;
    if (isNewArrival !== undefined) updateData.isNewArrival = isNewArrival === 'true' || isNewArrival === true;
    if (isOnSale !== undefined) updateData.isOnSale = isOnSale === 'true' || isOnSale === true;
    if (saleEndDate !== undefined) updateData.saleEndDate = saleEndDate ? new Date(saleEndDate) : null;
    if (totalStock !== undefined) {
      updateData.totalStock = parseInt(totalStock);
      updateData.inStock = parseInt(totalStock) > 0;
    }
    if (req.file) {
      updateData.mainImage = req.file.filename;
    }

    const updatedProduct = await prisma.product.update({
      where: { id: productId },
      data: updateData
    });

    res.json({
      success: true,
      data: { product: updatedProduct }
    });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while updating product'
    });
  }
});

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private (admin)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const productId = parseInt(req.params.id);

    const product = await prisma.product.findUnique({
      where: { id: productId }
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }

    await prisma.product.delete({
      where: { id: productId }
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

export default router;