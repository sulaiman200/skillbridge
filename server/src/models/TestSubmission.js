import mongoose from 'mongoose';

const answerSchema = new mongoose.Schema({
  question: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Assignment.questions'
  },
  answer: mongoose.Schema.Types.Mixed,
  isCorrect: Boolean,
  pointsAwarded: {
    type: Number,
    default: 0
  },
  tutorFeedback: String
});

const testSubmissionSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  assignment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Assignment',
    required: true
  },
  answers: [answerSchema],
  score: {
    type: Number,
    default: 0
  },
  totalPoints: {
    type: Number,
    default: 0
  },
  percentage: {
    type: Number,
    default: 0
  },
  timeSpent: {
    type: Number, // in seconds
    default: 0
  },
  submittedAt: {
    type: Date,
    default: Date.now
  },
  isGraded: {
    type: Boolean,
    default: false
  }
});

// Calculate score before save
testSubmissionSchema.pre('save', function(next) {
  const objectiveScore = this.answers
    .filter(answer => answer.isCorrect)
    .reduce((total, answer) => total + answer.pointsAwarded, 0);
  
  this.score = objectiveScore;
  this.percentage = this.totalPoints > 0 ? (this.score / this.totalPoints) * 100 : 0;
  next();
});

export default mongoose.model('TestSubmission', testSubmissionSchema);