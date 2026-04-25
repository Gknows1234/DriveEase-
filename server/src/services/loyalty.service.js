const User = require('../models/User');

/**
 * Add loyalty points to a user (1 point per ₹1 spent)
 */
const addLoyaltyPoints = async (userId, points) => {
  try {
    await User.findByIdAndUpdate(userId, {
      $inc: { loyaltyPoints: points }
    });
    return true;
  } catch (error) {
    console.error('Error adding loyalty points:', error);
    return false;
  }
};

/**
 * Calculate loyalty discount
 * 100 points = ₹500 discount (INR)
 * Max 20% of total price
 */
const calculateLoyaltyDiscount = (loyaltyPoints, totalPrice) => {
  const maxDiscount = Math.floor(loyaltyPoints / 100) * 500;
  const twentyPercent = totalPrice * 0.2;
  return Math.min(maxDiscount, twentyPercent);
};

/**
 * Deduct loyalty points after redemption
 */
const deductLoyaltyPoints = async (userId, discountAmount) => {
  // 100 pts = ₹500, so points to deduct = ceil(discount / 500) * 100
  const pointsToDeduct = Math.ceil(discountAmount / 500) * 100;
  await User.findByIdAndUpdate(userId, {
    $inc: { loyaltyPoints: -pointsToDeduct }
  });
  return pointsToDeduct;
};

module.exports = { addLoyaltyPoints, calculateLoyaltyDiscount, deductLoyaltyPoints };
