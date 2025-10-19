import express from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import Tutor from '../models/Tutor.js';

const router = express.Router();

// Get tutor by class code (public)
router.get('/class/:code', async (req, res) => {
  try {
    const tutor = await Tutor.findOne({ classCode: req.params.code });
    if (!tutor) return res.status(404).json({ message: 'Tutor not found' });
    res.json(tutor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Protected route example
router.get('/me', authenticate, authorize('tutor'), async (req, res) => {
  try {
    const tutor = await Tutor.findOne({ user: req.user._id }).populate('students');
    res.json(tutor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
