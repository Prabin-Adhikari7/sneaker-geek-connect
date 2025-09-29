import express from 'express';
import { query, body, validationResult } from 'express-validator';
import { PrismaClient } from '@prisma/client';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

// @desc    Get all categories (hierarchical structure)
// @route   GET /api/categories
// @access  Public
router.get('/', async (req, res) => {
  try {
    // Get all parent categories with their children
    const categories = await prisma.category.findMany({
      where: { parentId: null }, // Only root categories
      include: {
        children: {
          include: {
            _count: {
              select: { products: true }
            }
          },
          orderBy: { title: 'asc' }
        },
        _count: {
          select: { products: true }
        }
      },
      orderBy: { title: 'asc' }
    });

    res.json({
      success: true,
      data: {
        categories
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

// @desc    Get all categories (flat structure)
// @route   GET /api/categories/flat
// @access  Public
router.get('/flat', async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      include: {
        parent: {
          select: {
            id: true,
            title: true
          }
        },
        _count: {
          select: { 
            products: true,
            children: true 
          }
        }
      },
      orderBy: [
        { parentId: 'asc' },
        { title: 'asc' }
      ]
    });

    res.json({
      success: true,
      data: {
        categories
      }
    });
  } catch (error) {
    console.error('Get flat categories error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching categories'
    });
  }
});

// @desc    Get parent categories only
// @route   GET /api/categories/parents
// @access  Public
router.get('/parents', async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      where: { parentId: null },
      include: {
        _count: {
          select: { 
            products: true,
            children: true 
          }
        }
      },
      orderBy: { title: 'asc' }
    });

    res.json({
      success: true,
      data: {
        categories
      }
    });
  } catch (error) {
    console.error('Get parent categories error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching parent categories'
    });
  }
});

// @desc    Get subcategories by parent ID
// @route   GET /api/categories/parent/:parentId/children
// @access  Public
router.get('/parent/:parentId/children', async (req, res) => {
  try {
    const parentId = parseInt(req.params.parentId);

    // Check if parent exists
    const parent = await prisma.category.findUnique({
      where: { id: parentId }
    });

    if (!parent) {
      return res.status(404).json({
        success: false,
        error: 'Parent category not found'
      });
    }

    const subcategories = await prisma.category.findMany({
      where: { parentId },
      include: {
        _count: {
          select: { products: true }
        }
      },
      orderBy: { title: 'asc' }
    });

    res.json({
      success: true,
      data: {
        parent,
        subcategories
      }
    });
  } catch (error) {
    console.error('Get subcategories error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching subcategories'
    });
  }
});

// @desc    Get single category with details
// @route   GET /api/categories/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const categoryId = parseInt(req.params.id);

    const category = await prisma.category.findUnique({
      where: { id: categoryId },
      include: {
        parent: {
          select: {
            id: true,
            title: true
          }
        },
        children: {
          include: {
            _count: {
              select: { products: true }
            }
          },
          orderBy: { title: 'asc' }
        },
        _count: {
          select: { 
            products: true,
            children: true 
          }
        }
      }
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        error: 'Category not found'
      });
    }

    res.json({
      success: true,
      data: {
        category
      }
    });
  } catch (error) {
    console.error('Get category error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching category'
    });
  }
});

// @desc    Create a new category
// @route   POST /api/categories
// @access  Private (admin)
router.post('/', protect, authorize('admin'), [
  body('title')
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ max: 100 })
    .withMessage('Title must be under 100 characters'),
  body('description')
    .optional()
    .trim(),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { title, description, parentId } = req.body;

    // If parentId is provided, verify the parent exists
    if (parentId) {
      const parent = await prisma.category.findUnique({
        where: { id: parseInt(parentId) }
      });

      if (!parent) {
        return res.status(400).json({
          success: false,
          error: 'Parent category not found'
        });
      }

      // Check if parent already has children (to maintain 2-level hierarchy)
      if (parent.parentId !== null) {
        return res.status(400).json({
          success: false,
          error: 'Cannot create subcategory under a subcategory. Only 2-level hierarchy is allowed.'
        });
      }
    }

    // Check if title already exists under the same parent
    const existingCategory = await prisma.category.findFirst({
      where: {
        title: title.trim(),
        parentId: parentId ? parseInt(parentId) : null
      }
    });

    if (existingCategory) {
      return res.status(400).json({
        success: false,
        error: 'Category with this title already exists under the same parent'
      });
    }

    const category = await prisma.category.create({
      data: {
        title: title.trim(),
        description: description?.trim() || null,
        parentId: parentId ? parseInt(parentId) : null
      },
      include: {
        parent: {
          select: {
            id: true,
            title: true
          }
        },
        _count: {
          select: { 
            products: true,
            children: true 
          }
        }
      }
    });

    res.status(201).json({
      success: true,
      data: {
        category
      }
    });
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while creating category'
    });
  }
});

