import React from "react";
import { Link } from "react-router-dom";
import "./login.css";

const Trust = () => {
  return (
    <div className="trust-page">
      <main className="trust-shell">
        <div className="trust-header">
          <p className="auth-brand">Trust and policy</p>
          <h1>What is this portal?</h1>
          <p>
            Fundraising Intern Portal helps an organization manage intern-led campaigns with referral tracking,
            donation verification, reward claims, and approved withdrawals.
          </p>
        </div>

        <div className="policy-grid">
          <section>
            <h3>For users</h3>
            <p>Users create a campaign, share their referral link, track verified donations, claim unlocked rewards, and request withdrawals from approved funds.</p>
          </section>
          <section>
            <h3>For donors</h3>
            <p>Donors support a campaign, submit transaction details, and receive a clear donation status. Donor money is counted only after admin verification.</p>
          </section>
          <section>
            <h3>Reward policy</h3>
            <p>Rewards unlock after verified milestones. Users submit a claim, and the organization fulfills certificates, badges, merch, or gift cards manually.</p>
          </section>
          <section>
            <h3>Withdrawal policy</h3>
            <p>Funds are not paid automatically. A user requests withdrawal, the organization reviews it, then marks it approved or paid after manual payout.</p>
          </section>
        </div>

        <div className="trust-panel">
          <h2>How the process works</h2>
          <ol>
            <li>User creates an account and receives a referral code.</li>
            <li>Donor opens the campaign link and pays the organization account.</li>
            <li>Donor submits payment details for verification.</li>
            <li>Admin verifies or rejects the donation.</li>
            <li>Verified donations update campaign totals, leaderboard, and reward eligibility.</li>
            <li>User claims unlocked rewards or requests withdrawal from verified balance.</li>
          </ol>
        </div>

        <div className="policy-grid">
          <section>
            <h3>Terms and conditions</h3>
            <p>Users must provide accurate campaign and payout details. False donation proof, duplicate claims, or misuse of referral links may lead to rejection or account review.</p>
          </section>
          <section>
            <h3>Privacy policy</h3>
            <p>The portal stores account, campaign, donation, reward, and payout request data only for fundraising operations and verification.</p>
          </section>
          <section>
            <h3>Payment safety</h3>
            <p>Donors should never share OTP, UPI PIN, card PIN, passwords, or sensitive banking credentials. The portal only records transaction details for verification.</p>
          </section>
          <section>
            <h3>Donor acknowledgement</h3>
            <p>Donors receive donation status and campaign acknowledgement. Rewards are currently meant for campaign users, not donors.</p>
          </section>
        </div>

        <div className="trust-actions">
          <Link to="/">Back to login</Link>
          <Link to="/signup">Create account</Link>
        </div>
      </main>
    </div>
  );
};

export default Trust;
