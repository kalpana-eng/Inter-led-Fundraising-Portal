const mongoose = require("mongoose");

const RewardClaimSchema = new mongoose.Schema(
  {
    intern: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true },
    milestoneAmount: { type: Number, required: true },
    rewardType: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["requested", "approved", "fulfilled", "rejected"],
      default: "requested"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("RewardClaim", RewardClaimSchema);
