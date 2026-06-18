import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./leaderboard.css";
import { api, clearSession, getStoredUser } from "../utils/auth.js";

const Leaderboard = () => {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const currentEmail = getStoredUser()?.email;

  useEffect(() => {
    api.leaderboard()
      .then(setRows)
      .catch(err => setError(err.message));
  }, []);

  const handleLogout = () => {
    clearSession();
    navigate("/");
  };

  return (
    <div className="leaderboard-page">
      <nav className="nav-bar">
        <h3>Fundraising Intern Portal</h3>
        <div className="nav-links">
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/leaderboard">Leaderboard</Link>
          <button onClick={handleLogout} className="logout-btn">Logout</button>
        </div>
      </nav>

      <main className="leaderboard-container">
        <div className="leaderboard-header">
          <p className="eyebrow">Verified ranking</p>
          <h2>Top Fundraisers</h2>
          <p>Only admin-verified donations count in this ranking.</p>
        </div>

        {error && <p className="form-error">{error}</p>}

        <table>
          <thead>
            <tr>
              <th>Rank</th>
              <th>Intern Name</th>
              <th>Campaign</th>
              <th>Code</th>
              <th>Donors</th>
              <th>Verified Raised</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={row.email || index} className={row.email === currentEmail ? "current-row" : ""}>
                <td>{index + 1}</td>
                <td>{row.name}</td>
                <td>{row.campaign}</td>
                <td>{row.referralCode}</td>
                <td>{Number(row.donors || 0)}</td>
                <td>Rs {Number(row.amountRaised || 0).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </main>
    </div>
  );
};

export default Leaderboard;
