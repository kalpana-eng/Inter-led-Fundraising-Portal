const mongoose = require("mongoose");

const DonationSchema = new mongoose.Schema(
  {
    intern: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    referralCode: { type: String, required: true, uppercase: true, trim: true },
    donorName: { type: String, required: true, trim: true },
    donorEmail: { type: String, required: true, lowercase: true, trim: true },
    donorPhone: { type: String, default: "", trim: true },
    amount: { type: Number, required: true, min: 1 },
    paymentMethod: {
      type: String,
      enum: ["UPI", "Bank Transfer", "Cash", "Gateway"],
      default: "UPI"
    },
    transactionId: { type: String, required: true, trim: true },
    note: { type: String, default: "", trim: true },
    status: {
      type: String,
      enum: ["pending", "verified", "rejected"],
      default: "pending"
    },
    verifiedAt: { type: Date }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Donation", DonationSchema);
