import { User } from '../models/index.js';

export const getTeamMembers = async (req, res, next) => {
  try {
    // The current schema does not yet contain a team-membership table.
    // Return only the authenticated business owner; never expose other businesses.
    const user = await User.findById(req.user.id);
    if (!user || user.role !== 'business') {
      return res.status(404).json({ success: false, message: 'Business account not found.' });
    }

    const owner = {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      avatar_url: user.avatar_url,
      role: 'admin',
      created_at: user.created_at,
      is_owner: true,
    };

    return res.json({ success: true, data: { members: [owner] } });
  } catch (error) {
    return next(error);
  }
};

export const deleteTeamMember = async (req, res, next) => {
  try {
    if (Number(req.params.memberId) === Number(req.user.id)) {
      return res.status(400).json({
        success: false,
        message: 'The business owner cannot be removed from the team.',
      });
    }

    return res.status(404).json({
      success: false,
      message: 'Team membership is not available until invitations are enabled.',
    });
  } catch (error) {
    return next(error);
  }
};
