const mongoose = require('mongoose');

const maintenanceLogSchema = new mongoose.Schema({
  vehicleId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vehicle',
    required: [true, 'Vehicle is required']
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  date: {
    type: Date,
    required: [true, 'Maintenance date is required'],
    default: Date.now
  },
  cost: {
    type: Number,
    required: [true, 'Cost is required'],
    min: [0, 'Cost cannot be negative']
  },
  mileageAtMaintenance: {
    type: Number,
    required: [true, 'Vehicle mileage at maintenance is required'],
    min: [0, 'Mileage cannot be negative']
  },
  nextDueDate: {
    type: Date
  },
  completedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

maintenanceLogSchema.index({ vehicleId: 1 });
maintenanceLogSchema.index({ nextDueDate: 1 });

module.exports = mongoose.model('MaintenanceLog', maintenanceLogSchema);
