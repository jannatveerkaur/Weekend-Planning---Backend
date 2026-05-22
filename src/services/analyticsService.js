// Analytics Service
const User = require('../models/User');
const Group = require('../models/Group');
const Event = require('../models/Event');
const Poll = require('../models/Poll');
const Message = require('../models/Message');
const Notification = require('../models/Notification');

/**
 * Get user engagement metrics
 */
const getUserEngagement = async (userId) => {
  try {
    const user = await User.findById(userId);

    if (!user) {
      throw new Error('User not found');
    }

    // Calculate metrics
    const groupCount = await Group.countDocuments({
      'members.userId': userId,
    });

    const eventCount = await Event.countDocuments({
      'attendees.userId': userId,
    });

    const messageCount = await Message.countDocuments({ sender: userId });

    const pollVoteCount = await Poll.countDocuments({
      'options.voters': userId,
    });

    const notificationCount = await Notification.countDocuments({
      recipient: userId,
    });

    const unreadNotifications = await Notification.countDocuments({
      recipient: userId,
      isRead: false,
    });

    return {
      userId,
      userName: user.name,
      groupCount,
      eventCount,
      messageCount,
      pollVoteCount,
      notificationCount,
      unreadNotifications,
      friendCount: user.friends.length,
      followerCount: user.followers.length,
      engagementScore: (groupCount + eventCount + messageCount + pollVoteCount) * 10,
    };
  } catch (error) {
    console.error('Error getting user engagement:', error);
    throw error;
  }
};

/**
 * Get platform analytics
 */
const getPlatformAnalytics = async () => {
  try {
    const totalUsers = await User.countDocuments({ accountStatus: 'active' });
    const totalGroups = await Group.countDocuments({ status: 'active' });
    const totalEvents = await Event.countDocuments({ status: 'scheduled' });
    const totalMessages = await Message.countDocuments();
    const totalPolls = await Poll.countDocuments();

    // Get active users (last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const activeUsers = await User.countDocuments({
      lastSeen: { $gte: thirtyDaysAgo },
    });

    // Get event attendance rate
    const eventAttendance = await Event.aggregate([
      {
        $group: {
          _id: null,
          totalAttendees: {
            $sum: { $size: '$attendees' },
          },
          averageAttendees: {
            $avg: { $size: '$attendees' },
          },
        },
      },
    ]);

    return {
      totalUsers,
      activeUsers,
      activeUserPercentage: ((activeUsers / totalUsers) * 100).toFixed(2) + '%',
      totalGroups,
      totalEvents,
      totalMessages,
      totalPolls,
      eventAttendance: eventAttendance[0] || { totalAttendees: 0, averageAttendees: 0 },
    };
  } catch (error) {
    console.error('Error getting platform analytics:', error);
    throw error;
  }
};

/**
 * Get group analytics
 */
const getGroupAnalytics = async (groupId) => {
  try {
    const group = await Group.findById(groupId).populate('members.userId');

    if (!group) {
      throw new Error('Group not found');
    }

    const eventCount = await Event.countDocuments({ group: groupId });
    const messageCount = await Message.countDocuments({ group: groupId });
    const pollCount = await Poll.countDocuments({ group: groupId });

    // Get activity trend (last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const messageTrend = await Message.aggregate([
      {
        $match: {
          group: group._id,
          createdAt: { $gte: thirtyDaysAgo },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    return {
      groupId,
      groupName: group.name,
      memberCount: group.members.length,
      eventCount,
      messageCount,
      pollCount,
      createdAt: group.createdAt,
      messageTrend,
    };
  } catch (error) {
    console.error('Error getting group analytics:', error);
    throw error;
  }
};

/**
 * Get event analytics
 */
const getEventAnalytics = async (eventId) => {
  try {
    const event = await Event.findById(eventId)
      .populate('attendees.userId')
      .populate('creator');

    if (!event) {
      throw new Error('Event not found');
    }

    const interestedCount = event.attendees.filter(
      (a) => a.status === 'interested'
    ).length;
    const goingCount = event.attendees.filter((a) => a.status === 'going').length;
    const maybeCount = event.attendees.filter((a) => a.status === 'maybe').length;
    const notGoingCount = event.attendees.filter(
      (a) => a.status === 'not_going'
    ).length;

    return {
      eventId,
      eventName: event.title,
      createdBy: event.creator.name,
      totalAttendees: event.attendees.length,
      interested: interestedCount,
      going: goingCount,
      maybe: maybeCount,
      notGoing: notGoingCount,
      attendanceRate: (
        (goingCount / event.attendees.length) *
        100
      ).toFixed(2) + '%',
      eventDate: event.startTime,
    };
  } catch (error) {
    console.error('Error getting event analytics:', error);
    throw error;
  }
};

/**
 * Get top activities
 */
const getTopActivities = async (limit = 10) => {
  try {
    const Activity = require('../models/Activity');

    const topActivities = await Activity.find({ status: 'active' })
      .sort({ popularity: -1, rating: -1 })
      .limit(limit);

    return topActivities;
  } catch (error) {
    console.error('Error getting top activities:', error);
    throw error;
  }
};

module.exports = {
  getUserEngagement,
  getPlatformAnalytics,
  getGroupAnalytics,
  getEventAnalytics,
  getTopActivities,
};
