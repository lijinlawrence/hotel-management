import mongoose from 'mongoose';

const invoiceItemSchema = new mongoose.Schema({
  description: {
    type: String,
    required: [true, 'Item description is required'],
    trim: true,
  },
  category: {
    type: String,
    required: [true, 'Item category is required'],
    enum: ['Room Charges', 'Food & Beverage', 'Laundry', 'Telephone', 'Internet', 'Minibar', 'Spa', 'Parking', 'Other Services'],
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: [1, 'Quantity must be at least 1'],
  },
  unitPrice: {
    type: Number,
    required: [true, 'Unit price is required'],
    min: [0, 'Unit price cannot be negative'],
  },
  totalPrice: {
    type: Number,
    required: [true, 'Total price is required'],
    min: [0, 'Total price cannot be negative'],
  },
  taxRate: {
    type: Number,
    default: 0,
    min: [0, 'Tax rate cannot be negative'],
    max: [100, 'Tax rate cannot exceed 100%'],
  },
  taxAmount: {
    type: Number,
    default: 0,
    min: [0, 'Tax amount cannot be negative'],
  },
  date: {
    type: Date,
    default: Date.now,
  },
  addedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
});

const paymentSchema = new mongoose.Schema({
  paymentDate: {
    type: Date,
    required: [true, 'Payment date is required'],
    default: Date.now,
  },
  amount: {
    type: Number,
    required: [true, 'Payment amount is required'],
    min: [0, 'Payment amount cannot be negative'],
  },
  method: {
    type: String,
    required: [true, 'Payment method is required'],
    enum: ['Cash', 'Credit Card', 'Debit Card', 'Bank Transfer', 'Online Payment', 'Mobile Payment', 'Check', 'Gift Card'],
  },
  reference: {
    type: String,
    trim: true,
  },
  cardDetails: {
    type: {
      type: String,
      enum: ['Visa', 'Mastercard', 'American Express', 'Discover', 'Other'],
    },
    lastFourDigits: {
      type: String,
      match: [/^\d{4}$/, 'Last four digits must be exactly 4 digits'],
    },
    authorizationCode: {
      type: String,
      trim: true,
    },
  },
  status: {
    type: String,
    enum: ['Pending', 'Completed', 'Failed', 'Refunded'],
    default: 'Completed',
  },
  processedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Processed by user is required'],
  },
  notes: {
    type: String,
    trim: true,
  },
});

