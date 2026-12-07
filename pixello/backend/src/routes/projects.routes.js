import { Router } from 'express';
import { protect, restrictTo } from '../middleware/auth.js';
import { createProject, getProjects, getProjectById, updateProject, deleteProject } from '../controllers/projects.controller.js';

const router = Router();
router.use(protect, restrictTo('business'));

router.post('/', createProject);
router.get('/', getProjects);
router.get('/:id', getProjectById);
router.patch('/:id', updateProject);
router.delete('/:id', deleteProject);

export default router;