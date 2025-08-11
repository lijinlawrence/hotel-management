import mongoose from 'mongoose';

const reservationSchema = new mongoose.Schema({
  reservationNumber: {
    type: String,
    unique: true,
    required: [true, 'Reservation number is required'],
  },
  hotel: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Hotel',
    required: [true, 'Hotel reference is required'],
  },
  room: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Room',
    required: [true, 'Room reference is required'],
  },
  guest: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Guest',
    required: [true, 'Guest reference is required'],
  },
  additionalGuests: [{
    firstName: {
      type: String,
      required: true,
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
    },
    age: {
      type: Number,
      min: [0, 'Age cannot be negative'],
    },
    relationship: {
      type: String,
      trim: true,
    },
  }],
  checkInDate: {
    type: Date,
    required: [true, 'Check-in date is required'],
  },
  checkOutDate: {
    type: Date,
    required: [true, 'Check-out date is required'],
    validate: {
      validator: function(date) {
        return date > this.checkInDate;
      },
      message: 'Check-out date must be after check-in date',
    },
  },
  actualCheckInDate: Date,
  actualCheckOutDate: Date,
  numberOfNights: {
    type: Number,
    required: true,
    min: [1, 'Number of nights must be at least 1'],
  },
  numberOfGuests: {
    adults: {
      type: Number,
      required: [true, 'Number of adults is required'],
      min: [1, 'At least one adult is required'],
    },
    children: {
      type: Number,
      default: 0,
      min: [0, 'Number of children cannot be negative'],
    },
    infants: {
      type: Number,
      default: 0,
      min: [0, 'Number of infants cannot be negative'],
    },
  },
  totalGuests: {
    type: Number,
    required: true,
    min: [1, 'Total guests must be at least 1'],
  },
  source: {
    type: String,
    enum: ['Direct', 'Website', 'Phone', 'Walk-in', 'Travel Agent', 'OTA', 'Corporate', 'Group'],
    required: [true, 'Reservation source is required'],
  },
  channelManager: {
    type: String,
    enum: ['Booking.com', 'Expedia', 'Airbnb', 'Agoda', 'Hotels.com', 'TripAdvisor', 'Other'],
  },
  bookingReference: {
    type: String,
    trim: true,
  },
  rateCode: {
    type: String,
    trim: true,
  },
  roomRate: {
    baseRate: {
      type: Number,
      required: [true, 'Base rate is required'],
      min: [0, 'Base rate cannot be negative'],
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
    finalRate: {
      type: Number,
      required: true,
      min: [0, 'Final rate cannot be negative'],
    },
  },
  totalAmount: {
    roomCharges: {
      type: Number,
      required: true,
      min: [0, 'Room charges cannot be negative'],
    },
    taxes: {
      type: Number,
      default: 0,
      min: [0, 'Taxes cannot be negative'],
    },
    fees: {
      type: Number,
      default: 0,
      min: [0, 'Fees cannot be negative'],
    },
    total: {
      type: Number,
      required: true,
      min: [0, 'Total amount cannot be negative'],
    },
  },
  paymentStatus: {
    type: String,
    enum: ['Pending', 'Partial', 'Paid', 'Refunded', 'Failed'],
    default: 'Pending',
  },
  paymentMethod: {
    type: String,
    enum: ['Cash', 'Credit Card', 'Debit Card', 'Bank Transfer', 'Online Payment', 'Mobile Payment'],
  },
  paymentDetails: {
    cardType: {
      type: String,
      enum: ['Visa', 'Mastercard', 'American Express', 'Discover', 'Other'],
    },
    lastFourDigits: {
      type: String,
      match: [/^\d{4}$/, 'Last four digits must be exactly 4 digits'],
    },
    transactionId: {
      type: String,
      trim: true,
    },
    authorizationCode: {
      type: String,
      trim: true,
    },
  },
  depositAmount: {
    type: Number,
    default: 0,
    min: [0, 'Deposit amount cannot be negative'],
  },
  balanceAmount: {
    type: Number,
    default: 0,
  },
  status: {
    type: String,
    enum: ['Confirmed', 'Cancelled', 'No Show', 'Checked In', 'Checked Out', 'Pending'],
    default: 'Confirmed',
  },
  cancellationReason: {
    type: String,
    trim: true,
  },
  cancellationDate: Date,
  noShowFee: {
    type: Number,
    default: 0,
    min: [0, 'No show fee cannot be negative'],
  },
  specialRequests: {
    type: String,
    trim: true,
    maxlength: [1000, 'Special requests cannot exceed 1000 characters'],
  },
  internalNotes: [{
    note: {
      type: String,
      required: true,
      trim: true,
    },
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    addedAt: {
      type: Date,
      default: Date.now,
    },
  }],
  services: [{
    service: {
      type: String,
      required: true,
      trim: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Service quantity must be at least 1'],
    },
    unitPrice: {
      type: Number,
      required: true,
      min: [0, 'Service unit price cannot be negative'],
    },
    totalPrice: {
      type: Number,
      required: true,
      min: [0, 'Service total price cannot be negative'],
    },
    date: {
      type: Date,
      default: Date.now,
    },
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  }],
  earlyCheckIn: {
    requested: {
      type: Boolean,
      default: false,
    },
    approved: {
      type: Boolean,
      default: false,
    },
    fee: {
      type: Number,
      default: 0,
      min: [0, 'Early check-in fee cannot be negative'],
    },
  },
  lateCheckOut: {
    requested: {
      type: Boolean,
      default: false,
    },
    approved: {
      type: Boolean,
      default: false,
    },
    fee: {
      type: Number,
      default: 0,
      min: [0, 'Late check-out fee cannot be negative'],
    },
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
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

// Indexes for performance
reservationSchema.index({ reservationNumber: 1 }, { unique: true });
reservationSchema.index({ hotel: 1, checkInDate: 1, checkOutDate: 1 });
reservationSchema.index({ room: 1, checkInDate: 1, checkOutDate: 1 });
reservationSchema.index({ guest: 1, checkInDate: -1 });
reservationSchema.index({ status: 1 });
reservationSchema.index({ paymentStatus: 1 });
reservationSchema.index({ source: 1 });
reservationSchema.index({ isDeleted: 1 });
reservationSchema.index({ createdAt: -1 });

// Pre-save middleware to calculate derived fields
reservationSchema.pre('save', function(next) {
  // Calculate number of nights
  if (this.checkInDate && this.checkOutDate) {
    const timeDiff = this.checkOutDate.getTime() - this.checkInDate.getTime();
    this.numberOfNights = Math.ceil(timeDiff / (1000 * 3600 * 24));
  }
  
  // Calculate total guests
  this.totalGuests = this.numberOfGuests.adults + this.numberOfGuests.children + this.numberOfGuests.infants;
  
  // Calculate final rate after discount
  if (this.roomRate.discountAmount > 0) {
    this.roomRate.finalRate = this.roomRate.baseRate - this.roomRate.discountAmount;
  } else if (this.roomRate.discountPercentage > 0) {
    this.roomRate.finalRate = this.roomRate.baseRate * (1 - this.roomRate.discountPercentage / 100);
  } else {
    this.roomRate.finalRate = this.roomRate.baseRate;
  }
  
  // Calculate room charges
  this.totalAmount.roomCharges = this.roomRate.finalRate * this.numberOfNights;
  
  // Calculate balance amount
  this.balanceAmount = this.totalAmount.total - this.depositAmount;
  
  // Generate reservation number if not exists
  if (!this.reservationNumber && this.isNew) {
    this.reservationNumber = this.generateReservationNumber();
  }
  
  next();
});

// Generate unique reservation number
reservationSchema.methods.generateReservationNumber = function() {
  const date = new Date();
  const year = date.getFullYear().toString().substr(-2);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  
  return `RES${year}${month}${day}${random}`;
};

// Virtual for duration in nights
reservationSchema.virtual('duration').get(function() {
  return this.numberOfNights;
});

// Virtual for revenue per night
reservationSchema.virtual('revenuePerNight').get(function() {
  return this.totalAmount.total / this.numberOfNights;
});

// Virtual to check if reservation is active
reservationSchema.virtual('isActive').get(function() {
  const now = new Date();
  return this.status === 'Confirmed' && this.checkInDate <= now && this.checkOutDate > now;
});

// Virtual to check if check-in is today
reservationSchema.virtual('isCheckInToday').get(function() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const checkIn = new Date(this.checkInDate);
  checkIn.setHours(0, 0, 0, 0);
  
  return today.getTime() === checkIn.getTime();
});

// Virtual to check if check-out is today
reservationSchema.virtual('isCheckOutToday').get(function() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const checkOut = new Date(this.checkOutDate);
  checkOut.setHours(0, 0, 0, 0);
  
  return today.getTime() === checkOut.getTime();
});

