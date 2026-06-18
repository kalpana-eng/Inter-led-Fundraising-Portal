import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./login.css";
import { login } from "../utils/auth.js";

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setError("");
    if (!email.trim() || !password) {
      setError("Enter email and password.");
      return;
    }

    try {
      setLoading(true);
      await login(email.trim(), password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <p className="auth-brand">Fundraising Intern Portal</p>
        <h1>Welcome back</h1>
        <p className="auth-subtitle">Sign in to manage your campaign, donations, rewards, and withdrawals.</p>

        {error && <p className="form-error">{error}</p>}

        <input
          value={email}
          onChange={event => setEmail(event.target.value)}
          placeholder="Email address"
          type="email"
        />
        <input
          value={password}
          onChange={event => setPassword(event.target.value)}
          placeholder="Password"
          type="password"
        />

        <button onClick={handleLogin} disabled={loading}>
          {loading ? "Signing in..." : "Login"}
        </button>

        <p className="auth-switch">
          New here? <Link to="/signup">Create an account</Link>
        </p>

        <div className="auth-links">
          <Link to="/trust">What is this portal?</Link>
          <span>Terms</span>
          <span>Privacy</span>
        </div>
      </div>
    </div>
  );
};

export default Login;
