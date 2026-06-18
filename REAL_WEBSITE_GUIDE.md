# Fundraising Intern Portal: Real Website Flow

This project is now a MongoDB-backed fundraising portal.

## What is real now

- Intern accounts are stored in MongoDB.
- Signup generates a unique referral code.
- Each intern gets a public donor page at `/donate/:referralCode`.
- Donors pay the organization through UPI/bank transfer and submit their transaction ID.
- Donations are saved as `pending` until an admin verifies the payment.
- Verified donations update the intern's amount raised, donor count, leaderboard, and reward eligibility.
- Interns can request withdrawals from verified funds.
- Reward claims are stored and can be fulfilled by the organization.
- Signup does not collect bank details. Payout details are collected only during a withdrawal request.
- Admin review is available at `/admin`.

## Why withdrawal is a request

Interns should not directly withdraw donor funds by clicking a button. In a real fundraising system, money first enters the organization's bank/payment account. The organization verifies the donation, checks compliance, then approves a withdrawal or payout to the intern's saved payout details.

## Trust and security policy

- Intern passwords are hashed with bcrypt.
- Logged-in intern pages use JWT authentication.
- Donation totals count only after admin verification.
- Donors are warned not to enter UPI PIN, OTP, card PIN, or passwords.
- Bank/UPI payout details are not collected at signup.
- Admin approval actions require `ADMIN_PIN`.
- The server sets security headers, limits JSON size, restricts CORS by `FRONTEND_URL`, and applies basic request rate limiting.

## Run commands

Backend:

```powershell
cd backend
copy .env.example .env
npm start
```

Frontend:

```powershell
cd frontend\frontend
npm start
```

Open:

```text
http://localhost:3000
```

## MongoDB setup

For local MongoDB, keep this in `backend\.env`:

```text
MONGO_URI=mongodb://127.0.0.1:27017/fundraising_intern_portal
```

For MongoDB Atlas, replace `MONGO_URI` with your Atlas connection string.

## Admin donation verification

After a donor submits payment proof, verify it with:

```http
POST /api/admin/donations/:id/status
Content-Type: application/json

{
  "adminPin": "1234",
  "status": "verified"
}
```

Use `"rejected"` if the transaction is invalid.

## Next production step

For fully automatic real-money collection, connect a payment gateway such as Razorpay/Stripe and verify payment webhooks server-side. This app is ready for that because donations, referral codes, rewards, and withdrawals are already modeled in MongoDB.
