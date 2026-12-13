import mongoose from "mongoose";

const answerEntrySchema = new mongoose.Schema(
  {
    questionId: { type: Number, required: true },
    question: { type: String, required: true },
    selectedOption: { type: String, enum: ["A", "B", "C"], required: true },
    selectedText: { type: String, default: "" },
    correctOption: { type: String, enum: ["A", "B", "C"], required: true },
    isCorrect: { type: Boolean, required: true },
  },
  { _id: false },
);

const quizAttemptSchema = new mongoose.Schema(
  {
    quizId: {
      type: String,
      default: "vijay-diwas-2026",
      index: true,
    },
    quizTitle: {
      type: String,
      default: "വിജയ് ദിവസ് ക്വിസ് | കിംഗ്സ്റ്റാർ എരിയപ്പാടി",
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    contactNumber: {
      type: String,
      required: true,
      trim: true,
    },
    age: {
      type: Number,
      required: true,
      min: 1,
      max: 120,
    },
    district: {
      type: String,
      required: true,
      trim: true,
    },
    answers: {
      type: [answerEntrySchema],
      default: [],
    },
    score: {
      type: Number,
      required: true,
      min: 0,
    },
    totalQuestions: {
      type: Number,
      required: true,
      default: 10,
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true },
);

// Prevent duplicate attempts with the same phone number for the same quiz
quizAttemptSchema.index({ quizId: 1, contactNumber: 1 }, { unique: true });

export default mongoose.model("QuizAttempt", quizAttemptSchema);
