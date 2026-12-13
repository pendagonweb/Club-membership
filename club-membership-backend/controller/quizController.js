import QuizAttempt from "../models/QuizAttempt.js";
import { VIJAY_DIWAS_QUIZ } from "../data/vijayDiwasQuiz.js";

/**
 * Normalize an Indian phone number to its last 10 digits when valid.
 */
function normalizePhone(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (digits.length === 10) return digits;
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return null;
}

function validateParticipant({ name, contactNumber, age, district }) {
  const trimmedName = String(name || "").trim();
  const trimmedDistrict = String(district || "").trim();
  const parsedAge = Number(age);
  const phone = normalizePhone(contactNumber);

  if (trimmedName.length < 2) {
    return { error: "Please enter a valid full name (at least 2 characters)." };
  }
  if (!phone) {
    return { error: "Please enter a valid 10-digit contact number." };
  }
  if (!Number.isInteger(parsedAge) || parsedAge < 5 || parsedAge > 120) {
    return { error: "Please enter a valid age (between 5 and 120)." };
  }
  if (trimmedDistrict.length < 2) {
    return { error: "Please enter or select your district." };
  }

  return {
    data: {
      name: trimmedName,
      contactNumber: phone,
      age: parsedAge,
      district: trimmedDistrict,
    },
  };
}

/* ── Public: Fetch quiz questions (answer key stripped) ── */
export const getQuizQuestions = (req, res) => {
  const sanitizedQuestions = VIJAY_DIWAS_QUIZ.questions.map(
    ({ id, question, options }) => ({
      id,
      question,
      options,
    }),
  );

  res.status(200).json({
    success: true,
    quiz: {
      id: VIJAY_DIWAS_QUIZ.id,
      title: VIJAY_DIWAS_QUIZ.title,
      subtitle: VIJAY_DIWAS_QUIZ.subtitle,
      totalQuestions: sanitizedQuestions.length,
      questions: sanitizedQuestions,
    },
  });
};

/* ── Public: Pre-check participant details & duplicate phone before starting ── */
export const checkQuizEligibility = async (req, res) => {
  try {
    const validation = validateParticipant(req.body);
    if (validation.error) {
      return res.status(400).json({ success: false, message: validation.error });
    }

    const existing = await QuizAttempt.findOne({
      quizId: VIJAY_DIWAS_QUIZ.id,
      contactNumber: validation.data.contactNumber,
    }).lean();

    if (existing) {
      return res.status(409).json({
        success: false,
        alreadyAttempted: true,
        message:
          "This contact number has already submitted an attempt for this quiz.",
      });
    }

    return res.status(200).json({
      success: true,
      participant: validation.data,
    });
  } catch (err) {
    console.error("Quiz eligibility check error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to verify details. Please try again.",
    });
  }
};

/* ── Public: Submit answers, grade on server, save attempt ── */
export const submitQuizAttempt = async (req, res) => {
  try {
    const validation = validateParticipant(req.body);
    if (validation.error) {
      return res.status(400).json({ success: false, message: validation.error });
    }

    const { answers } = req.body;
    if (!answers || typeof answers !== "object") {
      return res.status(400).json({
        success: false,
        message: "Quiz answers are required.",
      });
    }

    // Check duplicate submission
    const existing = await QuizAttempt.findOne({
      quizId: VIJAY_DIWAS_QUIZ.id,
      contactNumber: validation.data.contactNumber,
    }).lean();

    if (existing) {
      return res.status(409).json({
        success: false,
        alreadyAttempted: true,
        message:
          "This contact number has already submitted an attempt for this quiz.",
      });
    }

    // Grade all 10 questions on the server
    const gradedAnswers = [];
    let score = 0;

    for (const q of VIJAY_DIWAS_QUIZ.questions) {
      const selected = String(answers[q.id] || "").trim().toUpperCase();
      if (!["A", "B", "C"].includes(selected)) {
        return res.status(400).json({
          success: false,
          message: `Please answer question ${q.id} before submitting.`,
        });
      }

      const opt = q.options.find((o) => o.key === selected);
      const isCorrect = selected === q.correctOption;
      if (isCorrect) score += 1;

      gradedAnswers.push({
        questionId: q.id,
        question: q.question,
        selectedOption: selected,
        selectedText: opt ? opt.text : "",
        correctOption: q.correctOption,
        isCorrect,
      });
    }

    const attempt = await QuizAttempt.create({
      quizId: VIJAY_DIWAS_QUIZ.id,
      quizTitle: VIJAY_DIWAS_QUIZ.title,
      ...validation.data,
      answers: gradedAnswers,
      score,
      totalQuestions: VIJAY_DIWAS_QUIZ.questions.length,
      submittedAt: new Date(),
    });

    return res.status(201).json({
      success: true,
      message: "Quiz submitted successfully! Results will be announced by the admin.",
      result: {
        id: attempt._id,
        name: attempt.name,
        contactNumber: attempt.contactNumber,
        age: attempt.age,
        district: attempt.district,
        submittedAt: attempt.submittedAt,
      },
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        alreadyAttempted: true,
        message:
          "This contact number has already submitted an attempt for this quiz.",
      });
    }
    console.error("Quiz submit error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to submit quiz. Please try again.",
    });
  }
};

/* ── Admin: List all quiz attempts + summary stats ── */
export const getAllQuizAttempts = async (req, res) => {
  try {
    const attempts = await QuizAttempt.find({ quizId: VIJAY_DIWAS_QUIZ.id })
      .sort({ score: -1, submittedAt: 1 })
      .lean();

    const totalAttempts = attempts.length;
    const totalQuestions = VIJAY_DIWAS_QUIZ.questions.length;
    const highestScore = totalAttempts
      ? Math.max(...attempts.map((a) => a.score))
      : 0;
    const avgScore = totalAttempts
      ? Number(
          (
            attempts.reduce((sum, a) => sum + a.score, 0) / totalAttempts
          ).toFixed(1),
        )
      : 0;
    const perfectCount = attempts.filter(
      (a) => a.score === totalQuestions,
    ).length;

    return res.status(200).json({
      success: true,
      quizTitle: VIJAY_DIWAS_QUIZ.title,
      totalQuestions,
      stats: {
        totalAttempts,
        highestScore,
        avgScore,
        perfectCount,
      },
      attempts,
    });
  } catch (err) {
    console.error("Fetch quiz attempts error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to load quiz attempts.",
    });
  }
};

/* ── Admin: Delete a quiz attempt ── */
export const deleteQuizAttempt = async (req, res) => {
  try {
    const deleted = await QuizAttempt.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res
        .status(404)
        .json({ success: false, message: "Quiz attempt not found." });
    }
    return res.status(200).json({
      success: true,
      message: "Quiz attempt deleted.",
    });
  } catch (err) {
    console.error("Delete quiz attempt error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to delete quiz attempt.",
    });
  }
};
