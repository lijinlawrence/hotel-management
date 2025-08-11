import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema({
  hotel: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Hotel',
    required: [true, 'Hotel reference is required'],
  },
  roomNumber: {
    type: String,
    required: [true, 'Room number is required'],
    trim: true,
    maxlength: [10, 'Room number cannot exceed 10 characters'],
  },
  roomType: {
    type: String,
    required: [true, 'Room type is required'],
    enum: ['Single', 'Double', 'Twin', 'Triple', 'Suite', 'Family', 'Executive', 'Presidential', 'Connecting'],
  },
  bedType: {
    type: String,
    required: [true, 'Bed type is required'],
    enum: ['Single', 'Double', 'Queen', 'King', 'Twin', 'Sofa Bed', 'Bunk Bed'],
  },
  bedCount: {
    type: Number,
    required: [true, 'Bed count is required'],
    min: [1, 'Bed count must be at least 1'],
    max: [10, 'Bed count cannot exceed 10'],
  },
  maxOccupancy: {
    type: Number,
    required: [true, 'Maximum occupancy is required'],
    min: [1, 'Maximum occupancy must be at least 1'],
    max: [20, 'Maximum occupancy cannot exceed 20'],
  },
  size: {
    value: {
      type: Number,
      required: [true, 'Room size is required'],
      min: [10, 'Room size must be at least 10'],
    },
    unit: {
      type: String,
      enum: ['sqft', 'sqm'],
      default: 'sqft',
    },
  },
  floor: {
    type: Number,
    required: [true, 'Floor number is required'],
    min: [0, 'Floor cannot be negative'],
  },
  view: {
    type: String,
    enum: ['City', 'Ocean', 'Mountain', 'Garden', 'Pool', 'Courtyard', 'Street', 'Interior'],
    default: 'Interior',
  },
  amenities: [{
    type: String,
    enum: [
      'Air Conditioning', 'Heating', 'Wi-Fi', 'TV', 'Cable/Satellite TV', 'Pay-per-view',
      'Mini Bar', 'Refrigerator', 'Coffee Maker', 'Tea Kettle', 'Room Service',
      'Safe', 'Iron/Ironing Board', 'Hair Dryer', 'Bathrobe', 'Slippers',
      'Telephone', 'Desk', 'Sitting Area', 'Balcony', 'Terrace', 'Jacuzzi',
      'Kitchenette', 'Microwave', 'Dishwasher', 'Washing Machine', 'Dryer'
    ],
  }],
  basePrice: {
    type: Number,
    required: [true, 'Base price is required'],
    min: [0, 'Base price cannot be negative'],
  },
  discountPercentage: {
    type: Number,
    default: 0,
    min: [0, 'Discount cannot be negative'],
    max: [100, 'Discount cannot exceed 100%'],
  },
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
  status: {
    type: String,
    enum: ['Available', 'Occupied', 'Reserved', 'Out of Order', 'Under Maintenance', 'Blocked'],
    default: 'Available',
  },
  currentReservation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Reservation',
  },
  lastCleaned: {
    type: Date,
    default: Date.now,
  },
  cleaningStatus: {
    type: String,
    enum: ['Clean', 'Dirty', 'Inspected', 'Out of Order'],
    default: 'Clean',
  },
  maintenanceNotes: [{
    note: {
      type: String,
      trim: true,
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    reportedAt: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['Open', 'In Progress', 'Resolved'],
      default: 'Open',
    },
    resolvedAt: Date,
    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  }],
  smoking: {
    type: Boolean,
    default: false,
  },
  accessible: {
    type: Boolean,
    default: false,
  },
  connecting: {
    type: Boolean,
    default: false,
  },
  connectingRooms: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Room',
  }],
  isDeleted: {
    type: Boolean,
    default: false,
  },
  deletedAt: {
    type: Date,
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Compound index to ensure unique room numbers per hotel
roomSchema.index({ hotel: 1, roomNumber: 1 }, { unique: true });
roomSchema.index({ hotel: 1, status: 1 });
roomSchema.index({ roomType: 1, status: 1 });
roomSchema.index({ floor: 1, status: 1 });
roomSchema.index({ isDeleted: 1 });

// Virtual for current price after discount
roomSchema.virtual('currentPrice').get(function() {
  return this.basePrice * (1 - this.discountPercentage / 100);
});

// Virtual for availability status
roomSchema.virtual('isAvailable').get(function() {
  return this.status === 'Available';
});

// Middleware to exclude soft deleted documents
roomSchema.pre(/^find/, function(next) {
  this.find({ isDeleted: { $ne: true } });
  next();
});

// Static method to get room availability for date range
roomSchema.statics.getAvailableRooms = async function(hotelId, checkIn, checkOut, roomType = null) {
  const Reservation = mongoose.model('Reservation');
  
  const matchConditions = {
    hotel: mongoose.Types.ObjectId(hotelId),
    status: 'Available',
    isDeleted: { $ne: true }
  };
  
  if (roomType) {
    matchConditions.roomType = roomType;
  }
  
  // Find rooms that don't have overlapping reservations
  const unavailableRooms = await Reservation.distinct('room', {
    hotel: mongoose.Types.ObjectId(hotelId),
    status: { $in: ['Confirmed', 'Checked In'] },
    $or: [
      {
        checkInDate: { $lt: checkOut },
        checkOutDate: { $gt: checkIn }
      }
    ]
  });
  
  matchConditions._id = { $nin: unavailableRooms };
  
  return this.find(matchConditions).populate('hotel', 'name address');
};

// Instance method to check if room is available for date range
roomSchema.methods.isAvailableForDates = async function(checkIn, checkOut) {
  if (this.status !== 'Available') return false;
  
  const Reservation = mongoose.model('Reservation');
  
  const overlappingReservation = await Reservation.findOne({
    room: this._id,
    status: { $in: ['Confirmed', 'Checked In'] },
    $or: [
      {
        checkInDate: { $lt: checkOut },
        checkOutDate: { $gt: checkIn }
      }
    ]
  });
  
  return !overlappingReservation;
};

// Instance method to soft delete
roomSchema.methods.softDelete = function() {
  this.isDeleted = true;
  this.deletedAt = new Date();
  return this.save();
};

export default mongoose.model('Room', roomSchema);