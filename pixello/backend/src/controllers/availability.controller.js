import { Availability, ProfessionalProfile } from '../models/index.js';

const isValidDate = (value) => {
  if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(String(value || ''))) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
};
const isValidTime = (value) => /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(String(value || ''));
const today = () => new Date().toISOString().slice(0, 10);
const normalizeTime = (value) => value.length === 5 ? value + ':00' : value;

const validateSlot = (data) => {
  if (!isValidDate(data.available_date)) return 'Choose a valid date in YYYY-MM-DD format.';
  if (data.available_date < today()) return 'Availability cannot be set for a past date.';
  if (!isValidTime(data.start_time) || !isValidTime(data.end_time)) return 'Choose valid start and end times.';
  if (data.start_time >= data.end_time) return 'End time must be later than start time.';
  return null;
};

const getOwnProfile = async (userId) => ProfessionalProfile.findByUserId(userId);

export const getProfessionalAvailability = async (req, res, next) => {
  try {
    const professionalId = Number(req.params.professionalId);
    if (!Number.isSafeInteger(professionalId) || professionalId <= 0) {
      return res.status(400).json({ status: 'error', message: 'Invalid professional ID.' });
    }

    const professional = await ProfessionalProfile.findById(professionalId);
    if (!professional) return res.status(404).json({ status: 'error', message: 'Professional not found.' });

    const { date, from, to } = req.query;
    if ([date, from, to].some((value) => value && !isValidDate(value))) {
      return res.status(400).json({ status: 'error', message: 'Dates must use YYYY-MM-DD format.' });
    }

    const availability = await Availability.findByProfessionalId(professionalId, { date, from, to });
    return res.json({ status: 'success', data: { availability } });
  } catch (error) {
    return next(error);
  }
};

export const getMyAvailability = async (req, res, next) => {
  try {
    const profile = await getOwnProfile(req.user.id);
    if (!profile) return res.status(404).json({ status: 'error', message: 'Create your professional profile first.' });

    const availability = await Availability.findByProfessionalId(profile.id);
    return res.json({ status: 'success', data: { availability } });
  } catch (error) {
    return next(error);
  }
};

export const createAvailability = async (req, res, next) => {
  try {
    const profile = await getOwnProfile(req.user.id);
    if (!profile) return res.status(404).json({ status: 'error', message: 'Create your professional profile first.' });

    const slot = {
      available_date: req.body.available_date,
      start_time: normalizeTime(req.body.start_time || '09:00:00'),
      end_time: normalizeTime(req.body.end_time || '18:00:00'),
      is_available: req.body.is_available !== false,
    };
    const validationError = validateSlot(slot);
    if (validationError) return res.status(400).json({ status: 'error', message: validationError });
    if (req.body.is_available !== undefined && typeof req.body.is_available !== 'boolean') {
      return res.status(400).json({ status: 'error', message: 'is_available must be true or false.' });
    }

    if (await Availability.hasOverlap(profile.id, slot.available_date, slot.start_time, slot.end_time)) {
      return res.status(409).json({ status: 'error', message: 'This time overlaps another availability entry.' });
    }

    const id = await Availability.create(profile.id, slot);
    const availability = await Availability.findById(id);
    return res.status(201).json({ status: 'success', data: { availability } });
  } catch (error) {
    return next(error);
  }
};

export const updateAvailability = async (req, res, next) => {
  try {
    const profile = await getOwnProfile(req.user.id);
    if (!profile) return res.status(404).json({ status: 'error', message: 'Professional profile not found.' });

    const existing = await Availability.findById(Number(req.params.id));
    if (!existing) return res.status(404).json({ status: 'error', message: 'Availability entry not found.' });
    if (Number(existing.professional_id) !== Number(profile.id)) {
      return res.status(403).json({ status: 'error', message: 'You can only update your own availability.' });
    }

    const updatedSlot = {
      available_date: req.body.available_date ?? existing.available_date,
      start_time: normalizeTime(req.body.start_time ?? existing.start_time),
      end_time: normalizeTime(req.body.end_time ?? existing.end_time),
    };
    const validationError = validateSlot(updatedSlot);
    if (validationError) return res.status(400).json({ status: 'error', message: validationError });
    if (req.body.is_available !== undefined && typeof req.body.is_available !== 'boolean') {
      return res.status(400).json({ status: 'error', message: 'is_available must be true or false.' });
    }

    if (await Availability.hasOverlap(profile.id, updatedSlot.available_date, updatedSlot.start_time, updatedSlot.end_time, existing.id)) {
      return res.status(409).json({ status: 'error', message: 'This time overlaps another availability entry.' });
    }

    const updateData = { ...req.body };
    if (updateData.start_time !== undefined) updateData.start_time = normalizeTime(updateData.start_time);
    if (updateData.end_time !== undefined) updateData.end_time = normalizeTime(updateData.end_time);
    const availability = await Availability.update(existing.id, updateData);
    return res.json({ status: 'success', data: { availability } });
  } catch (error) {
    return next(error);
  }
};

export const deleteAvailability = async (req, res, next) => {
  try {
    const profile = await getOwnProfile(req.user.id);
    if (!profile) return res.status(404).json({ status: 'error', message: 'Professional profile not found.' });

    const existing = await Availability.findById(Number(req.params.id));
    if (!existing) return res.status(404).json({ status: 'error', message: 'Availability entry not found.' });
    if (Number(existing.professional_id) !== Number(profile.id)) {
      return res.status(403).json({ status: 'error', message: 'You can only delete your own availability.' });
    }

    await Availability.delete(existing.id);
    return res.json({ status: 'success', message: 'Availability entry deleted.' });
  } catch (error) {
    return next(error);
  }
};
