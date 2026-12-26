import mongoose from "mongoose";
const playerRegistrationSchema = new mongoose.Schema(
  {
    membershipId: { type: String, required: true, trim: true },
    memberType: { type: String, enum: ["member", "junior"], default: "member" },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: function () {
        return this.memberType === "member";
      },
    },
    juniorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Junior",
      required: function () {
        return this.memberType === "junior";
      },
    },
    tournament: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tournament",
      required: true,
    },
    tournamentName: { type: String, required: true, trim: true },
    // NEW: carried over from the tournament at registration time
    sport: { type: String, enum: ["football", "cricket"], default: "football" },
    name: { type: String, required: true },
    age: { type: Number },
    phone: { type: String, required: true },
    nickname: { type: String },
    bloodGroup: { type: String },
    position: { type: String, required: true, trim: true },
    rightActionBowling: {
      type: Boolean,
      required: function () {
        return this.sport === "cricket";
      },
    },
    registeredAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

playerRegistrationSchema.index(
  { userId: 1, tournament: 1 },
  {
    unique: true,
    partialFilterExpression: { userId: { $type: "objectId" } },
  },
);
playerRegistrationSchema.index(
  { juniorId: 1, tournament: 1 },
  {
    unique: true,
    partialFilterExpression: { juniorId: { $type: "objectId" } },
  },
);
playerRegistrationSchema.index({ tournament: 1 });

export default mongoose.model("PlayerRegistration", playerRegistrationSchema);
