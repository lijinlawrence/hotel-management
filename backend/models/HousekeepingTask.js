import mongoose from 'mongoose';

const housekeepingTaskSchema = new mongoose.Schema({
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
  taskType: {
    type: String,
    required: [true, 'Task type is required'],
    enum: [
      'Cleaning',
      'Deep Cleaning',
      'Maintenance Check',
      'Inspection',
      'Restocking',
      'Laundry Collection',
      'Laundry Delivery',
      'Minibar Refill',
      'Repair Request',
      'Pest Control',
      'Special Request'
    ],
  },
  priority: {
    type: String,
    enum: ['Low', 'Normal', 'High', 'Urgent'],
    default: 'Normal',
  },
  status: {
    type: String,
    enum: ['Pending', 'In Progress', 'Completed', 'Cancelled', 'On Hold'],
    default: 'Pending',
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  estimatedDuration: {
    type: Number, // in minutes
    min: [1, 'Estimated duration must be at least 1 minute'],
  },
  actualDuration: {
    type: Number, // in minutes
    min: [0, 'Actual duration cannot be negative'],
  },
  scheduledDate: {
    type: Date,
    required: [true, 'Scheduled date is required'],
  },
  scheduledTime: {
    type: String,
    required: [true, 'Scheduled time is required'],
    match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please enter time in HH:MM format'],
  },
  startedAt: Date,
  completedAt: Date,
  description: {
    type: String,
    required: [true, 'Task description is required'],
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters'],
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [1000, 'Notes cannot exceed 1000 characters'],
  },
  completionNotes: {
    type: String,
    trim: true,
    maxlength: [1000, 'Completion notes cannot exceed 1000 characters'],
  },
  checklist: [{
    item: {
      type: String,
      required: true,
      trim: true,
    },
    completed: {
      type: Boolean,
      default: false,
    },
    notes: {
      type: String,
      trim: true,
    },
  }],
  supplies: [{
    item: {
      type: String,
      required: true,
      trim: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Supply quantity must be at least 1'],
    },
    unit: {
      type: String,
      enum: ['Pieces', 'Bottles', 'Packets', 'Rolls', 'Liters', 'Kilograms', 'Sets'],
      default: 'Pieces',
    },
    used: {
      type: Number,
      default: 0,
      min: [0, 'Used quantity cannot be negative'],
    },
  }],
  issues: [{
    type: {
      type: String,
      required: true,
      enum: [
        'Damage',
        'Missing Item',
        'Malfunction',
        'Cleanliness Issue',
        'Maintenance Required',
        'Supply Shortage',
        'Guest Complaint',
        'Other'
      ],
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    severity: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Medium',
    },
    reportedAt: {
      type: Date,
      default: Date.now,
    },
    resolvedAt: Date,
    resolved: {
      type: Boolean,
      default: false,
    },
    resolutionNotes: {
      type: String,
      trim: true,
    },
  }],
  qualityRating: {
    type: Number,
    min: [1, 'Quality rating must be at least 1'],
    max: [5, 'Quality rating cannot exceed 5'],
  },
  inspectedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  inspectionDate: Date,
  inspectionNotes: {
    type: String,
    trim: true,
  },
  photos: [{
    url: {
      type: String,
      required: true,
    },
    caption: {
      type: String,
      trim: true,
    },
    takenAt: {
      type: Date,
      default: Date.now,
    },
    type: {
      type: String,
      enum: ['Before', 'During', 'After', 'Issue', 'Completion'],
    },
  }],
  recurring: {
    isRecurring: {
      type: Boolean,
      default: false,
    },
    frequency: {
      type: String,
      enum: ['Daily', 'Weekly', 'Monthly', 'Quarterly', 'Annually'],
    },
    nextOccurrence: Date,
    lastOccurrence: Date,
  },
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
housekeepingTaskSchema.index({ hotel: 1, scheduledDate: 1 });
housekeepingTaskSchema.index({ room: 1, scheduledDate: 1 });
housekeepingTaskSchema.index({ assignedTo: 1, status: 1 });
housekeepingTaskSchema.index({ taskType: 1, status: 1 });
housekeepingTaskSchema.index({ priority: 1, scheduledDate: 1 });
housekeepingTaskSchema.index({ status: 1 });
housekeepingTaskSchema.index({ isDeleted: 1 });
housekeepingTaskSchema.index({ createdAt: -1 });

// Virtual for scheduled datetime
housekeepingTaskSchema.virtual('scheduledDateTime').get(function() {
  if (!this.scheduledDate || !this.scheduledTime) return null;
  
  const date = new Date(this.scheduledDate);
  const [hours, minutes] = this.scheduledTime.split(':').map(Number);
  date.setHours(hours, minutes, 0, 0);
  
  return date;
});

// Virtual for completion percentage of checklist
housekeepingTaskSchema.virtual('checklistCompletionPercentage').get(function() {
  if (!this.checklist || this.checklist.length === 0) return 100;
  
  const completedItems = this.checklist.filter(item => item.completed).length;
  return Math.round((completedItems / this.checklist.length) * 100);
});

// Virtual to check if task is overdue
housekeepingTaskSchema.virtual('isOverdue').get(function() {
  if (this.status === 'Completed' || this.status === 'Cancelled') return false;
  
  const scheduledDateTime = this.scheduledDateTime;
  if (!scheduledDateTime) return false;
  
  return scheduledDateTime < new Date();
});

// Virtual for task duration
housekeepingTaskSchema.virtual('duration').get(function() {
  if (!this.startedAt || !this.completedAt) return null;
  
  const duration = this.completedAt.getTime() - this.startedAt.getTime();
  return Math.round(duration / (1000 * 60)); // in minutes
});

// Middleware to exclude soft deleted documents
housekeepingTaskSchema.pre(/^find/, function(next) {
  this.find({ isDeleted: { $ne: true } });
  next();
});

// Pre-save middleware to update actual duration and set completion date
housekeepingTaskSchema.pre('save', function(next) {
  // Update actual duration when task is completed
  if (this.status === 'Completed' && this.startedAt && this.completedAt) {
    const duration = this.completedAt.getTime() - this.startedAt.getTime();
    this.actualDuration = Math.round(duration / (1000 * 60)); // in minutes
  }
  
  // Set completion date when status changes to completed
  if (this.status === 'Completed' && !this.completedAt) {
    this.completedAt = new Date();
  }
  
  // Create next recurring task if applicable
  if (this.recurring.isRecurring && this.status === 'Completed' && this.isModified('status')) {
    this.scheduleNextRecurrence();
  }
  
  next();
});

// Method to start task
housekeepingTaskSchema.methods.startTask = function(userId) {
  this.status = 'In Progress';
  this.startedAt = new Date();
  this.modifiedBy = userId;
  
  return this.save();
};

// Method to complete task
housekeepingTaskSchema.methods.completeTask = function(completionData, userId) {
  this.status = 'Completed';
  this.completedAt = new Date();
  this.completionNotes = completionData.notes;
  this.qualityRating = completionData.rating;
  
  if (completionData.checklist) {
    this.checklist = completionData.checklist;
  }
  
  if (completionData.issues) {
    this.issues.push(...completionData.issues);
  }
  
  this.modifiedBy = userId;
  
  return this.save();
};

// Method to schedule next recurring task
housekeepingTaskSchema.methods.scheduleNextRecurrence = function() {
  if (!this.recurring.isRecurring) return;
  
  const nextDate = new Date(this.scheduledDate);
  
  switch (this.recurring.frequency) {
    case 'Daily':
      nextDate.setDate(nextDate.getDate() + 1);
      break;
    case 'Weekly':
      nextDate.setDate(nextDate.getDate() + 7);
      break;
    case 'Monthly':
      nextDate.setMonth(nextDate.getMonth() + 1);
      break;
    case 'Quarterly':
      nextDate.setMonth(nextDate.getMonth() + 3);
      break;
    case 'Annually':
      nextDate.setFullYear(nextDate.getFullYear() + 1);
      break;
  }
  
  this.recurring.nextOccurrence = nextDate;
  this.recurring.lastOccurrence = new Date();
  
  // Create the next recurring task
  const nextTask = new this.constructor({
    hotel: this.hotel,
    room: this.room,
    taskType: this.taskType,
    priority: this.priority,
    scheduledDate: nextDate,
    scheduledTime: this.scheduledTime,
    description: this.description,
    estimatedDuration: this.estimatedDuration,
    checklist: this.checklist.map(item => ({ ...item.toObject(), completed: false })),
    recurring: {
      isRecurring: true,
      frequency: this.recurring.frequency,
    },
    createdBy: this.createdBy,
  });
  
  return nextTask.save();
};

// Static method to get daily housekeeping schedule
housekeepingTaskSchema.statics.getDailySchedule = async function(hotelId, date) {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);
  
  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);
  
  const tasks = await this.find({
    hotel: hotelId,
    scheduledDate: { $gte: startOfDay, $lte: endOfDay },
    status: { $ne: 'Cancelled' }
  })
  .populate('room', 'roomNumber floor')
  .populate('assignedTo', 'firstName lastName')
  .sort({ scheduledTime: 1 });
  
  return tasks;
};

// Static method to get task statistics
housekeepingTaskSchema.statics.getTaskStats = async function(hotelId, startDate, endDate) {
  const stats = await this.aggregate([
    {
      $match: {
        hotel: mongoose.Types.ObjectId(hotelId),
        scheduledDate: { $gte: startDate, $lte: endDate },
        isDeleted: { $ne: true }
      }
    },
    {
      $group: {
        _id: {
          status: '$status',
          taskType: '$taskType'
        },
        count: { $sum: 1 },
        avgDuration: { $avg: '$actualDuration' },
        avgRating: { $avg: '$qualityRating' }
      }
    },
    {
      $group: {
        _id: '$_id.status',
        taskTypes: {
          $push: {
            type: '$_id.taskType',
            count: '$count',
            avgDuration: '$avgDuration',
            avgRating: '$avgRating'
          }
        },
        totalTasks: { $sum: '$count' }
      }
    }
  ]);
  
  return stats;
};

// Instance method to soft delete
housekeepingTaskSchema.methods.softDelete = function() {
  this.isDeleted = true;
  this.deletedAt = new Date();
  this.status = 'Cancelled';
  return this.save();
};

export default mongoose.model('HousekeepingTask', housekeepingTaskSchema);