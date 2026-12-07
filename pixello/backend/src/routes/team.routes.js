import { Router } from 'express';
import { protect, restrictTo } from '../middleware/auth.js';
import { getTeamMembers, deleteTeamMember } from '../controllers/team.controller.js';

const router = Router();
router.use(protect, restrictTo('business'));

router.get('/', getTeamMembers);
router.delete('/:memberId', deleteTeamMember);

export default router;
