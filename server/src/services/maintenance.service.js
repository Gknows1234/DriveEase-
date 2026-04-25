const MaintenanceLog = require('../models/MaintenanceLog');
const Vehicle = require('../models/Vehicle');
const Notification = require('../models/Notification');
const User = require('../models/User');

const MAINTENANCE_THRESHOLD_MILES = 5000;

/**
 * Checks if a vehicle needs maintenance based on mileage tracking
 * @param {Object} vehicle - The vehicle document from MongoDB
 * @returns {Boolean} - true if maintenance is needed
 */
const checkPredictiveMaintenance = async (vehicle, io) => {
  if (!vehicle) return false;
  
  // If already in maintenance, skip predicting
  if (vehicle.status === 'maintenance') return true;

  const milesSinceLastService = vehicle.mileage - (vehicle.lastMaintenanceMileage || 0);

  if (milesSinceLastService >= MAINTENANCE_THRESHOLD_MILES) {
    // Optionally: Automatically update vehicle status or add a flag
    // For safety, we will just send an alert to all managers of that branch

    // Check if an alert was already sent recently to avoid spam (optional)
    
    // Find managers for the vehicle's branch
    const managers = await User.find({ branchId: vehicle.branchId, role: { $in: ['manager', 'superadmin'] } });
    
    for (const manager of managers) {
      await Notification.create({
        userId: manager._id,
        type: 'system',
        message: `Predictive Alert: ${vehicle.make} ${vehicle.model} has traveled ${milesSinceLastService} miles since its last service and needs maintenance.`,
        isRead: false
      });

      if (io) {
        io.to(manager._id.toString()).emit('notification', {
          message: `Predictive Alert: ${vehicle.make} ${vehicle.model} needs maintenance.`,
          type: 'warning'
        });
      }
    }
    
    return true; // Indicates it breached threshold
  }
  
  return false;
};

module.exports = {
  checkPredictiveMaintenance,
  MAINTENANCE_THRESHOLD_MILES
};
