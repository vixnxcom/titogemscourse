import { useState } from "react";
import { CheckCircle2, KeyRound, Lock, Save } from "lucide-react";

export default function PasswordResetPanel({ onUpdatePassword, onComplete }) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [updated, setUpdated] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    const { error: updateError } = await onUpdatePassword(password);
    setSubmitting(false);

    if (updateError) {
      setError(updateError.message || "Could not update your password.");
      return;
    }

    setUpdated(true);
  }

  return (
    <section className="auth-panel password-reset-panel">
      <div>
        <p className="eyebroww">TitoGems account security</p>
        <h1 className="gallant-bold head">Set a new password</h1>
        <p className="gry">
          Choose a new password for your student account, then continue to your course dashboard.
        </p>
      </div>

      {updated ? (
        <div className="auth-form password-reset-success">
          <CheckCircle2 size={38} aria-hidden="true" />
          <h2>Password updated</h2>
          <p>Your new password is ready. You can now continue to the student dashboard.</p>
          <button type="button" className="primary-button" onClick={onComplete}>
            Continue to dashboard
          </button>
        </div>
      ) : (
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="panel-heading">
            <KeyRound size={19} aria-hidden="true" />
            <strong>Choose a new password</strong>
          </div>

          <label htmlFor="new-password">New password</label>
          <div className="input-row">
            <Lock size={18} aria-hidden="true" />
            <input
              id="new-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Minimum 6 characters"
              autoComplete="new-password"
              required
            />
          </div>

          <label htmlFor="confirm-new-password">Confirm new password</label>
          <div className="input-row">
            <Lock size={18} aria-hidden="true" />
            <input
              id="confirm-new-password"
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Repeat your new password"
              autoComplete="new-password"
              required
            />
          </div>

          <button className="primary-button" type="submit" disabled={submitting}>
            <Save size={18} aria-hidden="true" />
            {submitting ? "Updating" : "Update password"}
          </button>
          {error ? <p className="form-message error">{error}</p> : null}
        </form>
      )}
    </section>
  );
}
