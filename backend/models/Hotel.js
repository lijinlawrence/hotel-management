import mongoose from 'mongoose';

const addressSchema = new mongoose.Schema({
  street: {
    type: String,
    required: [true, 'Street address is required'],
    trim: true,
  },
  city: {
    type: String,
    required: [true, 'City is required'],
    trim: true,
  },
  state: {
    type: String,
    required: [true, 'State is required'],
    trim: true,
  },
  country: {
    type: String,
    required: [true, 'Country is required'],
    trim: true,
  },
  zipCode: {
    type: String,
    required: [true, 'ZIP code is required'],
    trim: true,
  },
  coordinates: {
    latitude: { type: Number },
    longitude: { type: Number },
  },
});

const contactSchema = new mongoose.Schema({
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email'],
  },
  website: {
    type: String,
    trim: true,
  },
  fax: {
    type: String,
    trim: true,
  },
});

const facilitiesSchema = new mongoose.Schema({
  wifi: { type: Boolean, default: false },
  parking: { type: Boolean, default: false },
  restaurant: { type: Boolean, default: false },
  pool: { type: Boolean, default: false },
  gym: { type: Boolean, default: false },
  spa: { type: Boolean, default: false },
  businessCenter: { type: Boolean, default: false },
  conferenceRooms: { type: Boolean, default: false },
  roomService: { type: Boolean, default: false },
  laundry: { type: Boolean, default: false },
  airportShuttle: { type: Boolean, default: false },
  petFriendly: { type: Boolean, default: false },
  smokingRooms: { type: Boolean, default: false },
  disabledAccess: { type: Boolean, default: false },
});

const hotelSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Hotel name is required'],
    trim: true,
    maxlength: [100, 'Hotel name cannot exceed 100 characters'],
  },
  description: {
    type: String,
    required: [true, 'Hotel description is required'],
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters'],
  },
  address: {
    type: addressSchema,
    required: [true, 'Address is required'],
  },
  contact: {
    type: contactSchema,
    required: [true, 'Contact information is required'],
  },
  category: {
    type: String,
    required: [true, 'Hotel category is required'],
    enum: ['Budget', 'Economy', 'Mid-Range', 'Upscale', 'Luxury', 'Resort'],
  },
  starRating: {
    type: Number,
    required: [true, 'Star rating is required'],
    min: [1, 'Star rating must be at least 1'],
    max: [5, 'Star rating cannot exceed 5'],
  },
  facilities: {
    type: facilitiesSchema,
    default: {},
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
  totalRooms: {
    type: Number,
    required: [true, 'Total rooms count is required'],
    min: [1, 'Hotel must have at least 1 room'],
  },
  checkInTime: {
    type: String,
    required: [true, 'Check-in time is required'],
    match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please enter time in HH:MM format'],
    default: '15:00',
  },
  checkOutTime: {
    type: String,
    required: [true, 'Check-out time is required'],
    match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please enter time in HH:MM format'],
    default: '11:00',
  },
  policies: {
    cancellationPolicy: {
      type: String,
      required: [true, 'Cancellation policy is required'],
      trim: true,
    },
    childPolicy: {
      type: String,
      trim: true,
    },
    petPolicy: {
      type: String,
      trim: true,
    },
    smokingPolicy: {
      type: String,
      trim: true,
    },
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive', 'Under Maintenance', 'Temporarily Closed'],
    default: 'Active',
  },
  taxRate: {
    type: Number,
    required: [true, 'Tax rate is required'],
    min: [0, 'Tax rate cannot be negative'],
    max: [50, 'Tax rate cannot exceed 50%'],
    default: 10,
  },
  currency: {
    type: String,
    required: [true, 'Currency is required'],
    enum: ['USD', 'EUR', 'GBP', 'INR', 'CAD', 'AUD', 'JPY', 'CNY'],
    default: 'USD',
  },
  timezone: {
    type: String,
    required: [true, 'Timezone is required'],
    default: 'UTC',
  },
  manager: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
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

// Indexes for performance
hotelSchema.index({ name: 'text', description: 'text' });
hotelSchema.index({ 'address.city': 1, 'address.country': 1 });
hotelSchema.index({ category: 1, starRating: 1 });
hotelSchema.index({ status: 1 });
hotelSchema.index({ isDeleted: 1 });

// Virtual for average rating
hotelSchema.virtual('averageRating', {
  ref: 'Review',
  localField: '_id',
  foreignField: 'hotel',
  justOne: false,
});

// Virtual for total reviews count
hotelSchema.virtual('totalReviews', {
  ref: 'Review',
  localField: '_id',
  foreignField: 'hotel',
  count: true,
});

// Middleware to exclude soft deleted documents
hotelSchema.pre(/^find/, function(next) {
  this.find({ isDeleted: { $ne: true } });
  next();
});

// Static method to get hotel statistics
hotelSchema.statics.getHotelStats = async function() {
  const stats = await this.aggregate([
    {
      $match: { isDeleted: { $ne: true } }
    },
    {
      $group: {
        _id: '$category',
        count: { $sum: 1 },
        avgStarRating: { $avg: '$starRating' },
        avgTotalRooms: { $avg: '$totalRooms' }
      }
    },
    {
      $sort: { count: -1 }
    }
  ]);
  
  return stats;
};

// Instance method to soft delete
hotelSchema.methods.softDelete = function() {
  this.isDeleted = true;
  this.deletedAt = new Date();
  return this.save();
};

export default mongoose.model('Hotel', hotelSchema);