import Shift from '../models/Shift.js';
import User from '../models/User.js';

export const createShift = async (req, res) => {
  try {
    const { title, startTime, endTime, hourlyRate, location, notes, tips, premiums, breakMinutes } = req.body;

    if (!title || !startTime || !endTime || !hourlyRate) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const shift = new Shift({
      userId: req.user.userId,
      title,
      startTime: new Date(startTime),
      endTime: new Date(endTime),
      hourlyRate,
      location,
      notes,
      tips: tips || 0,
      premiums: premiums || 0,
      breakMinutes: breakMinutes || 0,
    });

    await shift.save();

    // Update user's total earnings
    await User.findByIdAndUpdate(
      req.user.userId,
      { $inc: { totalEarnings: shift.earnings } }
    );

    res.status(201).json({
      message: 'Shift created successfully',
      shift,
    });
  } catch (error) {
    console.error('Create shift error:', error);
    res.status(500).json({ error: 'Failed to create shift' });
  }
};

export const getShifts = async (req, res) => {
  try {
    const shifts = await Shift.find({ userId: req.user.userId }).sort({
      startTime: -1,
    });
    res.json(shifts);
  } catch (error) {
    console.error('Get shifts error:', error);
    res.status(500).json({ error: 'Failed to get shifts' });
  }
};

export const updateShift = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, startTime, endTime, hourlyRate, location, notes, status } =
      req.body;

    const shift = await Shift.findOneAndUpdate(
      { _id: id, userId: req.user.userId },
      {
        $set: {
          title,
          startTime: new Date(startTime),
          endTime: new Date(endTime),
          hourlyRate,
          location,
          notes,
          status,
        },
      },
      { new: true }
    );

    if (!shift) {
      return res.status(404).json({ error: 'Shift not found' });
    }

    res.json({
      message: 'Shift updated successfully',
      shift,
    });
  } catch (error) {
    console.error('Update shift error:', error);
    res.status(500).json({ error: 'Failed to update shift' });
  }
};

export const deleteShift = async (req, res) => {
  try {
    const { id } = req.params;

    const shift = await Shift.findOneAndDelete({
      _id: id,
      userId: req.user.userId,
    });

    if (!shift) {
      return res.status(404).json({ error: 'Shift not found' });
    }

    // Update user's total earnings
    await User.findByIdAndUpdate(
      req.user.userId,
      { $inc: { totalEarnings: -shift.earnings } }
    );

    res.json({ message: 'Shift deleted successfully' });
  } catch (error) {
    console.error('Delete shift error:', error);
    res.status(500).json({ error: 'Failed to delete shift' });
  }
};
