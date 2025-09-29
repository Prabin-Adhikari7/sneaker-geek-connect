import express from 'express';
import { body, validationResult } from 'express-validator';
import { PrismaClient } from '@prisma/client';
import { protect } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

function handleValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }
  next();
}

// -----------------------------------------------------------
// Validation Rules
// -----------------------------------------------------------
const createAddressValidators = [
  body('fullName')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Full name is required (1-100 chars).'),

  body('phone')
    .trim()
    .matches(/^\d{7,15}$/)
    .withMessage('Phone must be 7-15 digits.'),

  body('address')
    .trim()
    .notEmpty()
    .withMessage('Address is required.'),

  body('city')
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('City is required (1-50 chars).'),

  body('state')
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('State is required (1-50 chars).'),

  body('pincode')
    .trim()
    .notEmpty()
    .withMessage('Pincode is required.'),

  body('addressType')
    .optional()
    .isIn(['home', 'work', 'other'])
    .withMessage('Address type must be: home | work | other.'),

  body('isDefault')
    .optional()
    .isBoolean()
    .withMessage('isDefault must be boolean.'),
];

// -----------------------------------------------------------
// All address routes require authentication
// -----------------------------------------------------------
router.use(protect);

// -----------------------------------------------------------
// GET /api/addresses  -> get logged-in user's addresses
// -----------------------------------------------------------
router.get('/', async (req, res) => {
  try {
    const addresses = await prisma.address.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ 
      success: true, 
      data: { addresses } 
    });
  } catch (err) {
    console.error('Get addresses error:', err);
    res.status(500).json({ 
      success: false, 
      error: 'Server error while fetching addresses' 
    });
  }
});

// -----------------------------------------------------------
// POST /api/addresses  -> create new address
// -----------------------------------------------------------
router.post('/', createAddressValidators, handleValidation, async (req, res) => {
  try {
    const {
      fullName,
      phone,
      address,
      city,
      state,
      pincode,
      addressType = 'home',
      isDefault = false,
    } = req.body;

    // Get existing addresses count
    const existingAddresses = await prisma.address.findMany({
      where: { userId: req.user.id }
    });
    
    const shouldBeDefault = existingAddresses.length === 0 || Boolean(isDefault);

    // If making this the default, unset all other defaults
    if (shouldBeDefault) {
      await prisma.address.updateMany({
        where: { userId: req.user.id },
        data: { isDefault: false }
      });
    }

    const newAddress = await prisma.address.create({
      data: {
        userId: req.user.id,
        fullName,
        phone,
        address,
        city,
        state,
        pincode,
        addressType,
        isDefault: shouldBeDefault,
      }
    });

    res.status(201).json({
      success: true,
      data: { address: newAddress },
      message: 'Address added successfully',
    });
  } catch (err) {
    console.error('Add address error:', err);
    res.status(500).json({ 
      success: false, 
      error: 'Server error while adding address' 
    });
  }
});

// -----------------------------------------------------------
// PUT /api/addresses/:id  -> update address
// -----------------------------------------------------------
const updateAddressValidators = [
  body('fullName').optional().trim().isLength({ min: 1, max: 100 }).withMessage('Full name must be 1-100 chars.'),
  body('phone').optional().trim().matches(/^\d{7,15}$/).withMessage('Phone must be 7-15 digits.'),
  body('address').optional().trim().notEmpty().withMessage('Address is required.'),
  body('city').optional().trim().isLength({ min: 1, max: 50 }).withMessage('City must be 1-50 chars.'),
  body('state').optional().trim().isLength({ min: 1, max: 50 }).withMessage('State must be 1-50 chars.'),
  body('pincode').optional().trim().notEmpty().withMessage('Pincode is required.'),
  body('addressType').optional().isIn(['home', 'work', 'other']).withMessage('Address type must be: home | work | other.'),
  body('isDefault').optional().isBoolean().withMessage('isDefault must be boolean.'),
];

router.put('/:id', updateAddressValidators, handleValidation, async (req, res) => {
  try {
    const address = await prisma.address.findUnique({
      where: { id: parseInt(req.params.id) }
    });

    if (!address) {
      return res.status(404).json({ 
        success: false, 
        error: 'Address not found' 
      });
    }

    if (address.userId !== req.user.id) {
      return res.status(403).json({ 
        success: false, 
        error: 'Not authorized to update this address' 
      });
    }

    // If making default in update
    const makeDefault = req.body.isDefault === true;
    if (makeDefault) {
      await prisma.address.updateMany({
        where: { userId: req.user.id },
        data: { isDefault: false }
      });
    }

    // Remove undefined values
    const updateData = Object.keys(req.body).reduce((acc, key) => {
      if (req.body[key] !== undefined) {
        acc[key] = req.body[key];
      }
      return acc;
    }, {});

    const updatedAddress = await prisma.address.update({
      where: { id: parseInt(req.params.id) },
      data: updateData
    });

    res.json({
      success: true,
      data: { address: updatedAddress },
      message: 'Address updated successfully',
    });
  } catch (err) {
    console.error('Update address error:', err);
    res.status(500).json({ 
      success: false, 
      error: 'Server error while updating address' 
    });
  }
});

// -----------------------------------------------------------
// DELETE /api/addresses/:id  -> delete address
// -----------------------------------------------------------
router.delete('/:id', async (req, res) => {
  try {
    const address = await prisma.address.findUnique({
      where: { id: parseInt(req.params.id) }
    });

    if (!address) {
      return res.status(404).json({ 
        success: false, 
        error: 'Address not found' 
      });
    }

    if (address.userId !== req.user.id) {
      return res.status(403).json({ 
        success: false, 
        error: 'Not authorized to delete this address' 
      });
    }

    const wasDefault = address.isDefault;
    
    await prisma.address.delete({
      where: { id: parseInt(req.params.id) }
    });

    // If we deleted the default address, promote most recent remaining one
    if (wasDefault) {
      const remaining = await prisma.address.findMany({
        where: { userId: req.user.id },
        orderBy: { createdAt: 'desc' }
      });
      
      if (remaining.length > 0) {
        await prisma.address.update({
          where: { id: remaining[0].id },
          data: { isDefault: true }
        });
      }
    }

    res.json({ 
      success: true, 
      message: 'Address deleted successfully' 
    });
  } catch (err) {
    console.error('Delete address error:', err);
    res.status(500).json({ 
      success: false, 
      error: 'Server error while deleting address' 
    });
  }
});

// -----------------------------------------------------------
// PATCH /api/addresses/:id/default  -> set default address
// -----------------------------------------------------------
router.patch('/:id/default', async (req, res) => {
  try {
    const address = await prisma.address.findUnique({
      where: { id: parseInt(req.params.id) }
    });

    if (!address) {
      return res.status(404).json({ 
        success: false, 
        error: 'Address not found' 
      });
    }

    if (address.userId !== req.user.id) {
      return res.status(403).json({ 
        success: false, 
        error: 'Not authorized to modify this address' 
      });
    }

    // Use transaction to ensure atomic operation
    await prisma.$transaction([
      // First, unset all defaults for this user
      prisma.address.updateMany({
        where: { userId: req.user.id },
        data: { isDefault: false }
      }),
      // Then set the specified address as default
      prisma.address.update({
        where: { id: parseInt(req.params.id) },
        data: { isDefault: true }
      })
    ]);

    res.json({ 
      success: true, 
      message: 'Default address updated successfully' 
    });
  } catch (err) {
    console.error('Set default address error:', err);
    res.status(500).json({ 
      success: false, 
      error: 'Server error while setting default address' 
    });
  }
});

export default router;