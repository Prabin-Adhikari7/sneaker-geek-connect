


import express from 'express';
import { body, validationResult } from 'express-validator';
import { PrismaClient } from '@prisma/client';
import Stripe from 'stripe';
import crypto from 'crypto';
import { protect } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

// Initialize 
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
// All payment routes require authentication
router.use(protect);


// @route   POST /api/payments/create-order
// @access  Private
router.post('/create-order', [
  body('amount').isFloat({ min: 1 }).withMessage('Amount must be a positive number'),
  body('currency').optional().isIn(['INR', 'USD', 'EUR','NPR']).withMessage('Invalid currency'),
  body('orderId').optional().isInt({ min: 1 }).withMessage('Order ID must be a positive integer')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { amount, currency = 'INR', orderId } = req.body;

    // Verify order ownership (same as before)
    if (orderId) {
      const order = await prisma.order.findUnique({ where: { id: orderId } });
      if (!order || order.userId !== req.user.id) {
        return res.status(404).json({ success: false, error: 'Order not found' });
      }
    }

    // Create Stripe PaymentIntent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to cents/paise
      currency: currency.toLowerCase(),
      metadata: {
        userId: req.user.id.toString(),
        orderId: orderId ? orderId.toString() : null
      },
      automatic_payment_methods: { enabled: true }
    });

    res.json({
      success: true,
      data: {
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
        amount: paymentIntent.amount,
        currency: paymentIntent.currency,
        status: paymentIntent.status
      }
    });
  } catch (error) {
    console.error('Create Stripe payment intent error:', error);
    res.status(500).json({ success: false, error: 'Server error while creating payment intent' });
  }
});

// @desc    Verify payment signature
// @route   POST /api/payments/verify
// @access  Private
router.post('/verify', [
  body('paymentIntentId').notEmpty().withMessage('Payment Intent ID is required'),
  body('orderId').isInt({ min: 1 }).withMessage('Order ID must be a positive integer')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { paymentIntentId, orderId } = req.body;

    // Retrieve PaymentIntent from Stripe
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    // Check if payment was successful
    if (paymentIntent.status !== 'succeeded') {
      return res.status(400).json({
        success: false,
        error: 'Payment not completed'
      });
    }

    // Verify order ownership
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order || order.userId !== req.user.id) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    // Update order status
    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: {
        orderStatus: 'confirmed',
        paymentMethod: 'stripe',
        updatedAt: new Date()
      }
    });

    res.json({
      success: true,
      data: { order: updatedOrder, payment: { paymentIntentId } },
      message: 'Payment verified successfully'
    });
  } catch (error) {
    console.error('Verify Stripe payment error:', error);
    res.status(500).json({ success: false, error: 'Server error while verifying payment' });
  }
});

// @desc    Handle payment failure
// @route   POST /api/payments/failure
// @access  Private
router.post('/failure', [
  body('orderId')
    .isInt({ min: 1 })
    .withMessage('Order ID must be a positive integer'),
  body('razorpay_order_id')
    .optional()
    .notEmpty()
    .withMessage('Razorpay order ID cannot be empty'),
  body('error_code')
    .optional()
    .notEmpty()
    .withMessage('Error code cannot be empty'),
  body('error_description')
    .optional()
    .notEmpty()
    .withMessage('Error description cannot be empty')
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

    const { orderId, razorpay_order_id, error_code, error_description } = req.body;

    // Find and verify order
    const order = await prisma.order.findUnique({
      where: { id: orderId }
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found'
      });
    }

    // Check if order belongs to user
    if (order.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to update this payment'
      });
    }

    // Update order status to failed
    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: {
        status: 'failed',
        updatedAt: new Date()
      }
    });

    res.json({
      success: true,
      data: {
        order: updatedOrder
      },
      message: 'Payment failure recorded'
    });
  } catch (error) {
    console.error('Payment failure error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while recording payment failure'
    });
  }
});


router.get('/key', async (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        publishableKey: process.env.STRIPE_PUBLISHABLE_KEY
      }
    });
  } catch (error) {
    console.error('Get Stripe key error:', error);
    res.status(500).json({ success: false, error: 'Server error while fetching Stripe key' });
  }
});

// @desc    Get order payment status
// @route   GET /api/payments/order/:orderId/status
// @access  Private
router.get('/order/:orderId/status', async (req, res) => {
  try {
    const orderId = parseInt(req.params.orderId);

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: {
        id: true,
        status: true,
        paymentMethod: true,
        totalAmount: true,
        createdAt: true,
        updatedAt: true,
        userId: true
      }
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found'
      });
    }

    // Check if order belongs to user
    if (order.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to view this order'
      });
    }

    res.json({
      success: true,
      data: {
        order: {
          id: order.id,
          status: order.status,
          paymentMethod: order.paymentMethod,
          totalAmount: order.totalAmount,
          createdAt: order.createdAt,
          updatedAt: order.updatedAt
        }
      }
    });
  } catch (error) {
    console.error('Get order payment status error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching order payment status'
    });
  }
});

// @desc    Get payment details
// @route   GET /api/payments/:paymentId
// @access  Private
router.get('/:paymentIntentId', async (req, res) => {
  try {
    const { paymentIntentId } = req.params;

    // ✅ Correct Stripe API method
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    // Verify the payment belongs to the user
    if (paymentIntent.metadata && paymentIntent.metadata.userId && parseInt(paymentIntent.metadata.userId) !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to view this payment'
      });
    }

    res.json({
      success: true,
      data: {
        payment: {
          id: paymentIntent.id,
          amount: paymentIntent.amount,
          currency: paymentIntent.currency,
          status: paymentIntent.status,
          created: paymentIntent.created,
          payment_method: paymentIntent.payment_method,
          client_secret: paymentIntent.client_secret
        }
      }
    });
  } catch (error) {
    console.error('Get payment details error:', error);
    
    // Handle Stripe-specific errors
    if (error.type === 'StripeInvalidRequestError') {
      return res.status(404).json({
        success: false,
        error: 'Payment not found'
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Server error while fetching payment details'
    });
  }
});

// @route   GET /api/payments/key
// @access  Private


// @desc    Refund payment
// @route   POST /api/payments/:paymentId/refund
// @access  Private
router.post('/:paymentIntentId/refund', [
  body('amount').optional().isFloat({ min: 1 }).withMessage('Refund amount must be a positive number'),
  body('reason').optional().isString().withMessage('Reason must be a string')
], async (req, res) => {
  try {
    const { paymentIntentId } = req.params;
    const { amount, reason } = req.body;

    // Retrieve payment intent to verify ownership
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    if (paymentIntent.metadata.userId !== req.user.id.toString()) {
      return res.status(403).json({ success: false, error: 'Not authorized' });
    }

    const refund = await stripe.refunds.create({
      payment_intent: paymentIntentId,
      amount: amount ? Math.round(amount * 100) : undefined,
      reason: reason || 'requested_by_customer'
    });

    res.json({
      success: true,
      data: { refund },
      message: 'Refund processed successfully'
    });
  } catch (error) {
    console.error('Stripe refund error:', error);
    res.status(500).json({ success: false, error: 'Server error while processing refund' });
  }
});

export default router;