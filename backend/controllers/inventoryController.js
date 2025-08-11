import InventoryItem from '../models/InventoryItem.js';
import { validationResult } from 'express-validator';

// @desc    Get all inventory items
// @route   GET /api/inventory
// @access  Private
export const getInventoryItems = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      hotel,
      category,
      status,
      search,
      lowStock,
      sortBy = 'name',
      sortOrder = 'asc',
    } = req.query;

    // Build query
    const query = {};

    if (hotel) {
      query.hotel = hotel;
    }

    if (category) {
      query.category = category;
    }

    if (status) {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
      ];
    }

    if (lowStock === 'true') {
      query.$expr = { $lte: ['$currentStock', '$reorderPoint'] };
    }

    // Execute query with pagination
    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sort: { [sortBy]: sortOrder === 'desc' ? -1 : 1 },
      populate: [
        { path: 'hotel', select: 'name' },
        { path: 'createdBy', select: 'firstName lastName' },
      ],
    };

    const items = await InventoryItem.find(query)
      .populate(options.populate)
      .sort(options.sort)
      .limit(options.limit * 1)
      .skip((options.page - 1) * options.limit);

    const total = await InventoryItem.countDocuments(query);

    res.json({
      success: true,
      count: items.length,
      total,
      pagination: {
        page: options.page,
        limit: options.limit,
        pages: Math.ceil(total / options.limit),
      },
      data: items,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Get single inventory item
// @route   GET /api/inventory/:id
// @access  Private
export const getInventoryItem = async (req, res) => {
  try {
    const item = await InventoryItem.findById(req.params.id)
      .populate('hotel', 'name address')
      .populate('createdBy', 'firstName lastName')
      .populate('modifiedBy', 'firstName lastName')
      .populate('transactions.performedBy', 'firstName lastName');

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Inventory item not found',
      });
    }

    res.json({
      success: true,
      data: item,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Create inventory item
// @route   POST /api/inventory
// @access  Private (Manager/Admin)
export const createInventoryItem = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    // Check if SKU already exists
    if (req.body.sku) {
      const existingItem = await InventoryItem.findOne({ sku: req.body.sku });
      if (existingItem) {
        return res.status(400).json({
          success: false,
          message: 'SKU already exists',
        });
      }
    }

    const item = await InventoryItem.create({
      ...req.body,
      createdBy: req.user.id,
    });

    await item.populate('hotel', 'name');

    res.status(201).json({
      success: true,
      message: 'Inventory item created successfully',
      data: item,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Update inventory item
// @route   PUT /api/inventory/:id
// @access  Private (Manager/Admin)
export const updateInventoryItem = async (req, res) => {
  try {
    const item = await InventoryItem.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Inventory item not found',
      });
    }

    // Check if SKU is being changed and if it conflicts
    if (req.body.sku && req.body.sku !== item.sku) {
      const existingItem = await InventoryItem.findOne({
        sku: req.body.sku,
        _id: { $ne: req.params.id },
      });

      if (existingItem) {
        return res.status(400).json({
          success: false,
          message: 'SKU already exists',
        });
      }
    }

    const updatedItem = await InventoryItem.findByIdAndUpdate(
      req.params.id,
      {
        ...req.body,
        modifiedBy: req.user.id,
      },
      {
        new: true,
        runValidators: true,
      }
    ).populate('hotel', 'name');

    res.json({
      success: true,
      message: 'Inventory item updated successfully',
      data: updatedItem,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Delete inventory item (soft delete)
// @route   DELETE /api/inventory/:id
// @access  Private (Manager/Admin)
export const deleteInventoryItem = async (req, res) => {
  try {
    const item = await InventoryItem.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Inventory item not found',
      });
    }

    await item.softDelete();

    res.json({
      success: true,
      message: 'Inventory item deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Add stock to inventory item
// @route   POST /api/inventory/:id/add-stock
// @access  Private
export const addStock = async (req, res) => {
  try {
    const { quantity, unitCost, reference, notes } = req.body;

    const item = await InventoryItem.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Inventory item not found',
      });
    }

    await item.addStock(quantity, unitCost, reference, notes, req.user.id);

    res.json({
      success: true,
      message: 'Stock added successfully',
      data: item,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Consume stock from inventory item
// @route   POST /api/inventory/:id/consume-stock
// @access  Private
export const consumeStock = async (req, res) => {
  try {
    const { quantity, reference, notes } = req.body;

    const item = await InventoryItem.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Inventory item not found',
      });
    }

    await item.consumeStock(quantity, reference, notes, req.user.id);

    res.json({
      success: true,
      message: 'Stock consumed successfully',
      data: item,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Adjust stock for inventory item
// @route   POST /api/inventory/:id/adjust-stock
// @access  Private
export const adjustStock = async (req, res) => {
  try {
    const { newQuantity, reason } = req.body;

    const item = await InventoryItem.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Inventory item not found',
      });
    }

    await item.adjustStock(newQuantity, reason, req.user.id);

    res.json({
      success: true,
      message: 'Stock adjusted successfully',
      data: item,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Get low stock items
// @route   GET /api/inventory/low-stock
// @access  Private
export const getLowStockItems = async (req, res) => {
  try {
    const { hotel } = req.query;

    if (!hotel) {
      return res.status(400).json({
        success: false,
        message: 'Hotel ID is required',
      });
    }

    const items = await InventoryItem.getLowStockItems(hotel);

    res.json({
      success: true,
      count: items.length,
      data: items,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Get inventory value by category
// @route   GET /api/inventory/value-by-category
// @access  Private
export const getInventoryValueByCategory = async (req, res) => {
  try {
    const { hotel } = req.query;

    if (!hotel) {
      return res.status(400).json({
        success: false,
        message: 'Hotel ID is required',
      });
    }

    const stats = await InventoryItem.getInventoryValueByCategory(hotel);

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Acknowledge inventory alert
// @route   PATCH /api/inventory/:id/alerts/:alertId/acknowledge
// @access  Private
export const acknowledgeAlert = async (req, res) => {
  try {
    const { id: itemId, alertId } = req.params;

    const item = await InventoryItem.findById(itemId);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Inventory item not found',
      });
    }

    const alert = item.alerts.id(alertId);
    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Alert not found',
      });
    }

    alert.acknowledgedBy = req.user.id;
    alert.acknowledgedAt = new Date();

    await item.save();

    res.json({
      success: true,
      message: 'Alert acknowledged successfully',
      data: item,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};