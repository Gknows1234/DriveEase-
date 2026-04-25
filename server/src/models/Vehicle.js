const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema({
  branchId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Branch',
    required: [true, 'Branch is required']
  },
  make: {
    type: String,
    required: [true, 'Vehicle make is required'],
    trim: true
  },
  model: {
    type: String,
    required: [true, 'Vehicle model is required'],
    trim: true
  },
  year: {
    type: Number,
    required: [true, 'Year is required'],
    min: [2000, 'Year must be 2000 or later'],
    max: [2030, 'Year cannot exceed 2030']
  },
  type: {
    type: String,
    enum: {
      values: ['sedan', 'SUV', 'truck', 'van', 'luxury'],
      message: '{VALUE} is not a valid vehicle type'
    },
    required: [true, 'Vehicle type is required']
  },
  fuelType: {
    type: String,
    enum: {
      values: ['petrol', 'diesel', 'electric', 'hybrid'],
      message: '{VALUE} is not a valid fuel type'
    },
    required: [true, 'Fuel type is required']
  },
  transmission: {
    type: String,
    enum: {
      values: ['manual', 'automatic'],
      message: '{VALUE} is not a valid transmission type'
    },
    required: [true, 'Transmission type is required']
  },
  seats: {
    type: Number,
    required: [true, 'Number of seats is required'],
    min: [2, 'Must have at least 2 seats'],
    max: [15, 'Cannot exceed 15 seats']
  },
  pricePerDay: {
    type: Number,
    required: [true, 'Price per day is required'],
    min: [1, 'Price must be positive']
  },
  status: {
    type: String,
    enum: {
      values: ['available', 'rented', 'maintenance'],
      message: '{VALUE} is not a valid status'
    },
    default: 'available'
  },
  images: [{
    type: String // Local file paths
  }],
  mileage: {
    type: Number,
    default: 0,
    min: [0, 'Mileage cannot be negative']
  },
  lastMaintenanceMileage: {
    type: Number,
    default: 0,
    min: [0, 'Mileage cannot be negative']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  features: [{
    type: String,
    trim: true
  }],
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  totalReviews: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: true
});

// Indexes for search and filtering
vehicleSchema.index({ branchId: 1, status: 1 });
vehicleSchema.index({ type: 1 });
vehicleSchema.index({ pricePerDay: 1 });
vehicleSchema.index({ make: 'text', model: 'text', description: 'text' });

module.exports = mongoose.model('Vehicle', vehicleSchema);
