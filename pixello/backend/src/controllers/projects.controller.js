import { BusinessProfile, BusinessProject } from '../models/index.js';

const validStatuses = ['planning', 'active', 'completed', 'cancelled'];
const validDate = (value) => {
  if (!value) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value))) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
};

const getBusiness = async (userId) => BusinessProfile.findByUserId(userId);

const validateProject = (data) => {
  if (data.title !== undefined && (!String(data.title).trim() || String(data.title).length > 150)) {
    return 'Project title is required and must be 150 characters or fewer.';
  }
  if (data.description !== undefined && String(data.description).length > 3000) {
    return 'Project description must be 3000 characters or fewer.';
  }
  if (data.budget !== undefined && data.budget !== null && data.budget !== '') {
    const budget = Number(data.budget);
    if (!Number.isFinite(budget) || budget < 0) return 'Budget must be a non-negative number.';
  }
  if (data.status !== undefined && !validStatuses.includes(data.status)) {
    return 'Choose a valid project status.';
  }
  if (!validDate(data.start_date) || !validDate(data.due_date)) {
    return 'Project dates must use YYYY-MM-DD format.';
  }
  if (data.start_date && data.due_date && data.start_date > data.due_date) {
    return 'Due date cannot be earlier than the start date.';
  }
  return null;
};

const ensureOwner = async (projectId, businessProfileId) => {
  const project = await BusinessProject.findById(projectId);
  if (!project) return { error: 'not_found' };
  if (Number(project.business_profile_id) !== Number(businessProfileId)) return { error: 'forbidden' };
  return { project };
};

export const getProjects = async (req, res, next) => {
  try {
    const business = await getBusiness(req.user.id);
    if (!business) return res.status(404).json({ success: false, message: 'Complete your business profile first.' });
    const projects = await BusinessProject.findByBusinessProfileId(business.id);
    return res.json({ success: true, data: { projects } });
  } catch (error) {
    return next(error);
  }
};

export const getProjectById = async (req, res, next) => {
  try {
    const business = await getBusiness(req.user.id);
    if (!business) return res.status(404).json({ success: false, message: 'Business profile not found.' });
    const result = await ensureOwner(Number(req.params.id), business.id);
    if (result.error === 'not_found') return res.status(404).json({ success: false, message: 'Project not found.' });
    if (result.error === 'forbidden') return res.status(403).json({ success: false, message: 'You cannot access this project.' });
    return res.json({ success: true, data: { project: result.project } });
  } catch (error) {
    return next(error);
  }
};

export const createProject = async (req, res, next) => {
  try {
    const business = await getBusiness(req.user.id);
    if (!business) return res.status(404).json({ success: false, message: 'Complete your business profile first.' });
    const validationError = validateProject(req.body);
    if (validationError) return res.status(400).json({ success: false, message: validationError });
    if (!req.body.title || !String(req.body.title).trim()) {
      return res.status(400).json({ success: false, message: 'Project title is required.' });
    }

    const id = await BusinessProject.create(business.id, {
      ...req.body,
      title: String(req.body.title).trim(),
      budget: req.body.budget === '' || req.body.budget === undefined ? null : Number(req.body.budget),
      start_date: req.body.start_date || null,
      due_date: req.body.due_date || null,
    });
    const project = await BusinessProject.findById(id);
    return res.status(201).json({ success: true, data: { project } });
  } catch (error) {
    return next(error);
  }
};

export const updateProject = async (req, res, next) => {
  try {
    const business = await getBusiness(req.user.id);
    if (!business) return res.status(404).json({ success: false, message: 'Business profile not found.' });
    const result = await ensureOwner(Number(req.params.id), business.id);
    if (result.error === 'not_found') return res.status(404).json({ success: false, message: 'Project not found.' });
    if (result.error === 'forbidden') return res.status(403).json({ success: false, message: 'You cannot update this project.' });

    const validationError = validateProject(req.body);
    if (validationError) return res.status(400).json({ success: false, message: validationError });
    const updateData = { ...req.body };
    if (updateData.title !== undefined) updateData.title = String(updateData.title).trim();
    if (updateData.budget !== undefined && updateData.budget !== '') updateData.budget = Number(updateData.budget);

    const project = await BusinessProject.update(result.project.id, updateData);
    return res.json({ success: true, data: { project } });
  } catch (error) {
    return next(error);
  }
};

export const deleteProject = async (req, res, next) => {
  try {
    const business = await getBusiness(req.user.id);
    if (!business) return res.status(404).json({ success: false, message: 'Business profile not found.' });
    const result = await ensureOwner(Number(req.params.id), business.id);
    if (result.error === 'not_found') return res.status(404).json({ success: false, message: 'Project not found.' });
    if (result.error === 'forbidden') return res.status(403).json({ success: false, message: 'You cannot delete this project.' });
    await BusinessProject.delete(result.project.id);
    return res.json({ success: true, message: 'Project deleted.' });
  } catch (error) {
    return next(error);
  }
};
