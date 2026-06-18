const mongoose = require("mongoose");

const PayoutSchema = new mongoose.Schema(
  {
    accountName: { type: String, default: "" },
    bankName: { type: String, default: "" },
    accountNumber: { type: String, default: "" },
    ifsc: { type: String, default: "" },
    upiId: { type: String, default: "" }
  },
  { _id: false }
);

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    campaign: { type: String, default: "Community Impact Drive", trim: true },
    referralCode: { type: String, required: true, unique: true, uppercase: true, trim: true },
    target: { type: Number, default: 20000 },
    amountRaised: { type: Number, default: 0 },
    pendingAmount: { type: Number, default: 0 },
    donors: { type: Number, default: 0 },
    payout: { type: PayoutSchema, default: () => ({}) }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", UserSchema);
