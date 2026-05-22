// Scheduling Service with Greedy Algorithm
const User = require('../models/User');

/**
 * Greedy Scheduling Algorithm to find common free time slots
 * Finds optimal meeting times by comparing user availability
 */
class SchedulingEngine {
  /**
   * Convert time string to minutes (e.g., "10:00" -> 600)
   */
  timeToMinutes(time) {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }

  /**
   * Convert minutes to time string (e.g., 600 -> "10:00")
   */
  minutesToTime(minutes) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
  }

  /**
   * Find common free slots using greedy approach
   * Minimizes conflicts and finds earliest available slots
   */
  findCommonSlots(userAvailability, dayOfWeek, slotDuration = 60) {
    const slots = userAvailability[dayOfWeek] || [];

    if (!slots || slots.length === 0) {
      return [];
    }

    // Convert all slots to minutes for easier calculation
    const allRanges = [];
    for (const slot of slots) {
      const [start, end] = slot.split('-');
      allRanges.push({
        start: this.timeToMinutes(start),
        end: this.timeToMinutes(end),
      });
    }

    // Sort by start time
    allRanges.sort((a, b) => a.start - b.start);

    // Merge overlapping ranges
    const merged = [];
    for (const range of allRanges) {
      if (
        merged.length > 0 &&
        merged[merged.length - 1].end >= range.start
      ) {
        merged[merged.length - 1].end = Math.max(
          merged[merged.length - 1].end,
          range.end
        );
      } else {
        merged.push(range);
      }
    }

    // Extract slots of requested duration
    const availableSlots = [];
    for (const range of merged) {
      let currentStart = range.start;
      while (currentStart + slotDuration <= range.end) {
        availableSlots.push({
          start: this.minutesToTime(currentStart),
          end: this.minutesToTime(currentStart + slotDuration),
        });
        currentStart += slotDuration;
      }
    }

    return availableSlots;
  }

  /**
   * Find intersection of multiple users' availability
   * Uses greedy approach to find common slots
   */
  findGroupAvailability(usersAvailability, dayOfWeek, slotDuration = 60) {
    if (usersAvailability.length === 0) {
      return [];
    }

    // Get all users' slots for the day
    const allSlots = usersAvailability.map((avail) =>
      this.findCommonSlots(avail, dayOfWeek, slotDuration)
    );

    // Find intersection - slots common to all users
    const commonSlots = [];

    // If any user has no availability, return empty
    if (allSlots.some((slots) => slots.length === 0)) {
      return [];
    }

    // Use first user's slots as base
    for (const slot of allSlots[0]) {
      const slotStart = this.timeToMinutes(slot.start);
      const slotEnd = this.timeToMinutes(slot.end);

      // Check if this slot is available for all other users
      let isCommon = true;
      for (let i = 1; i < allSlots.length; i++) {
        const userSlots = allSlots[i];
        const hasConflict = userSlots.some((s) => {
          const otherStart = this.timeToMinutes(s.start);
          const otherEnd = this.timeToMinutes(s.end);
          return !(slotEnd <= otherStart || slotStart >= otherEnd);
        });

        if (!hasConflict) {
          isCommon = false;
          break;
        }
      }

      if (isCommon) {
        commonSlots.push(slot);
      }
    }

    return commonSlots;
  }
}

const schedulingEngine = new SchedulingEngine();

/**
 * Get available slots for a group of users
 */
const getGroupAvailability = async (userIds, dayOfWeek, slotDuration = 60) => {
  try {
    const users = await User.find({ _id: { $in: userIds } });

    if (users.length !== userIds.length) {
      throw new Error('Some users not found');
    }

    // Get availability for each user
    const usersAvailability = users.map((user) =>
      Object.fromEntries(user.availability)
    );

    // Find common slots
    const commonSlots = schedulingEngine.findGroupAvailability(
      usersAvailability,
      dayOfWeek,
      slotDuration
    );

    return {
      day: dayOfWeek,
      slots: commonSlots,
      count: commonSlots.length,
      bestTime: commonSlots[0] || null,
    };
  } catch (error) {
    console.error('Error getting group availability:', error);
    throw error;
  }
};

/**
 * Detect scheduling conflicts
 */
const detectConflicts = async (groupMembers, proposedTime) => {
  try {
    const users = await User.find({ _id: { $in: groupMembers } });

    const conflicts = [];

    for (const user of users) {
      // Check if proposed time conflicts with user's availability
      const dayOfWeek = new Date(proposedTime.date).toLocaleDateString(
        'en-US',
        { weekday: 'long' }
      );
      const slots = user.availability.get(dayOfWeek) || [];

      let hasSlot = false;
      for (const slot of slots) {
        const [start, end] = slot.split('-');
        if (
          schedulingEngine.timeToMinutes(start) <=
            schedulingEngine.timeToMinutes(proposedTime.time) &&
          schedulingEngine.timeToMinutes(end) >=
            schedulingEngine.timeToMinutes(proposedTime.time)
        ) {
          hasSlot = true;
          break;
        }
      }

      if (!hasSlot) {
        conflicts.push({
          userId: user._id,
          userName: user.name,
          conflict: `Not available at ${proposedTime.time} on ${dayOfWeek}`,
        });
      }
    }

    return conflicts;
  } catch (error) {
    console.error('Error detecting conflicts:', error);
    throw error;
  }
};

/**
 * Optimize group meeting time
 */
const optimizeMeetingTime = async (userIds, daysToCheck = 7) => {
  try {
    const users = await User.find({ _id: { $in: userIds } });
    const days = [
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
      'Sunday',
    ];

    const optimalSlots = [];

    for (const day of days) {
      const result = await getGroupAvailability(userIds, day);
      if (result.slots.length > 0) {
        optimalSlots.push({
          day,
          slots: result.slots.slice(0, 3), // Top 3 slots
          slotCount: result.slots.length,
        });
      }
    }

    // Sort by slot count (most available first)
    optimalSlots.sort((a, b) => b.slotCount - a.slotCount);

    return optimalSlots;
  } catch (error) {
    console.error('Error optimizing meeting time:', error);
    throw error;
  }
};

module.exports = {
  getGroupAvailability,
  detectConflicts,
  optimizeMeetingTime,
  SchedulingEngine,
  schedulingEngine,
};
