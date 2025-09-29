import express from 'express';
import { body, validationResult } from 'express-validator';
import { PrismaClient } from '@prisma/client';
import { protect } from '../middleware/auth.js';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const router = express.Router();
const prisma = new PrismaClient();

// Multer setup for image upload
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = 'uploads/forum/';
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'forum-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  // Accept only image files
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

// @desc    Create a new forum post
// @route   POST /api/forum/posts
// @access  Private
router.post('/posts', protect, upload.single('image'), [
  body('content')
    .trim()
    .isLength({ min: 1, max: 2000 })
    .withMessage('Content must be between 1 and 2000 characters')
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

    const { content } = req.body;
    const image = req.file ? req.file.filename : null;

    const post = await prisma.forumPost.create({
      data: {
        userId: req.user.id,
        content,
        image
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            avatar: true
          }
        },
        _count: {
          select: {
            comments: true,
            likes: true
          }
        }
      }
    });

    res.status(201).json({
      success: true,
      data: { post },
      message: 'Forum post created successfully'
    });
  } catch (error) {
    console.error('Create forum post error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while creating forum post'
    });
  }
});

// @desc    Get all forum posts with pagination
// @route   GET /api/forum/posts
// @access  Public
router.get('/posts', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [posts, totalCount] = await prisma.$transaction([
      prisma.forumPost.findMany({
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              avatar: true
            }
          },
          _count: {
            select: {
              comments: true,
              likes: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.forumPost.count()
    ]);

    res.json({
      success: true,
      data: {
        posts,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalCount / limit),
          totalItems: totalCount,
          itemsPerPage: limit
        }
      }
    });
  } catch (error) {
    console.error('Get forum posts error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching forum posts'
    });
  }
});

// @desc    Get a single forum post
// @route   GET /api/forum/posts/:id
// @access  Public
router.get('/posts/:id', async (req, res) => {
  try {
    const postId = parseInt(req.params.id);

    const post = await prisma.forumPost.findUnique({
      where: { id: postId },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            avatar: true
          }
        },
        comments: {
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
          orderBy: { createdAt: 'asc' }
        },
        likes: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true
              }
            }
          }
        },
        _count: {
          select: {
            comments: true,
            likes: true
          }
        }
      }
    });

    if (!post) {
      return res.status(404).json({
        success: false,
        error: 'Forum post not found'
      });
    }

    res.json({
      success: true,
      data: { post }
    });
  } catch (error) {
    console.error('Get forum post error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching forum post'
    });
  }
});

// @desc    Update a forum post
// @route   PUT /api/forum/posts/:id
// @access  Private
router.put('/posts/:id', protect, upload.single('image'), [
  body('content')
    .optional()
    .trim()
    .isLength({ min: 1, max: 2000 })
    .withMessage('Content must be between 1 and 2000 characters')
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

    const postId = parseInt(req.params.id);
    const { content } = req.body;

    const existingPost = await prisma.forumPost.findUnique({
      where: { id: postId }
    });

    if (!existingPost) {
      return res.status(404).json({
        success: false,
        error: 'Forum post not found'
      });
    }

    if (existingPost.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to update this post'
      });
    }

    const updateData = {};
    if (content) updateData.content = content;
    if (req.file) updateData.image = req.file.filename;

    const updatedPost = await prisma.forumPost.update({
      where: { id: postId },
      data: {
        ...updateData,
        updatedAt: new Date()
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            avatar: true
          }
        },
        _count: {
          select: {
            comments: true,
            likes: true
          }
        }
      }
    });

    res.json({
      success: true,
      data: { post: updatedPost },
      message: 'Forum post updated successfully'
    });
  } catch (error) {
    console.error('Update forum post error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while updating forum post'
    });
  }
});

// @desc    Delete a forum post
// @route   DELETE /api/forum/posts/:id
// @access  Private
router.delete('/posts/:id', protect, async (req, res) => {
  try {
    const postId = parseInt(req.params.id);

    const existingPost = await prisma.forumPost.findUnique({
      where: { id: postId }
    });

    if (!existingPost) {
      return res.status(404).json({
        success: false,
        error: 'Forum post not found'
      });
    }

    if (existingPost.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to delete this post'
      });
    }

    // Delete the post (comments and likes will be deleted due to cascade)
    await prisma.forumPost.delete({
      where: { id: postId }
    });

    // Clean up image file if exists
    if (existingPost.image) {
      const imagePath = path.join('uploads/forum/', existingPost.image);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    res.json({
      success: true,
      message: 'Forum post deleted successfully'
    });
  } catch (error) {
    console.error('Delete forum post error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while deleting forum post'
    });
  }
});

// @desc    Add a comment to a post
// @route   POST /api/forum/posts/:id/comments
// @access  Private
router.post('/posts/:id/comments', protect, [
  body('comment')
    .trim()
    .isLength({ min: 1, max: 500 })
    .withMessage('Comment must be between 1 and 500 characters')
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

    const postId = parseInt(req.params.id);
    const { comment } = req.body;

    // Verify post exists
    const post = await prisma.forumPost.findUnique({
      where: { id: postId }
    });

    if (!post) {
      return res.status(404).json({
        success: false,
        error: 'Forum post not found'
      });
    }

    const newComment = await prisma.forumComment.create({
      data: {
        postId,
        userId: req.user.id,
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

    res.status(201).json({
      success: true,
      data: { comment: newComment },
      message: 'Comment added successfully'
    });
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while adding comment'
    });
  }
});

