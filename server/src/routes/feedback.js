import express from 'express';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Post feedback (students/tutors)
router.post('/', authenticate, async (req, res) => {
  try {
    // Placeholder: save feedback to DB when Feedback model added
    res.status(201).json({ message: 'Feedback received', data: req.body });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
