import mongoose from 'mongoose';

const inventoryItemSchema = new mongoose.Schema({
  hotel: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Hotel',
    required: [true, 'Hotel reference is required'],
  },
  name: {
    type: String,
    required: [true, 'Item name is required'],
    trim: true,
    maxlength: [100, 'Item name cannot exceed 100 characters'],
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters'],
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: [
      'Housekeeping Supplies',
      'Bathroom Amenities',
      'Towels & Linens',
      'Food & Beverage',
      'Minibar Items',
      'Office Supplies',
      'Maintenance Supplies',
      'Electronics',
      'Furniture',
      'Kitchen Equipment',
      'Cleaning Supplies',
      'Safety Equipment',
      'Other'
    ],
  },
  subcategory: {
    type: String,
    trim: true,
  },
  sku: {
    type: String,
    required: [true, 'SKU is required'],
    unique: true,
    trim: true,
    uppercase: true,
  },
  barcode: {
    type: String,
    trim: true,
  },
  brand: {
    type: String,
    trim: true,
  },
  model: {
    type: String,
    trim: true,
  },
  unit: {
    type: String,
    required: [true, 'Unit is required'],
    enum: ['Pieces', 'Bottles', 'Packets', 'Rolls', 'Boxes', 'Liters', 'Kilograms', 'Sets', 'Pairs', 'Meters'],
  },
  currentStock: {
    type: Number,
    required: [true, 'Current stock is required'],
    min: [0, 'Current stock cannot be negative'],
    default: 0,
  },
  minimumStock: {
    type: Number,
    required: [true, 'Minimum stock level is required'],
    min: [0, 'Minimum stock cannot be negative'],
    default: 0,
  },
  maximumStock: {
    type: Number,
    required: [true, 'Maximum stock level is required'],
    min: [1, 'Maximum stock must be at least 1'],
  },
  reorderPoint: {
    type: Number,
    required: [true, 'Reorder point is required'],
    min: [0, 'Reorder point cannot be negative'],
  },
  reorderQuantity: {
    type: Number,
    required: [true, 'Reorder quantity is required'],
    min: [1, 'Reorder quantity must be at least 1'],
  },
  unitCost: {
    type: Number,
    required: [true, 'Unit cost is required'],
    min: [0, 'Unit cost cannot be negative'],
  },
  totalValue: {
    type: Number,
    default: 0,
    min: [0, 'Total value cannot be negative'],
  },
  supplier: {
    name: {
      type: String,
      required: [true, 'Supplier name is required'],
      trim: true,
    },
    contactPerson: {
      type: String,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
    },
    address: {
      street: String,
      city: String,
      state: String,
      country: String,
      zipCode: String,
    },
    paymentTerms: {
      type: String,
      enum: ['Cash', 'Net 7', 'Net 15', 'Net 30', 'Net 60'],
      default: 'Net 30',
    },
  },
  alternativeSuppliers: [{
    name: {
      type: String,
      required: true,
      trim: true,
    },
    unitCost: {
      type: Number,
      required: true,
      min: [0, 'Unit cost cannot be negative'],
    },
    leadTime: {
      type: Number, // in days
      min: [0, 'Lead time cannot be negative'],
    },
    minimumOrderQuantity: {
      type: Number,
      min: [1, 'Minimum order quantity must be at least 1'],
    },
  }],
  location: {
    area: {
      type: String,
      required: [true, 'Storage area is required'],
      enum: ['Housekeeping', 'Kitchen', 'Bar', 'Front Office', 'Maintenance', 'Storage Room', 'Other'],
    },
    shelf: {
      type: String,
      trim: true,
    },
    bin: {
      type: String,
      trim: true,
    },
  },
  specifications: {
    size: {
      type: String,
      trim: true,
    },
    weight: {
      type: String,
      trim: true,
    },
    color: {
      type: String,
      trim: true,
    },
    material: {
      type: String,
      trim: true,
    },
    dimensions: {
      type: String,
      trim: true,
    },
  },
  expiryTracking: {
    hasExpiry: {
      type: Boolean,
      default: false,
    },
    expiryDate: Date,
    shelfLife: {
      value: Number,
      unit: {
        type: String,
        enum: ['Days', 'Weeks', 'Months', 'Years'],
      },
    },
  },
  qualityControl: {
    inspectionRequired: {
      type: Boolean,
      default: false,
    },
    qualityStandards: {
      type: String,
      trim: true,
    },
    lastInspectionDate: Date,
    inspectionInterval: {
      value: Number,
      unit: {
        type: String,
        enum: ['Days', 'Weeks', 'Months'],
      },
    },
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive', 'Discontinued', 'Out of Stock'],
    default: 'Active',
  },
  transactions: [{
    type: {
      type: String,
      required: true,
      enum: ['Purchase', 'Usage', 'Adjustment', 'Transfer', 'Waste', 'Return'],
    },
    quantity: {
      type: Number,
      required: true,
    },
    unitCost: {
      type: Number,
      min: [0, 'Unit cost cannot be negative'],
    },
    totalCost: {
      type: Number,
      min: [0, 'Total cost cannot be negative'],
    },
    reference: {
      type: String,
      trim: true,
    },
    notes: {
      type: String,
      trim: true,
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    performedAt: {
      type: Date,
      default: Date.now,
    },
  }],
  alerts: [{
    type: {
      type: String,
      required: true,
      enum: ['Low Stock', 'Out of Stock', 'Expiry Warning', 'Overstock', 'Reorder Required'],
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    severity: {
      type: String,
      enum: ['Info', 'Warning', 'Critical'],
      default: 'Warning',
    },
    triggered: {
      type: Boolean,
      default: false,
    },
    acknowledgedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    acknowledgedAt: Date,
    createdAt: {
      type: Date,
      default: Date.now,
    },
  }],
  images: [{
    url: {
      type: String,
      required: true,
    },
    caption: {
      type: String,
      trim: true,
    },
    isMain: {
      type: Boolean,
      default: false,
    },
  }],
  tags: [{
    type: String,
    trim: true,
    lowercase: true,
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Created by user is required'],
  },
  modifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  isDeleted: {
    type: Boolean,
    default: false,
  },
  deletedAt: Date,
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Indexes
inventoryItemSchema.index({ hotel: 1, category: 1 });
inventoryItemSchema.index({ sku: 1 }, { unique: true });
inventoryItemSchema.index({ name: 'text', description: 'text' });
inventoryItemSchema.index({ status: 1 });
inventoryItemSchema.index({ 'supplier.name': 1 });
inventoryItemSchema.index({ currentStock: 1 });
inventoryItemSchema.index({ isDeleted: 1 });
inventoryItemSchema.index({ createdAt: -1 });

// Virtual for stock status
inventoryItemSchema.virtual('stockStatus').get(function() {
  if (this.currentStock === 0) return 'Out of Stock';
  if (this.currentStock <= this.reorderPoint) return 'Reorder Required';
  if (this.currentStock <= this.minimumStock) return 'Low Stock';
  if (this.currentStock >= this.maximumStock) return 'Overstock';
  return 'Normal';
});

// Virtual to check if item needs reordering
inventoryItemSchema.virtual('needsReorder').get(function() {
  return this.currentStock <= this.reorderPoint;
});

// Virtual for stock percentage
inventoryItemSchema.virtual('stockPercentage').get(function() {
  if (this.maximumStock === 0) return 0;
  return Math.round((this.currentStock / this.maximumStock) * 100);
});

// Virtual to check if item is expiring soon
inventoryItemSchema.virtual('isExpiringSoon').get(function() {
  if (!this.expiryTracking.hasExpiry || !this.expiryTracking.expiryDate) return false;
  
  const today = new Date();
  const expiryDate = new Date(this.expiryTracking.expiryDate);
  const daysUntilExpiry = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
  
  return daysUntilExpiry <= 7 && daysUntilExpiry >= 0;
});

// Virtual to check if item is expired
inventoryItemSchema.virtual('isExpired').get(function() {
  if (!this.expiryTracking.hasExpiry || !this.expiryTracking.expiryDate) return false;
  
  return new Date(this.expiryTracking.expiryDate) < new Date();
});

// Middleware to exclude soft deleted documents
inventoryItemSchema.pre(/^find/, function(next) {
  this.find({ isDeleted: { $ne: true } });
  next();
});

// Pre-save middleware to calculate total value and generate SKU
inventoryItemSchema.pre('save', function(next) {
  // Calculate total value
  this.totalValue = this.currentStock * this.unitCost;
  
  // Generate SKU if not provided
  if (!this.sku && this.isNew) {
    this.sku = this.generateSKU();
  }
  
  // Check and trigger alerts
  this.checkAlerts();
  
  next();
});

// Generate unique SKU
inventoryItemSchema.methods.generateSKU = function() {
  const categoryCode = this.category.replace(/\s+/g, '').substring(0, 3).toUpperCase();
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  const year = new Date().getFullYear().toString().substr(-2);
  
  return `${categoryCode}${year}${random}`;
};

// Check and create alerts
inventoryItemSchema.methods.checkAlerts = function() {
  const alerts = [];
  
  // Low stock alert
  if (this.currentStock <= this.minimumStock && this.currentStock > 0) {
    alerts.push({
      type: 'Low Stock',
      message: `${this.name} is running low. Current stock: ${this.currentStock} ${this.unit}`,
      severity: 'Warning',
    });
  }
  
  // Out of stock alert
  if (this.currentStock === 0) {
    alerts.push({
      type: 'Out of Stock',
      message: `${this.name} is out of stock`,
      severity: 'Critical',
    });
  }
  
  // Reorder required alert
  if (this.currentStock <= this.reorderPoint) {
    alerts.push({
      type: 'Reorder Required',
      message: `${this.name} has reached reorder point. Suggested order quantity: ${this.reorderQuantity} ${this.unit}`,
      severity: 'Warning',
    });
  }
  
  // Overstock alert
  if (this.currentStock > this.maximumStock) {
    alerts.push({
      type: 'Overstock',
      message: `${this.name} is overstocked. Current stock: ${this.currentStock} ${this.unit}`,
      severity: 'Info',
    });
  }
  
  // Expiry warning alert
  if (this.isExpiringSoon) {
    const expiryDate = new Date(this.expiryTracking.expiryDate);
    const daysUntilExpiry = Math.ceil((expiryDate - new Date()) / (1000 * 60 * 60 * 24));
    
    alerts.push({
      type: 'Expiry Warning',
      message: `${this.name} expires in ${daysUntilExpiry} days (${expiryDate.toDateString()})`,
      severity: 'Warning',
    });
  }
  
  // Add new alerts only
  alerts.forEach(alert => {
    const existingAlert = this.alerts.find(a => 
      a.type === alert.type && !a.acknowledgedBy
    );
    
    if (!existingAlert) {
      this.alerts.push(alert);
    }
  });
};

// Instance method to add stock
inventoryItemSchema.methods.addStock = function(quantity, unitCost, reference, notes, userId) {
  this.currentStock += quantity;
  
  this.transactions.push({
    type: 'Purchase',
    quantity: quantity,
    unitCost: unitCost || this.unitCost,
    totalCost: quantity * (unitCost || this.unitCost),
    reference: reference,
    notes: notes,
    performedBy: userId,
  });
  
  // Update unit cost if provided
  if (unitCost) {
    this.unitCost = unitCost;
  }
  
  this.modifiedBy = userId;
  
  return this.save();
};

// Instance method to consume stock
inventoryItemSchema.methods.consumeStock = function(quantity, reference, notes, userId) {
  if (quantity > this.currentStock) {
    throw new Error('Insufficient stock available');
  }
  
  this.currentStock -= quantity;
  
  this.transactions.push({
    type: 'Usage',
    quantity: -quantity,
    unitCost: this.unitCost,
    totalCost: quantity * this.unitCost,
    reference: reference,
    notes: notes,
    performedBy: userId,
  });
  
  this.modifiedBy = userId;
  
  return this.save();
};

// Instance method to adjust stock
inventoryItemSchema.methods.adjustStock = function(newQuantity, reason, userId) {
  const adjustment = newQuantity - this.currentStock;
  
  this.currentStock = newQuantity;
  
  this.transactions.push({
    type: 'Adjustment',
    quantity: adjustment,
    unitCost: this.unitCost,
    totalCost: Math.abs(adjustment) * this.unitCost,
    reference: 'Stock Adjustment',
    notes: reason,
    performedBy: userId,
  });
  
  this.modifiedBy = userId;
  
  return this.save();
};

// Static method to get low stock items
inventoryItemSchema.statics.getLowStockItems = async function(hotelId) {
  return this.find({
    hotel: hotelId,
    $expr: { $lte: ['$currentStock', '$reorderPoint'] },
    status: 'Active',
  }).sort({ currentStock: 1 });
};

// Static method to get inventory value by category
inventoryItemSchema.statics.getInventoryValueByCategory = async function(hotelId) {
  const result = await this.aggregate([
    {
      $match: {
        hotel: mongoose.Types.ObjectId(hotelId),
        status: 'Active',
        isDeleted: { $ne: true }
      }
    },
    {
      $group: {
        _id: '$category',
        totalValue: { $sum: '$totalValue' },
        totalItems: { $sum: 1 },
        totalQuantity: { $sum: '$currentStock' }
      }
    },
    {
      $sort: { totalValue: -1 }
    }
  ]);
  
  return result;
};

// Instance method to soft delete
inventoryItemSchema.methods.softDelete = function() {
  this.isDeleted = true;
  this.deletedAt = new Date();
  this.status = 'Discontinued';
  return this.save();
};

export default mongoose.model('InventoryItem', inventoryItemSchema);