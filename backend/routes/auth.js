import express from 'express';
import { body, validationResult } from 'express-validator';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';
import { protect } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

// 🔐 Generate JWT Token
const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });

// Helper function to hash password
const hashPassword = async (password) => {
  const saltRounds = 12;
  return await bcrypt.hash(password, saltRounds);
};

// Helper function to compare password
const comparePassword = async (plainPassword, hashedPassword) => {
  return await bcrypt.compare(plainPassword, hashedPassword);
};

// Helper function to create safe user object (without password)
const createSafeUserObject = (user) => {
  const { password, resetPasswordToken, resetPasswordExpire,   ...safeUser } = user;
  return safeUser;
};

/* ------------------------ Register ------------------------ */
router.post(
  '/register',
  [
    body('firstName').trim().isLength({ min: 1, max: 50 }).withMessage('First name is required and must be between 1-50 characters'),
    body('lastName').trim().isLength({ min: 1, max: 50 }).withMessage('Last name is required and must be between 1-50 characters'),
    body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('phone').optional().matches(/^[0-9]{10}$/).withMessage('Phone number must be 10 digits'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty())
        return res.status(400).json({ success: false, errors: errors.array() });

      const { firstName, lastName, email, password, phone } = req.body;

      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { email }
      });

      if (existingUser) {
        return res.status(400).json({
          success: false,
          error: 'User already exists with this email',
        });
      }

      // Hash password
      const hashedPassword = await hashPassword(password);

      // Create user
      const user = await prisma.user.create({
        data: {
          firstName,
          lastName,
          email,
          password: hashedPassword,
          phone: phone || null,
        }
      });

      return res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: {
          user: createSafeUserObject(user),
          token: generateToken(user.id),
        },
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({ success: false, error: 'Server error during registration' });
    }
  }
);

/* ------------------------ Login ------------------------ */
router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty())
        return res.status(400).json({ success: false, errors: errors.array() });

      const { email, password } = req.body;
      
      // Find user by email
      const user = await prisma.user.findUnique({
        where: { email }
      });

      if (!user || !(await comparePassword(password, user.password))) {
        return res.status(401).json({
          success: false,
          error: 'Invalid credentials',
        });
      }

      // Update last login
      await prisma.user.update({
        where: { id: user.id },
        data: { lastLogin: new Date() }
      });

      res.json({
        success: true,
        message: 'Login successful',
        data: {
          user: createSafeUserObject(user),
          token: generateToken(user.id),
        },
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ success: false, error: 'Server error during login' });
    }
  }
);

/* ------------------------ Get Authenticated User ------------------------ */
router.get('/me', protect, async (req, res) => {
  try {
    // Get user from database to ensure fresh data
    const user = await prisma.user.findUnique({
      where: { id: req.user.id }
    });

    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    res.json({ success: true, data: { user: createSafeUserObject(user) } });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

/* ------------------------ Update Profile ------------------------ */
router.put(
  '/profile',
  protect,
  [
    body('firstName').optional().trim().isLength({ min: 1, max: 50 }).withMessage('First name must be 1-50 characters'),
    body('lastName').optional().trim().isLength({ min: 1, max: 50 }).withMessage('Last name must be 1-50 characters'),
    body('phone').optional().matches(/^[0-9]{10}$/).withMessage('Phone must be 10 digits'),
    body('avatar').optional().isURL().withMessage('Avatar must be a valid URL'),
    body('email').optional().isEmail().normalizeEmail().withMessage('Email must be valid'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty())
        return res.status(400).json({ success: false, errors: errors.array() });

      const { firstName, lastName, phone, avatar, email } = req.body;
      
      const user = await prisma.user.findUnique({
        where: { id: req.user.id }
      });

      if (!user) return res.status(404).json({ success: false, error: 'User not found' });

      // Check if email is already in use by another user
      if (email && email !== user.email) {
        const emailUsed = await prisma.user.findUnique({
          where: { email }
        });
        if (emailUsed)
          return res.status(409).json({ success: false, error: 'Email already in use' });
      }

      // Prepare update data
      const updateData = {};
      if (firstName !== undefined) updateData.firstName = firstName;
      if (lastName !== undefined) updateData.lastName = lastName;
      if (phone !== undefined) updateData.phone = phone || null;
      if (avatar !== undefined) updateData.avatar = avatar;
      if (email !== undefined) updateData.email = email;

      const updatedUser = await prisma.user.update({
        where: { id: req.user.id },
        data: updateData
      });

      res.json({
        success: true,
        message: 'Profile updated successfully',
        data: { user: createSafeUserObject(updatedUser) },
      });
    } catch (error) {
      console.error('Update profile error:', error);
      res.status(500).json({ success: false, error: 'Server error during profile update' });
    }
  }
);

/* ------------------------ Change Password ------------------------ */
router.put(
  '/change-password',
  protect,
  [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty())
        return res.status(400).json({ success: false, errors: errors.array() });

      const { currentPassword, newPassword } = req.body;
      
      const user = await prisma.user.findUnique({
        where: { id: req.user.id }
      });

      if (!user || !(await comparePassword(currentPassword, user.password))) {
        return res.status(400).json({ success: false, error: 'Current password is incorrect' });
      }

      // Hash new password
      const hashedNewPassword = await hashPassword(newPassword);

      await prisma.user.update({
        where: { id: req.user.id },
        data: { password: hashedNewPassword }
      });

      res.json({ success: true, message: 'Password changed successfully' });
    } catch (error) {
      console.error('Change password error:', error);
      res.status(500).json({ success: false, error: 'Server error during password change' });
    }
  }
);

