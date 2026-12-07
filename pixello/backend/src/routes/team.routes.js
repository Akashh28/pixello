import { Router } from 'express';
import { getTeamMembers, deleteTeamMember } from '../controllers/team.controller.js';

const router = Router();

router.get('/', getTeamMembers);
router.delete('/:memberId', deleteTeamMember);

export default router;