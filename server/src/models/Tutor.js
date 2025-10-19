import mongoose from 'mongoose';

const tutorSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  classCode: {
    type: String,
    unique: true,
    sparse: true
  },
  bio: {
    type: String,
    default: ''
  },
  subjects: [{
    type: String
  }],
  students: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }]
}, {
  timestamps: true
});

// Generate unique class code
tutorSchema.statics.generateClassCode = async function() {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code;
  let isUnique = false;
  
  while (!isUnique) {
    code = '';
    for (let i = 0; i < 6; i++) {
      code += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    
    const existingTutor = await this.findOne({ classCode: code });
    if (!existingTutor) {
      isUnique = true;
    }
  }
  
  return code;
};

export default mongoose.model('Tutor', tutorSchema);