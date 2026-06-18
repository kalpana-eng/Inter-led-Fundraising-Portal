import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./dashboard.css";
import { api } from "../utils/auth.js";

const Admin = () => {
  const [adminPin, setAdminPin] = useState("");
  const [review, setReview] = useState({ donations: [], withdrawals: [], rewardClaims: [] });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const loadReview = async () => {
    try {
      setLoading(true);
      setMessage("");
      setReview(await api.adminReview(adminPin));
    } catch (err) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  const act = async action => {
    try {
      setMessage("");
      await action();
      await loadReview();
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <div className="dashboard-container">
      <nav className="nav-bar">
        <h3>Admin Review</h3>
        <div className="nav-links">
          <Link to="/">Login</Link>
          <Link to="/leaderboard">Leaderboard</Link>
        </div>
      </nav>

      <div className="dashboard-header">
        <div>
          <p className="eyebrow">Operations console</p>
          <h2>Approve payments, withdrawals, and rewards</h2>
          <p>Use this page after checking bank/UPI records. Admin PIN stays server-side in `.env`.</p>
        </div>
        <div className="referral-card">
          <span>Admin PIN</span>
          <input value={adminPin} onChange={event => setAdminPin(event.target.value)} type="password" placeholder="Enter ADMIN_PIN" />
          <button type="button" onClick={loadReview}>{loading ? "Loading..." : "Load review"}</button>
        </div>
      </div>

      {message && <p className="status-message">{message}</p>}

      <section className="rewards-section">
        <h3>Pending donations</h3>
        <div className="activity-list">
          {review.donations.length === 0 && <p>No pending donations.</p>}
          {review.donations.map(donation => (
            <div key={donation._id} className="admin-row">
              <div>
                <strong>{donation.donorName}</strong>
                <p>Rs {Number(donation.amount).toLocaleString()} for {donation.intern?.name} using {donation.transactionId}</p>
              </div>
              <button onClick={() => act(() => api.updateDonationStatus(donation._id, adminPin, "verified"))}>Verify</button>
              <button className="danger-btn" onClick={() => act(() => api.updateDonationStatus(donation._id, adminPin, "rejected"))}>Reject</button>
            </div>
          ))}
        </div>
      </section>

      <section className="rewards-section">
        <h3>Withdrawal requests</h3>
        <div className="activity-list">
          {review.withdrawals.length === 0 && <p>No withdrawal requests.</p>}
          {review.withdrawals.map(withdrawal => (
            <div key={withdrawal._id} className="admin-row">
              <div>
                <strong>{withdrawal.intern?.name}</strong>
                <p>Rs {Number(withdrawal.amount).toLocaleString()} - {withdrawal.purpose}</p>
                <p>UPI: {withdrawal.intern?.payout?.upiId || "Not provided"}</p>
              </div>
              <button onClick={() => act(() => api.updateWithdrawalStatus(withdrawal._id, adminPin, "approved"))}>Approve</button>
              <button onClick={() => act(() => api.updateWithdrawalStatus(withdrawal._id, adminPin, "paid", "Paid manually"))}>Mark paid</button>
              <button className="danger-btn" onClick={() => act(() => api.updateWithdrawalStatus(withdrawal._id, adminPin, "rejected"))}>Reject</button>
            </div>
          ))}
        </div>
      </section>

      <section className="rewards-section">
        <h3>Reward claims</h3>
        <div className="activity-list">
          {review.rewardClaims.length === 0 && <p>No reward claims.</p>}
          {review.rewardClaims.map(claim => (
            <div key={claim._id} className="admin-row">
              <div>
                <strong>{claim.title}</strong>
                <p>{claim.intern?.name} unlocked {claim.rewardType}</p>
              </div>
              <button onClick={() => act(() => api.updateRewardStatus(claim._id, adminPin, "fulfilled"))}>Fulfill</button>
              <button className="danger-btn" onClick={() => act(() => api.updateRewardStatus(claim._id, adminPin, "rejected"))}>Reject</button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Admin;
