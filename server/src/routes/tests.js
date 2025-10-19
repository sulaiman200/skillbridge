import express from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import TestSubmission from '../models/TestSubmission.js';
import Assignment from '../models/Assignment.js';
import Student from '../models/Student.js';
import Tutor from '../models/Tutor.js';

const router = express.Router();

// Submit test
router.post('/submit', authenticate, authorize('student'), async (req, res) => {
  try {
    const { assignmentId, answers, timeSpent } = req.body;
    const student = await Student.findOne({ user: req.user._id });
    
    // Check if already submitted
    const existingSubmission = await TestSubmission.findOne({
      student: student._id,
      assignment: assignmentId
    });
    
    if (existingSubmission) {
      return res.status(400).json({ message: 'Test already submitted' });
    }
    
    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }
    
    // Auto-grade objective questions
    const gradedAnswers = answers.map(answer => {
      const question = assignment.questions.id(answer.questionId);
      if (!question) return null;
      
      let isCorrect = false;
      let pointsAwarded = 0;
      
      if (question.type === 'multiple_choice') {
        const selectedOption = question.options.find(opt => 
          opt._id.toString() === answer.answer
        );
        isCorrect = selectedOption?.isCorrect || false;
        pointsAwarded = isCorrect ? question.points : 0;
      } else if (question.type === 'true_false') {
        isCorrect = answer.answer === question.correctAnswer;
        pointsAwarded = isCorrect ? question.points : 0;
      }
      // Essay questions need manual grading
      
      return {
        question: question._id,
        answer: answer.answer,
        isCorrect,
        pointsAwarded: question.type === 'essay' ? 0 : pointsAwarded
      };
    }).filter(Boolean);
    
    const submission = new TestSubmission({
      student: student._id,
      assignment: assignmentId,
      answers: gradedAnswers,
      timeSpent,
      totalPoints: assignment.totalPoints,
      isGraded: !assignment.questions.some(q => q.type === 'essay')
    });
    
    await submission.save();
    res.status(201).json(submission);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get student's test submissions
router.get('/submissions', authenticate, async (req, res) => {
  try {
    let submissions;
    
    if (req.user.role === 'student') {
      const student = await Student.findOne({ user: req.user._id });
      submissions = await TestSubmission.find({ student: student._id })
        .populate('assignment')
        .sort({ submittedAt: -1 });
    } else {
      const tutor = await Tutor.findOne({ user: req.user._id });
      submissions = await TestSubmission.find()
        .populate({
          path: 'assignment',
          match: { tutor: tutor._id }
        })
        .populate('student')
        .sort({ submittedAt: -1 });
      
      submissions = submissions.filter(sub => sub.assignment);
    }
    
    res.json(submissions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;