/* ------------------------ Forgot Password ------------------------ */
router.post(
  '/forgot-password',
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty())
        return res.status(400).json({ success: false, errors: errors.array() });

      const { email } = req.body;
      
      const user = await prisma.user.findUnique({
        where: { email }
      });

      if (!user) {
        // Don't reveal if user exists or not for security
        return res.json({ 
          success: true, 
          message: 'If an account with that email exists, a reset link has been sent' 
        });
      }

      // Generate reset token (you can use crypto.randomBytes or similar)
      const resetToken = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
      const resetTokenExpire = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

      await prisma.user.update({
        where: { id: user.id },
        data: {
          resetPasswordToken: resetToken,
          resetPasswordExpire: resetTokenExpire
        }
      });

      // TODO: Send email with reset link
      // For now, just return success
      res.json({ 
        success: true, 
        message: 'Password reset link has been sent to your email',
        // In development, you might want to return the token
        ...(process.env.NODE_ENV === 'development' && { resetToken })
      });
    } catch (error) {
      console.error('Forgot password error:', error);
      res.status(500).json({ success: false, error: 'Server error during password reset' });
    }
  }
);

/* ------------------------ Reset Password ------------------------ */
router.put(
  '/reset-password/:token',
  [
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty())
        return res.status(400).json({ success: false, errors: errors.array() });

      const { token } = req.params;
      const { password } = req.body;

      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        const user = await prisma.user.findFirst({
          where: {
            id: decoded.id,
            resetPasswordToken: token,
            resetPasswordExpire: {
              gt: new Date()
            }
          }
        });

        if (!user) {
          return res.status(400).json({ success: false, error: 'Invalid or expired reset token' });
        }

        // Hash new password
        const hashedPassword = await hashPassword(password);

        // Update password and clear reset token
        await prisma.user.update({
          where: { id: user.id },
          data: {
            password: hashedPassword,
            resetPasswordToken: null,
            resetPasswordExpire: null
          }
        });

        res.json({ success: true, message: 'Password reset successfully' });
      } catch (jwtError) {
        return res.status(400).json({ success: false, error: 'Invalid or expired reset token' });
      }
    } catch (error) {
      console.error('Reset password error:', error);
      res.status(500).json({ success: false, error: 'Server error during password reset' });
    }
  }
);

/* ------------------------ Logout ------------------------ */
router.post('/logout', protect, async (req, res) => {
  try {
    // Optional: Invalidate token if using token blacklists
    // For now, just return success (client should remove token)
    res.json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ success: false, error: 'Server error during logout' });
  }
});

/* ------------------------ Delete Account ------------------------ */
router.delete('/account', protect, [
  body('password').notEmpty().withMessage('Password confirmation required'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ success: false, errors: errors.array() });

    const { password } = req.body;
    
    const user = await prisma.user.findUnique({
      where: { id: req.user.id }
    });

    if (!user || !(await comparePassword(password, user.password))) {
      return res.status(400).json({ success: false, error: 'Incorrect password' });
    }

    // Delete user account (this will cascade to related data due to Prisma schema)
    await prisma.user.delete({
      where: { id: req.user.id }
    });

    res.json({ success: true, message: 'Account deleted successfully' });
  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({ success: false, error: 'Server error during account deletion' });
  }
});


/* ------------------------ Verify Session ------------------------ */
router.get('/verify', protect, async (req, res) => {
  try {
    // Get fresh user data from database
    const user = await prisma.user.findUnique({
      where: { id: req.user.id }
    });

    if (!user) {
      return res.status(404).json({ 
        success: false, 
        error: 'User not found' 
      });
    }

    // Check if user account is still active (if you have status field)
    // if (user.status === 'inactive' || user.status === 'suspended') {
    //   return res.status(403).json({ 
    //     success: false, 
    //     error: 'Account is inactive' 
    //   });
    // }

    // Update last active timestamp (optional)
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() }
    });

    res.json({
      success: true,
      message: 'Session verified successfully',
      data: {
        user: createSafeUserObject(user)
      }
    });

  } catch (error) {
    console.error('Session verification error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Server error during session verification' 
    });
  }
});

export default router;