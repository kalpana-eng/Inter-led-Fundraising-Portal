import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./login.css";
import { signup } from "../utils/auth.js";

const Signup = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    campaign: "",
    target: 20000,
    acceptedTerms: false
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [passwordActive, setPasswordActive] = useState(false);
  const navigate = useNavigate();

  const updateField = event => {
    const value = event.target.type === "checkbox" ? event.target.checked : event.target.value;
    setForm({ ...form, [event.target.name]: value });
  };

  const passwordChecks = {
    length: form.password.length >= 8,
    uppercase: /[A-Z]/.test(form.password),
    lowercase: /[a-z]/.test(form.password),
    number: /\d/.test(form.password),
    special: /[^A-Za-z0-9]/.test(form.password)
  };

  const isPasswordValid = Object.values(passwordChecks).every(Boolean);

  const handleSignup = async () => {
    setError("");
    if (!form.name.trim() || !form.email.trim() || !form.password.trim()) {
      setError("Name, email, and password are required.");
      return;
    }
    if (!isPasswordValid) {
      setError("Password must follow all listed requirements.");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      setError("Enter a valid email.");
      return;
    }
    if (!form.acceptedTerms) {
      setError("Please accept the terms and privacy policy to continue.");
      return;
    }

    try {
      setLoading(true);
      await signup({
        name: form.name,
        email: form.email,
        password: form.password,
        campaign: form.campaign,
        target: form.target
      });
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card auth-card--wide">
        <p className="auth-brand">Start your campaign</p>
        <h1>Create account</h1>
        <p className="auth-subtitle">Set up your profile and get your referral code.</p>

        {error && <p className="form-error">{error}</p>}

        <input name="name" value={form.name} onChange={updateField} placeholder="Full name" type="text" />
        <input name="email" value={form.email} onChange={updateField} placeholder="Email address" type="email" />
        <input
          name="password"
          value={form.password}
          onBlur={() => setPasswordActive(false)}
          onChange={updateField}
          onFocus={() => setPasswordActive(true)}
          placeholder="Password"
          type="password"
        />
        {(passwordActive || form.password) && (
          <div className="password-rules">
            <p>Password must include:</p>
            <span className={passwordChecks.length ? "rule-ok" : ""}>At least 8 characters</span>
            <span className={passwordChecks.uppercase ? "rule-ok" : ""}>One uppercase letter</span>
            <span className={passwordChecks.lowercase ? "rule-ok" : ""}>One lowercase letter</span>
            <span className={passwordChecks.number ? "rule-ok" : ""}>One number</span>
            <span className={passwordChecks.special ? "rule-ok" : ""}>One special character</span>
          </div>
        )}
        <input name="campaign" value={form.campaign} onChange={updateField} placeholder="Campaign name" type="text" />
        <input name="target" value={form.target} onChange={updateField} placeholder="Fundraising target" type="number" min="1000" />

        <label className="terms-check">
          <input
            name="acceptedTerms"
            checked={form.acceptedTerms}
            onChange={updateField}
            type="checkbox"
          />
          <span>
            I agree to the <Link to="/trust">terms, privacy policy, and donation verification rules</Link>.
          </span>
        </label>

        <button onClick={handleSignup} disabled={loading}>
          {loading ? "Creating account..." : "Create account"}
        </button>

        <p className="auth-switch">
          Already have an account? <Link to="/">Login</Link>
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

export default Signup;