// Middleware to exclude soft deleted documents
reservationSchema.pre(/^find/, function(next) {
  this.find({ isDeleted: { $ne: true } });
  next();
});

// Static method to check room availability
reservationSchema.statics.isRoomAvailable = async function(roomId, checkIn, checkOut, excludeReservationId = null) {
  const query = {
    room: roomId,
    status: { $in: ['Confirmed', 'Checked In'] },
    $or: [
      {
        checkInDate: { $lt: checkOut },
        checkOutDate: { $gt: checkIn }
      }
    ]
  };
  
  if (excludeReservationId) {
    query._id = { $ne: excludeReservationId };
  }
  
  const conflictingReservation = await this.findOne(query);
  return !conflictingReservation;
};

// Static method to get occupancy rate for a hotel
reservationSchema.statics.getOccupancyRate = async function(hotelId, startDate, endDate) {
  const Room = mongoose.model('Room');
  
  // Get total rooms in hotel
  const totalRooms = await Room.countDocuments({ 
    hotel: hotelId, 
    status: { $ne: 'Out of Order' } 
  });
  
  if (totalRooms === 0) return 0;
  
  // Get occupied room nights
  const occupiedRoomNights = await this.aggregate([
    {
      $match: {
        hotel: mongoose.Types.ObjectId(hotelId),
        status: { $in: ['Confirmed', 'Checked In', 'Checked Out'] },
        checkInDate: { $lt: endDate },
        checkOutDate: { $gt: startDate }
      }
    },
    {
      $project: {
        nights: {
          $divide: [
            { $subtract: ['$checkOutDate', '$checkInDate'] },
            1000 * 60 * 60 * 24
          ]
        }
      }
    },
    {
      $group: {
        _id: null,
        totalOccupiedNights: { $sum: '$nights' }
      }
    }
  ]);
  
  const totalOccupiedNights = occupiedRoomNights.length > 0 ? occupiedRoomNights[0].totalOccupiedNights : 0;
  const totalPossibleNights = totalRooms * Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
  
  return totalPossibleNights > 0 ? (totalOccupiedNights / totalPossibleNights) * 100 : 0;
};

// Instance method to calculate total services cost
reservationSchema.methods.calculateServicesCost = function() {
  return this.services.reduce((total, service) => total + service.totalPrice, 0);
};

// Instance method to check in guest
reservationSchema.methods.checkIn = function(userId) {
  this.status = 'Checked In';
  this.actualCheckInDate = new Date();
  this.modifiedBy = userId;
  
  return this.save();
};

// Instance method to check out guest
reservationSchema.methods.checkOut = function(userId) {
  this.status = 'Checked Out';
  this.actualCheckOutDate = new Date();
  this.modifiedBy = userId;
  
  return this.save();
};

// Instance method to cancel reservation
reservationSchema.methods.cancel = function(reason, userId) {
  this.status = 'Cancelled';
  this.cancellationReason = reason;
  this.cancellationDate = new Date();
  this.modifiedBy = userId;
  
  return this.save();
};

// Instance method to soft delete
reservationSchema.methods.softDelete = function() {
  this.isDeleted = true;
  this.deletedAt = new Date();
  return this.save();
};

export default mongoose.model('Reservation', reservationSchema);