import { useState } from "react";
import { signInWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth";
import { Navigate, useLocation } from "react-router-dom";
import { auth } from "../firebase";
import { useAuth } from "../auth/AuthContext";

function staffAuthError(error) {
  const code = String(error?.code || "");
  if (["auth/invalid-credential", "auth/invalid-login-credentials", "auth/user-not-found", "auth/wrong-password"].includes(code)) {
    return "Sign-in details weren’t accepted. Check your staff email and password.";
  }
  if (code === "auth/too-many-requests") return "Too many attempts. Please wait before trying again.";
  if (code === "auth/network-request-failed") return "Couldn’t reach the sign-in service. Check your connection and try again.";
  const reference = /^auth\/[a-z0-9-]+$/.test(code) ? code : "unavailable";
  return "The sign-in service couldn’t complete this request. Error code: " + reference;
}

export default function Login() {
  const { user } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={location.state?.from?.pathname || "/"} replace />;

  const login = async (event) => {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (error) {
      setMessage(staffAuthError(error));
    } finally {
      setBusy(false);
    }
  };

  const reset = async () => {
    if (!email.trim()) return setMessage("Enter your email address first.");
    setBusy(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setMessage("If this email is registered, check your inbox for a reset link.");
    } catch (error) {
      setMessage(staffAuthError(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="loginPage">
      <form className="loginCard" onSubmit={login}>
        <div className="loginLogo">TYREMEN</div>
        <span>SECURE ADMIN SYSTEM</span>
        <h1>Staff login</h1>
        <label>Email address<input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
        <label>Password<input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
        {message && <p role="status" className="loginMessage">{message}</p>}
        <button disabled={busy}>{busy ? "SIGNING IN…" : "SIGN IN"}</button>
        <button disabled={busy} className="loginReset" type="button" onClick={reset}>Forgot password?</button>
      </form>
    </main>
  );
}
