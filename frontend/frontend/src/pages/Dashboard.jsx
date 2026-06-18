import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./dashboard.css";
import { api, clearSession } from "../utils/auth.js";
import RewardCard from "../components/RewardCard";

const emptyState = {
  user: {
    name: "Intern",
    email: "",
    amountRaised: 0,
    pendingAmount: 0,
    donors: 0,
    target: 20000,
    campaign: "Community Impact Drive",
    referralCode: "INTERN"
  },
  donations: [],
  withdrawals: [],
  rewardClaims: [],
  rewards: [],
  withdrawableBalance: 0,
  paymentAccount: {}
};

const Dashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(emptyState);
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdrawPurpose, setWithdrawPurpose] = useState("");
  const [payout, setPayout] = useState({
    upiId: "",
    bankName: "",
    accountName: "",
    accountNumber: "",
    ifsc: ""
  });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setData(await api.me());
    } catch (err) {
      clearSession();
      navigate("/");
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleLogout = () => {
    clearSession();
    navigate("/");
  };

  const claimReward = async title => {
    try {
      setMessage("");
      const response = await api.claimReward(title);
      setMessage(response.message);
      await loadDashboard();
    } catch (err) {
      setMessage(err.message);
    }
  };

  const requestWithdrawal = async event => {
    event.preventDefault();
    try {
      setMessage("");
      const response = await api.withdraw({
        amount: Number(withdrawAmount),
        purpose: withdrawPurpose,
        payout
      });
      setMessage(response.message);
      setWithdrawAmount("");
      setWithdrawPurpose("");
      await loadDashboard();
    } catch (err) {
      setMessage(err.message);
    }
  };

  const { user, rewards, rewardClaims, donations, withdrawals, withdrawableBalance } = data;
  const target = Number(user.target) || 20000;
  const raised = Number(user.amountRaised) || 0;
  const pending = Number(user.pendingAmount) || 0;
  const donors = Number(user.donors) || 0;
  const percent = Math.round(Math.min(100, (raised / target) * 100));
  const averageGift = donors > 0 ? Math.round(raised / donors) : 0;
  const donationUrl = `${window.location.origin}/donate/${user.referralCode}`;

  if (loading) {
    return <div className="dashboard-container">Loading your campaign...</div>;
  }

  return (
    <div className="dashboard-container">
      <nav className="nav-bar">
        <h3>Fundraising Intern Portal</h3>
        <div className="nav-links">
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/leaderboard">Leaderboard</Link>
          <Link to={`/donate/${user.referralCode}`}>Donor Page</Link>
          <Link to="/admin">Admin</Link>
          <button onClick={handleLogout} className="logout-btn">Logout</button>
        </div>
      </nav>

      <div className="dashboard-header">
        <div>
          <p className="eyebrow">Active campaign</p>
          <h2>{user.campaign}</h2>
          <p>Welcome, {user.name}. Share your donor page and track verified fundraising.</p>
        </div>
        <div className="referral-card">
          <span>Your referral code</span>
          <strong>{user.referralCode}</strong>
          <input readOnly value={donationUrl} onFocus={event => event.target.select()} />
        </div>
      </div>

      {message && <p className="status-message">{message}</p>}

      <div className="stats-boxes">
        <div className="stat-card">
          <h3>Verified Raised</h3>
          <p>Rs {raised.toLocaleString()}</p>
        </div>
        <div className="stat-card">
          <h3>Pending Verification</h3>
          <p>Rs {pending.toLocaleString()}</p>
        </div>
        <div className="stat-card">
          <h3>Donors</h3>
          <p>{donors} people</p>
        </div>
        <div className="stat-card">
          <h3>Withdrawable</h3>
          <p>Rs {withdrawableBalance.toLocaleString()}</p>
        </div>
      </div>

      <div className="progress-section">
        <div className="progress-title">
          <h4>Goal Progress</h4>
          <span>{percent}% of Rs {target.toLocaleString()}</span>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${percent}%` }} />
        </div>
      </div>

      <div className="dashboard-grid">
        <section className="update-section">
          <h3>How real donations work</h3>
          <p>Share your donor page. Donors pay the organization by UPI or bank transfer, then submit their transaction ID. Admin verification moves pending donations into your verified total.</p>
          <div className="payment-panel">
            <strong>Organization UPI:</strong>
            <span>{data.paymentAccount.upiId}</span>
          </div>
          <p>Average verified gift: Rs {averageGift.toLocaleString()}</p>
        </section>

        <section className="insight-panel">
          <h3>Request withdrawal</h3>
          <p>Withdrawal payout details are asked only here, after funds are verified. Admins approve and manually pay to this UPI or bank account.</p>
          <form onSubmit={requestWithdrawal} className="update-form">
            <input value={withdrawAmount} onChange={event => setWithdrawAmount(event.target.value)} type="number" placeholder="Amount (Rs)" min="1" />
            <input value={withdrawPurpose} onChange={event => setWithdrawPurpose(event.target.value)} type="text" placeholder="Purpose" />
            <input value={payout.upiId} onChange={event => setPayout({ ...payout, upiId: event.target.value })} type="text" placeholder="UPI ID for payout" />
            <input value={payout.accountName} onChange={event => setPayout({ ...payout, accountName: event.target.value })} type="text" placeholder="Account holder name" />
            <input value={payout.bankName} onChange={event => setPayout({ ...payout, bankName: event.target.value })} type="text" placeholder="Bank name" />
            <input value={payout.accountNumber} onChange={event => setPayout({ ...payout, accountNumber: event.target.value })} type="text" placeholder="Account number" />
            <input value={payout.ifsc} onChange={event => setPayout({ ...payout, ifsc: event.target.value })} type="text" placeholder="IFSC code" />
            <button type="submit">Request</button>
          </form>
        </section>
      </div>

      <section className="rewards-section">
        <h3>Real reward claims</h3>
        <div className="reward-grid">
          {rewards.map(reward => {
            const claimed = rewardClaims.some(claim => claim.title === reward.title);
            return (
              <RewardCard
                key={reward.title}
                title={reward.title}
                amount={reward.milestoneAmount}
                rewardType={reward.rewardType}
                unlocked={raised >= reward.milestoneAmount}
                claimed={claimed}
                onClaim={() => claimReward(reward.title)}
              />
            );
          })}
        </div>
      </section>

      <div className="dashboard-grid">
        <section className="rewards-section">
          <h3>Recent donations</h3>
          <div className="activity-list">
            {donations.length === 0 && <p>No donations submitted yet.</p>}
            {donations.map(donation => (
              <div key={donation._id} className="activity-row">
                <span>{donation.donorName}</span>
                <strong>Rs {Number(donation.amount).toLocaleString()}</strong>
                <em>{donation.status}</em>
              </div>
            ))}
          </div>
        </section>

        <section className="rewards-section">
          <h3>Withdrawal history</h3>
          <div className="activity-list">
            {withdrawals.length === 0 && <p>No withdrawals requested yet.</p>}
            {withdrawals.map(withdrawal => (
              <div key={withdrawal._id} className="activity-row">
                <span>{withdrawal.purpose}</span>
                <strong>Rs {Number(withdrawal.amount).toLocaleString()}</strong>
                <em>{withdrawal.status}</em>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