const invoiceSchema = new mongoose.Schema({
  invoiceNumber: {
    type: String,
    required: [true, 'Invoice number is required'],
    unique: true,
  },
  hotel: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Hotel',
    required: [true, 'Hotel reference is required'],
  },
  reservation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Reservation',
    required: [true, 'Reservation reference is required'],
  },
  guest: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Guest',
    required: [true, 'Guest reference is required'],
  },
  items: {
    type: [invoiceItemSchema],
    required: [true, 'Invoice items are required'],
    validate: {
      validator: function(items) {
        return items && items.length > 0;
      },
      message: 'Invoice must have at least one item',
    },
  },
  subtotal: {
    type: Number,
    required: [true, 'Subtotal is required'],
    min: [0, 'Subtotal cannot be negative'],
  },
  taxBreakdown: [{
    taxName: {
      type: String,
      required: true,
      trim: true,
    },
    taxRate: {
      type: Number,
      required: true,
      min: [0, 'Tax rate cannot be negative'],
      max: [100, 'Tax rate cannot exceed 100%'],
    },
    taxableAmount: {
      type: Number,
      required: true,
      min: [0, 'Taxable amount cannot be negative'],
    },
    taxAmount: {
      type: Number,
      required: true,
      min: [0, 'Tax amount cannot be negative'],
    },
  }],
  totalTax: {
    type: Number,
    default: 0,
    min: [0, 'Total tax cannot be negative'],
  },
  discountAmount: {
    type: Number,
    default: 0,
    min: [0, 'Discount amount cannot be negative'],
  },
  discountPercentage: {
    type: Number,
    default: 0,
    min: [0, 'Discount percentage cannot be negative'],
    max: [100, 'Discount percentage cannot exceed 100%'],
  },
  totalAmount: {
    type: Number,
    required: [true, 'Total amount is required'],
    min: [0, 'Total amount cannot be negative'],
  },
  paidAmount: {
    type: Number,
    default: 0,
    min: [0, 'Paid amount cannot be negative'],
  },
  balanceAmount: {
    type: Number,
    required: [true, 'Balance amount is required'],
  },
  payments: [paymentSchema],
  status: {
    type: String,
    enum: ['Draft', 'Sent', 'Partial', 'Paid', 'Overdue', 'Cancelled', 'Refunded'],
    default: 'Draft',
  },
  paymentStatus: {
    type: String,
    enum: ['Pending', 'Partial', 'Paid', 'Overdue', 'Refunded'],
    default: 'Pending',
  },
  issueDate: {
    type: Date,
    required: [true, 'Issue date is required'],
    default: Date.now,
  },
  dueDate: {
    type: Date,
    required: [true, 'Due date is required'],
  },
  paidDate: Date,
  currency: {
    type: String,
    required: [true, 'Currency is required'],
    enum: ['USD', 'EUR', 'GBP', 'INR', 'CAD', 'AUD', 'JPY', 'CNY'],
    default: 'USD',
  },
  exchangeRate: {
    type: Number,
    default: 1,
    min: [0, 'Exchange rate cannot be negative'],
  },
  billingAddress: {
    name: {
      type: String,
      required: [true, 'Billing name is required'],
      trim: true,
    },
    company: {
      type: String,
      trim: true,
    },
    address: {
      type: String,
      required: [true, 'Billing address is required'],
      trim: true,
    },
    city: {
      type: String,
      required: [true, 'Billing city is required'],
      trim: true,
    },
    state: {
      type: String,
      trim: true,
    },
    country: {
      type: String,
      required: [true, 'Billing country is required'],
      trim: true,
    },
    zipCode: {
      type: String,
      trim: true,
    },
    taxId: {
      type: String,
      trim: true,
    },
  },
  paymentTerms: {
    type: String,
    default: 'Due on Receipt',
    enum: ['Due on Receipt', 'Net 7', 'Net 15', 'Net 30', 'Net 60', 'Net 90'],
  },
  lateFeesApplicable: {
    type: Boolean,
    default: false,
  },
  lateFeesRate: {
    type: Number,
    default: 0,
    min: [0, 'Late fees rate cannot be negative'],
  },
  lateFeesAmount: {
    type: Number,
    default: 0,
    min: [0, 'Late fees amount cannot be negative'],
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [1000, 'Notes cannot exceed 1000 characters'],
  },
  internalNotes: {
    type: String,
    trim: true,
    maxlength: [1000, 'Internal notes cannot exceed 1000 characters'],
  },
  emailSent: {
    type: Boolean,
    default: false,
  },
  emailSentDate: Date,
  printCount: {
    type: Number,
    default: 0,
    min: [0, 'Print count cannot be negative'],
  },
  lastPrintDate: Date,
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
invoiceSchema.index({ invoiceNumber: 1 }, { unique: true });
invoiceSchema.index({ hotel: 1, issueDate: -1 });
invoiceSchema.index({ reservation: 1 });
invoiceSchema.index({ guest: 1, issueDate: -1 });
invoiceSchema.index({ status: 1 });
invoiceSchema.index({ paymentStatus: 1 });
invoiceSchema.index({ dueDate: 1 });
invoiceSchema.index({ isDeleted: 1 });
invoiceSchema.index({ createdAt: -1 });

// Pre-save middleware to calculate totals
invoiceSchema.pre('save', function(next) {
  // Calculate subtotal
  this.subtotal = this.items.reduce((sum, item) => sum + item.totalPrice, 0);
  
  // Calculate total tax
  this.totalTax = this.items.reduce((sum, item) => sum + (item.taxAmount || 0), 0);
  
  // Apply discount
  let discountAmount = 0;
  if (this.discountPercentage > 0) {
    discountAmount = (this.subtotal * this.discountPercentage) / 100;
  } else {
    discountAmount = this.discountAmount || 0;
  }
  
  // Calculate total amount
  this.totalAmount = this.subtotal + this.totalTax - discountAmount;
  
  // Calculate paid amount
  this.paidAmount = this.payments.reduce((sum, payment) => {
    return payment.status === 'Completed' ? sum + payment.amount : sum;
  }, 0);
  
  // Calculate balance amount
  this.balanceAmount = this.totalAmount - this.paidAmount;
  
  // Update payment status
  if (this.balanceAmount <= 0) {
    this.paymentStatus = 'Paid';
    this.paidDate = this.paidDate || new Date();
  } else if (this.paidAmount > 0) {
    this.paymentStatus = 'Partial';
  } else if (this.dueDate < new Date()) {
    this.paymentStatus = 'Overdue';
  } else {
    this.paymentStatus = 'Pending';
  }
  
  // Generate invoice number if not exists
  if (!this.invoiceNumber && this.isNew) {
    this.invoiceNumber = this.generateInvoiceNumber();
  }
  
  // Set due date based on payment terms
  if (!this.dueDate && this.isNew) {
    this.dueDate = this.calculateDueDate();
  }
  
  next();
});

