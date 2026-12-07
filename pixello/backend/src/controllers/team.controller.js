import { User } from '../models/index.js';

export const getTeamMembers = async (req, res, next) => {
  try {
    const teamMembers = await User.findAll({ role: 'business' });

    res.json({
      success: true,
      data: { members: teamMembers },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteTeamMember = async (req, res, next) => {
  try {
    const { memberId } = req.params;
    const user = await User.findById(memberId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Team member not found',
      });
    }

    if (user.role !== 'business') {
      return res.status(403).json({
        success: false,
        message: 'Only business users can be removed from the team',
      });
    }

    await User.delete(memberId);
    res.json({
      success: true,
      message: 'Team member removed',
    });
  } catch (error) {
    next(error);
  }
};