import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import "./login.css";
import { api } from "../utils/auth.js";

const Donate = () => {
  const { referralCode } = useParams();
  const [campaign, setCampaign] = useState(null);
  const [paymentAccount, setPaymentAccount] = useState({});
  const [form, setForm] = useState({
    donorName: "",
    donorEmail: "",
    donorPhone: "",
    amount: "",
    paymentMethod: "UPI",
    transactionId: "",
    note: ""
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api.campaign(referralCode)
      .then(data => {
        setCampaign(data.campaign);
        setPaymentAccount(data.paymentAccount);
      })
      .catch(err => setError(err.message));
  }, [referralCode]);

  const updateField = event => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const submitDonation = async event => {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      const response = await api.donate({
        ...form,
        referralCode,
        amount: Number(form.amount)
      });
      setMessage(response.message);
      setForm({
        donorName: "",
        donorEmail: "",
        donorPhone: "",
        amount: "",
        paymentMethod: "UPI",
        transactionId: "",
        note: ""
      });
    } catch (err) {
      setError(err.message);
    }
  };

  if (error && !campaign) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <p className="form-error">{error}</p>
          <Link to="/">Back to portal</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="donation-page">
      <main className="donation-shell">
        <section className="donation-hero">
          <div>
            <p className="auth-brand">Secure referral donation</p>
            <h1>{campaign?.campaign || "Loading campaign..."}</h1>
            {campaign && (
              <p>
                You are supporting <strong>{campaign.name}</strong>. Complete the payment to the organization account,
                then submit the transaction details for verification.
              </p>
            )}
          </div>

          {campaign && (
            <div className="campaign-meter">
              <span>Referral code</span>
              <strong>{campaign.referralCode}</strong>
              <small>Verified donations: Rs {Number(campaign.amountRaised || 0).toLocaleString()}</small>
            </div>
          )}
        </section>

        <div className="donation-grid">
          <section className="donation-card">
            <h2>Payment details</h2>
            <p className="donation-muted">Use one of the options below, then enter the transaction ID in the form.</p>

            <div className="payment-details">
              <div>
                <span>Pay by UPI</span>
                <strong>{paymentAccount.upiId || "Configured by organization"}</strong>
              </div>
              <div>
                <span>Bank transfer</span>
                <strong>{paymentAccount.bank || "Configured by organization"}</strong>
              </div>
            </div>

            <div className="safety-note">
              <strong>Payment safety</strong>
              <p>Donations count only after the organization confirms the transaction. Never share OTP, UPI PIN, card PIN, passwords, or banking credentials here.</p>
            </div>
          </section>

          <section className="donation-card">
            <h2>Submit for verification</h2>
            <p className="donation-muted">This helps the admin match your payment with the correct campaign.</p>

            {message && <p className="status-message">{message}</p>}
            {error && <p className="form-error">{error}</p>}

            <form className="donation-form" onSubmit={submitDonation}>
              <input name="donorName" value={form.donorName} onChange={updateField} placeholder="Donor name" type="text" />
              <input name="donorEmail" value={form.donorEmail} onChange={updateField} placeholder="Donor email" type="email" />
              <input name="donorPhone" value={form.donorPhone} onChange={updateField} placeholder="Phone number" type="text" />
              <input name="amount" value={form.amount} onChange={updateField} placeholder="Amount paid (Rs)" type="number" min="1" />
              <select name="paymentMethod" value={form.paymentMethod} onChange={updateField}>
                <option>UPI</option>
                <option>Bank Transfer</option>
                <option>Cash</option>
                <option>Gateway</option>
              </select>
              <input name="transactionId" value={form.transactionId} onChange={updateField} placeholder="UPI/bank transaction ID" type="text" />
              <textarea name="note" value={form.note} onChange={updateField} placeholder="Optional note" rows="3" />
              <button type="submit">Submit donation for verification</button>
            </form>
          </section>
        </div>
      </main>
    </div>
  );
};

export default Donate;