// Generate unique invoice number
invoiceSchema.methods.generateInvoiceNumber = function() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  
  return `INV-${year}${month}${day}-${random}`;
};

// Calculate due date based on payment terms
invoiceSchema.methods.calculateDueDate = function() {
  const issueDate = this.issueDate || new Date();
  const dueDate = new Date(issueDate);
  
  switch (this.paymentTerms) {
    case 'Net 7':
      dueDate.setDate(dueDate.getDate() + 7);
      break;
    case 'Net 15':
      dueDate.setDate(dueDate.getDate() + 15);
      break;
    case 'Net 30':
      dueDate.setDate(dueDate.getDate() + 30);
      break;
    case 'Net 60':
      dueDate.setDate(dueDate.getDate() + 60);
      break;
    case 'Net 90':
      dueDate.setDate(dueDate.getDate() + 90);
      break;
    case 'Due on Receipt':
    default:
      // Due immediately
      break;
  }
  
  return dueDate;
};

// Virtual for days overdue
invoiceSchema.virtual('daysOverdue').get(function() {
  if (this.paymentStatus === 'Paid' || this.dueDate > new Date()) {
    return 0;
  }
  
  const today = new Date();
  const timeDiff = today.getTime() - this.dueDate.getTime();
  return Math.ceil(timeDiff / (1000 * 3600 * 24));
});

// Virtual to check if invoice is overdue
invoiceSchema.virtual('isOverdue').get(function() {
  return this.paymentStatus !== 'Paid' && this.dueDate < new Date();
});

// Virtual for payment completion percentage
invoiceSchema.virtual('paymentPercentage').get(function() {
  if (this.totalAmount === 0) return 100;
  return Math.round((this.paidAmount / this.totalAmount) * 100);
});

// Middleware to exclude soft deleted documents
invoiceSchema.pre(/^find/, function(next) {
  this.find({ isDeleted: { $ne: true } });
  next();
});

// Instance method to add payment
invoiceSchema.methods.addPayment = function(paymentData, userId) {
  paymentData.processedBy = userId;
  this.payments.push(paymentData);
  this.modifiedBy = userId;
  
  return this.save();
};

// Instance method to void payment
invoiceSchema.methods.voidPayment = function(paymentId, userId) {
  const payment = this.payments.id(paymentId);
  if (payment) {
    payment.status = 'Failed';
    this.modifiedBy = userId;
  }
  
  return this.save();
};

// Instance method to refund payment
invoiceSchema.methods.refundPayment = function(paymentId, refundAmount, userId) {
  const payment = this.payments.id(paymentId);
  if (payment) {
    // Create a refund payment entry
    this.payments.push({
      paymentDate: new Date(),
      amount: -Math.abs(refundAmount),
      method: payment.method,
      reference: `Refund for ${payment.reference}`,
      status: 'Completed',
      processedBy: userId,
      notes: `Refund for payment ${paymentId}`,
    });
    
    this.modifiedBy = userId;
  }
  
  return this.save();
};

// Static method to get revenue statistics
invoiceSchema.statics.getRevenueStats = async function(hotelId, startDate, endDate) {
  const stats = await this.aggregate([
    {
      $match: {
        hotel: mongoose.Types.ObjectId(hotelId),
        status: { $ne: 'Cancelled' },
        issueDate: { $gte: startDate, $lte: endDate }
      }
    },
    {
      $group: {
        _id: {
          year: { $year: '$issueDate' },
          month: { $month: '$issueDate' },
          status: '$paymentStatus'
        },
        totalAmount: { $sum: '$totalAmount' },
        paidAmount: { $sum: '$paidAmount' },
        count: { $sum: 1 }
      }
    },
    {
      $group: {
        _id: {
          year: '$_id.year',
          month: '$_id.month'
        },
        statuses: {
          $push: {
            status: '$_id.status',
            totalAmount: '$totalAmount',
            paidAmount: '$paidAmount',
            count: '$count'
          }
        },
        monthlyTotal: { $sum: '$totalAmount' },
        monthlyPaid: { $sum: '$paidAmount' }
      }
    },
    {
      $sort: { '_id.year': -1, '_id.month': -1 }
    }
  ]);
  
  return stats;
};

// Instance method to soft delete
invoiceSchema.methods.softDelete = function() {
  this.isDeleted = true;
  this.deletedAt = new Date();
  this.status = 'Cancelled';
  return this.save();
};

export default mongoose.model('Invoice', invoiceSchema);