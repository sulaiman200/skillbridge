import mongoose from 'mongoose';

const lessonSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  content: {
    type: String,
    required: true
  },
  tutor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tutor',
    required: true
  },
  attachments: [{
    filename: String,
    url: String,
    type: {
      type: String,
      enum: ['pdf', 'image', 'video', 'other']
    }
  }],
  videoUrl: {
    type: String
  },
  duration: {
    type: Number, // in minutes
    default: 10
  },
  isPublished: {
    type: Boolean,
    default: false
  },
  order: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

export default mongoose.model('Lesson', lessonSchema);