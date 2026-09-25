import mongoose from "mongoose";

const tournamentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Tournament name is required"],
      trim: true,
      unique: true,
    },
    // NEW: which sport this tournament is for
    sport: {
      type: String,
      enum: ["football", "cricket"],
      default: "football",
      required: true,
    },
    isActive: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

export default mongoose.model("Tournament", tournamentSchema);
