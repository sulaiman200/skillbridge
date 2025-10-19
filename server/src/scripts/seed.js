import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Tutor from '../models/Tutor.js';
import Student from '../models/Student.js';
import Lesson from '../models/Lesson.js';
import Assignment from '../models/Assignment.js';

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/skillbridge');
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Tutor.deleteMany({});
    await Student.deleteMany({});
    await Lesson.deleteMany({});
    await Assignment.deleteMany({});

    // Create tutor
    const tutorUser = new User({
      name: 'Dr. Sarah Johnson',
      email: 'tutor@skillbridge.com',
      password: 'password123',
      role: 'tutor'
    });
    await tutorUser.save();

    const tutor = new Tutor({
      user: tutorUser._id,
      classCode: 'SKILL01',
      bio: 'Experienced educator with 10+ years in online teaching',
      subjects: ['Mathematics', 'Science', 'Programming']
    });
    await tutor.save();

    // Create student
    const studentUser = new User({
      name: 'John Smith',
      email: 'student@skillbridge.com',
      password: 'password123',
      role: 'student'
    });
    await studentUser.save();

    const student = new Student({
      user: studentUser._id,
      tutor: tutor._id,
      classCode: 'SKILL01'
    });
    await student.save();

    tutor.students.push(studentUser._id);
    await tutor.save();

    // Create sample lessons
    const lessons = [
      {
        title: 'Introduction to Algebra',
        description: 'Learn the basics of algebraic expressions and equations',
        content: 'Algebra is a branch of mathematics dealing with symbols and the rules for manipulating those symbols...',
        tutor: tutor._id,
        duration: 15,
        isPublished: true,
        order: 1
      },
      {
        title: 'Functions and Graphs',
        description: 'Understanding mathematical functions and their graphical representations',
        content: 'A function is a relation between a set of inputs and a set of permissible outputs...',
        tutor: tutor._id,
        duration: 20,
        isPublished: true,
        order: 2
      }
    ];

    await Lesson.insertMany(lessons);

    // Create sample assignment
    const assignment = new Assignment({
      title: 'Algebra Basics Quiz',
      description: 'Test your understanding of basic algebraic concepts',
      tutor: tutor._id,
      questions: [
        {
          type: 'multiple_choice',
          question: 'What is the solution to 2x + 5 = 15?',
          options: [
            { text: 'x = 5', isCorrect: true },
            { text: 'x = 10', isCorrect: false },
            { text: 'x = 7.5', isCorrect: false },
            { text: 'x = 3', isCorrect: false }
          ],
          points: 2
        },
        {
          type: 'true_false',
          question: 'In the equation y = mx + b, m represents the slope.',
          correctAnswer: 'true',
          points: 1
        }
      ],
      timeLimit: 30,
      isPublished: true
    });
    await assignment.save();

    console.log('Demo data seeded successfully!');
    console.log('Tutor Login: tutor@skillbridge.com / password123');
    console.log('Student Login: student@skillbridge.com / password123');
    console.log('Tutor Class Code: SKILL01');
    
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedData();