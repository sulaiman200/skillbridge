import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Tutor from '../models/Tutor.js';
import Student from '../models/Student.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// Register
router.post('/register', async (req, res, next) => {
  console.log('Register request body:', req.body);
  try {
    const { name, email, password, role, classCode } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Create user
    const user = new User({ name, email, password, role });
    await user.save();

    let additionalData = {};

    if (role === 'tutor') {
      const classCode = await Tutor.generateClassCode();
      const tutor = new Tutor({ 
        user: user._id, 
        classCode 
      });
      await tutor.save();
      additionalData = { classCode };
    } else if (role === 'student' && classCode) {
      const tutor = await Tutor.findOne({ classCode });
      if (!tutor) {
        return res.status(400).json({ message: 'Invalid class code' });
      }
      
      const student = new Student({
        user: user._id,
        tutor: tutor._id,
        classCode
      });
      await student.save();
      
      tutor.students.push(user._id);
      await tutor.save();
    }

    const token = generateToken(user._id);

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        ...additionalData
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    next(error);
  }
});

// Login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(user._id);

    let additionalData = {};
    if (user.role === 'tutor') {
      const tutor = await Tutor.findOne({ user: user._id });
      additionalData = { classCode: tutor?.classCode };
    }

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        ...additionalData
      }
    });
  } catch (error) {
    next(error);
  }
});

// Get current user
router.get('/me', authenticate, async (req, res, next) => {
  try {
    let additionalData = {};
    
    if (req.user.role === 'tutor') {
      const tutor = await Tutor.findOne({ user: req.user._id }).populate('students');
      additionalData = { 
        classCode: tutor?.classCode,
        studentCount: tutor?.students.length || 0
      };
    } else {
      const student = await Student.findOne({ user: req.user._id }).populate('tutor');
      additionalData = {
        tutor: student?.tutor
      };
    }

    res.json({
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        ...additionalData
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;
