import express from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import Assignment from '../models/Assignment.js';
import Tutor from '../models/Tutor.js';
import Student from '../models/Student.js';

const router = express.Router();

// Get assignments for tutor
router.get('/', authenticate, authorize('tutor'), async (req, res) => {
  try {
    const tutor = await Tutor.findOne({ user: req.user._id });
    const assignments = await Assignment.find({ tutor: tutor._id });
    res.json(assignments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get assignments for student
router.get('/student', authenticate, authorize('student'), async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    const assignments = await Assignment.find({ 
      tutor: student.tutor,
      isPublished: true 
    });
    res.json(assignments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create assignment
router.post('/', authenticate, authorize('tutor'), async (req, res) => {
  try {
    const tutor = await Tutor.findOne({ user: req.user._id });
    
    const assignment = new Assignment({
      ...req.body,
      tutor: tutor._id
    });
    
    await assignment.save();
    res.status(201).json(assignment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;