// @desc    Update a category
// @route   PUT /api/categories/:id
// @access  Private (admin)
router.put('/:id', protect, authorize('admin'), [
  body('title')
    .optional()
    .isLength({ min: 1, max: 100 })
    .withMessage('Title must be between 1 and 100 characters'),
  body('description')
    .optional()
    .trim(),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const categoryId = parseInt(req.params.id);
    const { title, description, parentId } = req.body;

    // Check if category exists
    const existingCategory = await prisma.category.findUnique({
      where: { id: categoryId },
      include: {
        children: true
      }
    });

    if (!existingCategory) {
      return res.status(404).json({
        success: false,
        error: 'Category not found'
      });
    }

    // If parentId is being updated
    if (parentId !== undefined) {
      if (parentId) {
        // Check if new parent exists
        const newParent = await prisma.category.findUnique({
          where: { id: parseInt(parentId) }
        });

        if (!newParent) {
          return res.status(400).json({
            success: false,
            error: 'New parent category not found'
          });
        }

        // Prevent making a category its own parent or child
        if (parseInt(parentId) === categoryId) {
          return res.status(400).json({
            success: false,
            error: 'Category cannot be its own parent'
          });
        }

        // Prevent circular reference (making parent a child of its child)
        if (newParent.parentId === categoryId) {
          return res.status(400).json({
            success: false,
            error: 'Cannot create circular reference'
          });
        }

        // If the category has children and we're trying to make it a subcategory
        if (existingCategory.children.length > 0 && newParent.parentId !== null) {
          return res.status(400).json({
            success: false,
            error: 'Cannot make a parent category a subcategory when it has children'
          });
        }

        // Maintain 2-level hierarchy
        if (newParent.parentId !== null) {
          return res.status(400).json({
            success: false,
            error: 'Cannot create subcategory under a subcategory. Only 2-level hierarchy is allowed.'
          });
        }
      }
    }

    // Check for duplicate title under the same parent (if title or parentId is being updated)
    if (title || parentId !== undefined) {
      const newTitle = title?.trim() || existingCategory.title;
      const newParentId = parentId !== undefined ? (parentId ? parseInt(parentId) : null) : existingCategory.parentId;

      const duplicateCheck = await prisma.category.findFirst({
        where: {
          title: newTitle,
          parentId: newParentId,
          id: { not: categoryId }
        }
      });

      if (duplicateCheck) {
        return res.status(400).json({
          success: false,
          error: 'Category with this title already exists under the same parent'
        });
      }
    }

    // Build update data
    const updateData = {};
    if (title) updateData.title = title.trim();
    if (description !== undefined) updateData.description = description?.trim() || null;
    if (parentId !== undefined) updateData.parentId = parentId ? parseInt(parentId) : null;

    const updatedCategory = await prisma.category.update({
      where: { id: categoryId },
      data: updateData,
      include: {
        parent: {
          select: {
            id: true,
            title: true
          }
        },
        children: {
          include: {
            _count: {
              select: { products: true }
            }
          },
          orderBy: { title: 'asc' }
        },
        _count: {
          select: { 
            products: true,
            children: true 
          }
        }
      }
    });

    res.json({
      success: true,
      data: {
        category: updatedCategory
      }
    });
  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while updating category'
    });
  }
});

// @desc    Delete a category
// @route   DELETE /api/categories/:id
// @access  Private (admin)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const categoryId = parseInt(req.params.id);

    // Check if category exists
    const category = await prisma.category.findUnique({
      where: { id: categoryId },
      include: {
        children: true,
        _count: {
          select: { products: true }
        }
      }
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        error: 'Category not found'
      });
    }

    // Check if category has products
    if (category._count.products > 0) {
      return res.status(400).json({
        success: false,
        error: `Cannot delete category. It has ${category._count.products} products assigned to it. Please reassign or remove the products first.`
      });
    }

    // Check if category has children
    if (category.children.length > 0) {
      return res.status(400).json({
        success: false,
        error: `Cannot delete category. It has ${category.children.length} subcategories. Please delete or reassign the subcategories first.`
      });
    }

    await prisma.category.delete({
      where: { id: categoryId }
    });

    res.json({
      success: true,
      message: 'Category deleted successfully'
    });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while deleting category'
    });
  }
});

// @desc    Get category statistics
// @route   GET /api/categories/stats
// @access  Private (admin)
router.get('/stats', protect, authorize('admin'), async (req, res) => {
  try {
    const stats = await prisma.$transaction(async (tx) => {
      const totalCategories = await tx.category.count();
      const parentCategories = await tx.category.count({ where: { parentId: null } });
      const subcategories = await tx.category.count({ where: { parentId: { not: null } } });
      
      const categoriesWithProducts = await tx.category.findMany({
        include: {
          _count: {
            select: { products: true }
          }
        }
      });

      const totalProducts = categoriesWithProducts.reduce((sum, cat) => sum + cat._count.products, 0);
      const categoriesWithoutProducts = categoriesWithProducts.filter(cat => cat._count.products === 0).length;

      return {
        totalCategories,
        parentCategories,
        subcategories,
        totalProducts,
        categoriesWithoutProducts
      };
    });

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Get category stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching category statistics'
    });
  }
});

export default router;