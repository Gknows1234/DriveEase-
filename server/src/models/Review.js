const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: [true, 'Booking is required'],
    unique: true // One review per booking
  },
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Customer is required']
  },
  vehicleId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vehicle',
    required: [true, 'Vehicle is required']
  },
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot exceed 5']
  },
  comment: {
    type: String,
    trim: true,
    maxlength: [1000, 'Comment cannot exceed 1000 characters']
  }
}, {
  timestamps: true
});

reviewSchema.index({ vehicleId: 1 });
reviewSchema.index({ customerId: 1 });

// Static method: calculate and update vehicle average rating
reviewSchema.statics.calcAverageRating = async function(vehicleId) {
  const stats = await this.aggregate([
    { $match: { vehicleId } },
    {
      $group: {
        _id: '$vehicleId',
        avgRating: { $avg: '$rating' },
        numReviews: { $sum: 1 }
      }
    }
  ]);

  if (stats.length > 0) {
    await mongoose.model('Vehicle').findByIdAndUpdate(vehicleId, {
      averageRating: Math.round(stats[0].avgRating * 10) / 10,
      totalReviews: stats[0].numReviews
    });
  } else {
    await mongoose.model('Vehicle').findByIdAndUpdate(vehicleId, {
      averageRating: 0,
      totalReviews: 0
    });
  }
};

// Trigger rating recalculation after save
reviewSchema.post('save', function() {
  this.constructor.calcAverageRating(this.vehicleId);
});

module.exports = mongoose.model('Review', reviewSchema);
