const Notification = require('../models/Notification');

/**
 * Create a notification and optionally emit via Socket.io
 */
const createNotification = async (userId, type, message, io) => {
  try {
    const notification = await Notification.create({
      userId,
      type,
      message
    });

    // Emit via Socket.io if available
    if (io) {
      io.to(userId.toString()).emit('notification', {
        _id: notification._id,
        type,
        message,
        isRead: false,
        createdAt: notification.createdAt
      });
    }

    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
    return null;
  }
};

module.exports = { createNotification };
