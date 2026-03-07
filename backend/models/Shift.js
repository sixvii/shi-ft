import mongoose from 'mongoose';

const shiftSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    jobId: String,
    title: {
      type: String,
      required: true,
    },
    startTime: {
      type: Date,
      required: true,
    },
    endTime: {
      type: Date,
      required: true,
    },
    hourlyRate: {
      type: Number,
      required: true,
    },
    earnings: {
      type: Number,
      default: 0,
    },
    tips: {
      type: Number,
      default: 0,
    },
    premiums: {
      type: Number,
      default: 0,
    },
    breakMinutes: {
      type: Number,
      default: 0,
    },
    location: String,
    notes: String,
    status: {
      type: String,
      enum: ['scheduled', 'active', 'completed', 'cancelled'],
      default: 'scheduled',
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Calculate earnings before saving
shiftSchema.pre('save', function (next) {
  if (this.startTime && this.endTime && this.hourlyRate) {
    const hours = (this.endTime - this.startTime) / (1000 * 60 * 60);
    const wage = hours * this.hourlyRate;
    this.earnings = wage + (this.tips || 0) + (this.premiums || 0);
  }
  next();
});

const Shift = mongoose.model('Shift', shiftSchema);
export default Shift;