// @desc    Get all comments for a post
// @route   GET /api/forum/posts/:id/comments
// @access  Public
router.get('/posts/:id/comments', async (req, res) => {
  try {
    const postId = parseInt(req.params.id);
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const [comments, totalCount] = await prisma.$transaction([
      prisma.forumComment.findMany({
        where: { postId },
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
        orderBy: { createdAt: 'asc' },
        skip,
        take: limit
      }),
      prisma.forumComment.count({ where: { postId } })
    ]);

    res.json({
      success: true,
      data: {
        comments,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalCount / limit),
          totalItems: totalCount,
          itemsPerPage: limit
        }
      }
    });
  } catch (error) {
    console.error('Get comments error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching comments'
    });
  }
});

// @desc    Update a comment
// @route   PUT /api/forum/comments/:id
// @access  Private
router.put('/comments/:id', protect, [
  body('comment')
    .trim()
    .isLength({ min: 1, max: 500 })
    .withMessage('Comment must be between 1 and 500 characters')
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

    const commentId = parseInt(req.params.id);
    const { comment } = req.body;

    const existingComment = await prisma.forumComment.findUnique({
      where: { id: commentId }
    });

    if (!existingComment) {
      return res.status(404).json({
        success: false,
        error: 'Comment not found'
      });
    }

    if (existingComment.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to update this comment'
      });
    }

    const updatedComment = await prisma.forumComment.update({
      where: { id: commentId },
      data: {
        comment,
        updatedAt: new Date()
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

    res.json({
      success: true,
      data: { comment: updatedComment },
      message: 'Comment updated successfully'
    });
  } catch (error) {
    console.error('Update comment error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while updating comment'
    });
  }
});

// @desc    Delete a comment
// @route   DELETE /api/forum/comments/:id
// @access  Private
router.delete('/comments/:id', protect, async (req, res) => {
  try {
    const commentId = parseInt(req.params.id);

    const existingComment = await prisma.forumComment.findUnique({
      where: { id: commentId }
    });

    if (!existingComment) {
      return res.status(404).json({
        success: false,
        error: 'Comment not found'
      });
    }

    if (existingComment.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to delete this comment'
      });
    }

    await prisma.forumComment.delete({
      where: { id: commentId }
    });

    res.json({
      success: true,
      message: 'Comment deleted successfully'
    });
  } catch (error) {
    console.error('Delete comment error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while deleting comment'
    });
  }
});

// @desc    Like or unlike a post
// @route   POST /api/forum/posts/:id/like
// @access  Private
router.post('/posts/:id/like', protect, async (req, res) => {
  try {
    const postId = parseInt(req.params.id);
    const userId = req.user.id;

    // Verify post exists
    const post = await prisma.forumPost.findUnique({
      where: { id: postId }
    });

    if (!post) {
      return res.status(404).json({
        success: false,
        error: 'Forum post not found'
      });
    }

    const existingLike = await prisma.forumLike.findUnique({
      where: {
        postId_userId: {
          postId,
          userId
        }
      }
    });

    if (existingLike) {
      // Unlike the post
      await prisma.forumLike.delete({
        where: {
          postId_userId: {
            postId,
            userId
          }
        }
      });

      const likeCount = await prisma.forumLike.count({
        where: { postId }
      });

      return res.json({
        success: true,
        data: {
          liked: false,
          likeCount
        },
        message: 'Post unliked successfully'
      });
    } else {
      // Like the post
      await prisma.forumLike.create({
        data: { postId, userId }
      });

      const likeCount = await prisma.forumLike.count({
        where: { postId }
      });
      return res.json({
        success: true,
        data: {
          liked: true,
          likeCount
        },
        message: 'Post liked successfully'
      });
    }
  } catch (error) {
    console.error('Toggle like error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while toggling like'
    });
  }
});

// @desc    Get all likes for a post
// @route   GET /api/forum/posts/:id/likes
// @access  Public
router.get('/posts/:id/likes', async (req, res) => {
  try {
    const postId = parseInt(req.params.id);

    const likes = await prisma.forumLike.findMany({
      where: { postId },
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
    });

    const likeCount = likes.length;

    res.json({
      success: true,
      data: {
        likes,
        likeCount
      }
    });
  } catch (error) {
    console.error('Get likes error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching likes'
    });
  }
});

// @desc    Check if user liked a post
// @route   GET /api/forum/posts/:id/like/check
// @access  Private
router.get('/posts/:id/like/check', protect, async (req, res) => {
  try {
    const postId = parseInt(req.params.id);
    const userId = req.user.id;

    const like = await prisma.forumLike.findUnique({
      where: {
        postId_userId: {
          postId,
          userId
        }
      }
    });

    res.json({
      success: true,
      data: {
        liked: !!like
      }
    });
  } catch (error) {
    console.error('Check like status error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while checking like status'
    });
  }
});

export default router;