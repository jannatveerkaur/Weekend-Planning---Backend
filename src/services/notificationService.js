// Notification Service
const admin = require('firebase-admin');
const Notification = require('../models/Notification');
const User = require('../models/User');
const { sendEmail } = require('../utils/sendEmail');

/**
 * Create and send notification
 */
const createNotification = async (notificationData) => {
  try {
    const notification = new Notification(notificationData);
    await notification.save();

    // Send via email if configured
    if (
      notificationData.sentVia.includes('email') &&
      notificationData.recipient
    ) {
      const user = await User.findById(notificationData.recipient);
      if (user && user.settings.emailNotifications) {
        await sendEmail(
          user.email,
          notificationData.title,
          notificationData.message
        );
      }
    }

    // Send push notification if configured
    if (
      notificationData.sentVia.includes('push') &&
      notificationData.recipient
    ) {
      await sendPushNotification(
        notificationData.recipient,
        notificationData.title,
        notificationData.message
      );
    }

    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
};

/**
 * Send push notification via Firebase
 */
const sendPushNotification = async (userId, title, message) => {
  try {
    // Get user's FCM tokens from their device info
    const user = await User.findById(userId);

    if (!user || !user.fcmToken) {
      return null;
    }

    const payload = {
      notification: {
        title,
        body: message,
      },
    };

    const response = await admin
      .messaging()
      .send({
        ...payload,
        token: user.fcmToken,
      });

    console.log('Push notification sent:', response);
    return response;
  } catch (error) {
    console.error('Error sending push notification:', error);
    throw error;
  }
};

/**
 * Send event reminder notifications
 */
const sendEventReminders = async (eventId) => {
  try {
    const Event = require('../models/Event');
    const event = await Event.findById(eventId).populate('attendees.userId');

    if (!event) {
      throw new Error('Event not found');
    }

    const reminders = [];

    for (const attendee of event.attendees) {
      if (attendee.status === 'going') {
        const notification = await createNotification({
          recipient: attendee.userId._id,
          type: 'event_reminder',
          title: `Reminder: ${event.title}`,
          message: `Your event "${event.title}" is coming up soon at ${event.location}`,
          relatedEvent: eventId,
          priority: 'high',
          sentVia: ['in-app', 'push', 'email'],
        });

        reminders.push(notification);
      }
    }

    return reminders;
  } catch (error) {
    console.error('Error sending event reminders:', error);
    throw error;
  }
};

/**
 * Send poll reminders
 */
const sendPollReminders = async (pollId) => {
  try {
    const Poll = require('../models/Poll');
    const Group = require('../models/Group');

    const poll = await Poll.findById(pollId).populate('group');

    if (!poll) {
      throw new Error('Poll not found');
    }

    const group = await Group.findById(poll.group._id).populate('members.userId');

    const reminders = [];

    for (const member of group.members) {
      // Check if user hasn't voted yet
      const hasVoted = poll.options.some((option) =>
        option.voters.includes(member.userId._id)
      );

      if (!hasVoted) {
        const notification = await createNotification({
          recipient: member.userId._id,
          type: 'poll_reminder',
          title: `Poll: ${poll.title}`,
          message: `Vote on poll "${poll.title}" before it expires`,
          relatedPoll: pollId,
          relatedGroup: poll.group,
          priority: 'normal',
          sentVia: ['in-app', 'push'],
        });

        reminders.push(notification);
      }
    }

    return reminders;
  } catch (error) {
    console.error('Error sending poll reminders:', error);
    throw error;
  }
};

/**
 * Send group invitation notification
 */
const sendGroupInvitation = async (recipientId, groupId) => {
  try {
    const notification = await createNotification({
      recipient: recipientId,
      type: 'group_invitation',
      title: 'Group Invitation',
      message: `You've been invited to join a group`,
      relatedGroup: groupId,
      priority: 'high',
      sentVia: ['in-app', 'push', 'email'],
    });

    return notification;
  } catch (error) {
    console.error('Error sending group invitation:', error);
    throw error;
  }
};

/**
 * Mark notifications as read
 */
const markAsRead = async (notificationIds) => {
  try {
    const result = await Notification.updateMany(
      { _id: { $in: notificationIds } },
      {
        isRead: true,
        readAt: new Date(),
      }
    );

    return result;
  } catch (error) {
    console.error('Error marking notifications as read:', error);
    throw error;
  }
};

/**
 * Get unread notifications count
 */
const getUnreadCount = async (userId) => {
  try {
    const count = await Notification.countDocuments({
      recipient: userId,
      isRead: false,
    });

    return count;
  } catch (error) {
    console.error('Error getting unread count:', error);
    throw error;
  }
};

/**
 * Delete notification
 */
const deleteNotification = async (notificationId) => {
  try {
    const result = await Notification.findByIdAndDelete(notificationId);
    return result;
  } catch (error) {
    console.error('Error deleting notification:', error);
    throw error;
  }
};

module.exports = {
  createNotification,
  sendPushNotification,
  sendEventReminders,
  sendPollReminders,
  sendGroupInvitation,
  markAsRead,
  getUnreadCount,
  deleteNotification,
};
