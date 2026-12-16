import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { X } from "lucide-react";
import { RecaptchaVerifier, signInWithPhoneNumber } from "firebase/auth";
import { POSTERS_COL_1, POSTERS_COL_2 } from "../../data/catalog";
import {
  validateMobile,
  validateUsername,
  validatePassword,
  validateEmail,
  isAdult13,
  formatDobInput,
  getUserKey,
} from "../../utils/helpers";
import {
  auth,
  saveAccountToCloud,
  findAccountInCloud,
  checkAccountExistsInCloud,
  fetchUserActivityFromCloud,
} from "../../services/firebase";
import { setCurrentUser, registerAccount, hydrateCloudState } from "../../store/bingeflixSlice";

/* ============================== POSTER CAROUSEL (AUTH) ============================== */

function StreamPosterCard({ item }) {
  return (
    <div
      className="stream-poster-card"
      style={{ backgroundImage: `linear-gradient(180deg, rgba(0,0,0,0.1) 40%, rgba(9,5,6,0.92) 100%), url(${item.image})` }}
    >
      <div className="stream-inner">
        <span className="stream-title">{item.title}</span>
        <span className="stream-meta">{item.meta}</span>
      </div>
    </div>
  );
}

function AuthPosterStream() {
  return (
    <div className="poster-showcase" aria-hidden="true">
      <div className="stream-col up">
        <div className="stream-track">
          {[...POSTERS_COL_1, ...POSTERS_COL_1].map((p, idx) => (
            <StreamPosterCard key={`c1-${idx}`} item={p} />
          ))}
        </div>
      </div>
      <div className="stream-col down">
        <div className="stream-track">
          {[...POSTERS_COL_2, ...POSTERS_COL_2].map((p, idx) => (
            <StreamPosterCard key={`c2-${idx}`} item={p} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function Field({ id, label, optional, error, hint, children }) {
  return (
    <div className={`field${error ? " has-error" : ""}`}>
      <label htmlFor={id}>
        {label}
        {optional && <span className="opt"> (optional)</span>}
      </label>
      <div className="input-wrap">{children}</div>
      {hint && !error && <p className="hint">{hint}</p>}
      {error && <p className="error-text">{error}</p>}
    </div>
  );
}


/* ============================== BLENDED AUTH VIEW ============================== */

export function AuthOverlay({ onClose, onAuthSuccess }) {
  const dispatch = useDispatch();
  const accounts = useSelector((state) => state.bingeflix.accounts);

  const [authView, setAuthView] = useState("login");
  const [loginId, setLoginId] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [loginErrors, setLoginErrors] = useState({});
  const [loginToast, setLoginToast] = useState(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [mobile, setMobile] = useState("");
  const [mobileError, setMobileError] = useState(false);
  const [mobileToast, setMobileToast] = useState(null);
  const [sendingOtp, setSendingOtp] = useState(false);

  const [otp, setOtp] = useState("");
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [otpError, setOtpError] = useState(false);
  const [otpToast, setOtpToast] = useState(null);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(30);

  const emptyProfile = { firstName: "", lastName: "", dob: "", gender: "", email: "", username: "", password: "", confirmPassword: "" };
  const [profile, setProfile] = useState(emptyProfile);
  const [profileErrors, setProfileErrors] = useState({});
  const [profileToast, setProfileToast] = useState(null);
  const [creatingAccount, setCreatingAccount] = useState(false);

  useEffect(() => {
    if (!window.recaptchaVerifier) {
      window.recaptchaVerifier = new RecaptchaVerifier(auth, "recaptcha-container", {
        size: "invisible",
      });
    }
    return () => {
      if (window.recaptchaVerifier) {
        try {
          window.recaptchaVerifier.clear();
        } catch {}
        window.recaptchaVerifier = null;
      }
    };
  }, []);

  useEffect(() => {
    if (authView !== "signup-otp" || resendSeconds <= 0) return;
    const t = setTimeout(() => setResendSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [authView, resendSeconds]);

  function findLocalAccount(identifier) {
    const idLower = identifier.trim().toLowerCase();
    return accounts.find((a) => a.username.toLowerCase() === idLower || a.mobile === identifier.trim());
  }

  async function handleLoginSubmit(e) {
    e.preventDefault();
    setLoginToast(null);
    const errs = {};
    if (!loginId.trim()) errs.id = true;
    if (!loginPass) errs.pass = true;
    setLoginErrors(errs);
    if (errs.id || errs.pass) return;

    setLoggingIn(true);
    try {
      let account = await findAccountInCloud(loginId);
      if (!account) {
        account = findLocalAccount(loginId);
      }

      if (!account) {
        setLoginToast({
          message: "No account found. Redirecting to sign up...",
          type: "err",
        });
        setTimeout(() => setAuthView("signup-mobile"), 1500);
        return;
      }

      if (account.password !== loginPass) {
        setLoginToast({
          message: "Incorrect password. Please check and try again.",
          type: "err",
        });
        return;
      }

      dispatch(setCurrentUser(account));
      const cloudActivity = await fetchUserActivityFromCloud(getUserKey(account));
      if (cloudActivity) {
        dispatch(hydrateCloudState({ userKey: getUserKey(account), activity: cloudActivity }));
      }
      onAuthSuccess(account);
    } catch (err) {
      console.error("Cloud login error:", err);
      setLoginToast({ message: "Unable to sign in right now. Try again.", type: "err" });
    } finally {
      setLoggingIn(false);
    }
  }

  async function triggerSmsOtp() {
    setSendingOtp(true);
    try {
      if (!window.recaptchaVerifier) {
        window.recaptchaVerifier = new RecaptchaVerifier(auth, "recaptcha-container", {
          size: "invisible",
        });
      }
      const result = await signInWithPhoneNumber(auth, `+91${mobile}`, window.recaptchaVerifier);
      setConfirmationResult(result);
      setOtp("");
      setOtpError(false);
      setOtpToast(null);
      setResendSeconds(30);
      setAuthView("signup-otp");
    } catch (err) {
      console.error("Firebase SMS OTP Error:", err);
      const readableError =
        err.code === "auth/too-many-requests"
          ? "Too many OTP requests. Please wait a bit or use a test number."
          : err.code === "auth/invalid-phone-number"
          ? "Invalid Indian mobile number format."
          : err.message || "Could not send SMS OTP. Try again.";
      setMobileToast({ message: readableError, type: "err" });
      setOtpToast({ message: readableError, type: "err" });
      if (window.recaptchaVerifier) {
        try {
          window.recaptchaVerifier.clear();
        } catch {}
        window.recaptchaVerifier = null;
      }
    } finally {
      setSendingOtp(false);
    }
  }

  async function handleMobileSubmit(e) {
    e.preventDefault();
    setMobileToast(null);
    if (!validateMobile(mobile)) {
      setMobileError(true);
      return;
    }
    setMobileError(false);

    setSendingOtp(true);
    try {
      const existing = await checkAccountExistsInCloud({ mobile });
      if (existing === "mobile" || accounts.some((a) => a.mobile === mobile)) {
        setMobileToast({ message: "Number already registered. Please log in.", type: "err" });
        setSendingOtp(false);
        return;
      }
    } catch (err) {
      console.error("Cloud mobile check error:", err);
    }

    await triggerSmsOtp();
  }

  async function handleOtpSubmit(e) {
    e.preventDefault();
    setOtpToast(null);
    if (otp.trim().length !== 6 || !confirmationResult) {
      setOtpError(true);
      setOtpToast({ message: "Enter the 6-digit code sent to your phone.", type: "err" });
      return;
    }

    try {
      setVerifyingOtp(true);
      await confirmationResult.confirm(otp.trim());
      setOtpError(false);
      setProfile(emptyProfile);
      setProfileErrors({});
      setAuthView("signup-profile");
    } catch {
      setOtpError(true);
      setOtpToast({ message: "Incorrect or expired OTP.", type: "err" });
    } finally {
      setVerifyingOtp(false);
    }
  }

  async function handleProfileSubmit(e) {
    e.preventDefault();
    setProfileToast(null);

    const errs = {
      firstName: profile.firstName.trim().length < 1,
      lastName: profile.lastName.trim().length < 1,
      dob: !isAdult13(profile.dob),
      gender: !profile.gender,
      email: profile.email.trim().length > 0 && !validateEmail(profile.email.trim()),
      username: !validateUsername(profile.username.trim()),
      password: !validatePassword(profile.password),
      confirmPassword: profile.password !== profile.confirmPassword || profile.confirmPassword.length === 0,
    };
    setProfileErrors(errs);
    if (Object.values(errs).some(Boolean)) {
      setProfileToast({ message: "Please fix highlighted fields.", type: "err" });
      return;
    }

    setCreatingAccount(true);
    try {
      const taken = await checkAccountExistsInCloud({ username: profile.username.trim() });
      if (taken === "username") {
        setProfileErrors((prev) => ({ ...prev, username: true }));
        setProfileToast({ message: "Username already taken. Choose another.", type: "err" });
        setCreatingAccount(false);
        return;
      }

      const newAcc = {
        mobile,
        username: profile.username.trim(),
        password: profile.password,
        firstName: profile.firstName.trim(),
        lastName: profile.lastName.trim(),
        dob: profile.dob,
        gender: profile.gender,
        email: profile.email.trim() || null,
        createdAt: new Date().toISOString(),
      };

      await saveAccountToCloud(newAcc);
      dispatch(registerAccount(newAcc));
      onAuthSuccess(newAcc);
    } catch (err) {
      console.error("Failed saving account to Firestore:", err);
      setProfileToast({ message: "Could not save profile to cloud. Check Firestore rules.", type: "err" });
    } finally {
      setCreatingAccount(false);
    }
  }

  return (
    <div className="auth-overlay">
      <div id="recaptcha-container" />
      <button className="auth-close-btn" onClick={onClose} aria-label="Close auth"><X size={18} /></button>
      <div className="layout">
        <header className="hero-auth">
          <div className="filmstrip" aria-hidden="true">
            {Array.from({ length: 14 }).map((_, i) => <span key={i} />)}
          </div>
          <div className="hero-content">
            <div className="brand">
              <span className="brand-mark">Binge<em>Flix</em></span>
              <span className="brand-tag">movies &amp; series</span>
            </div>
            <div className="hero-text-block">
              <h1 className="hero-headline">Every country has a story worth <i>subtitling.</i></h1>
              <p className="hero-sub">One account, every industry — Indian Cinema to K-drama to Anime &amp; Mollywood to Nordic noir.</p>
            </div>
            <div className="desktop-posters-wrap">
              <AuthPosterStream />
            </div>
          </div>
        </header>

        <main className="auth-panel">
          <div className="auth-card">
            <div className="tabs" role="tablist">
              <button className={`tab ${authView === "login" ? "active" : ""}`} onClick={() => setAuthView("login")} type="button">Log In</button>
              <button className={`tab ${authView.startsWith("signup") ? "active" : ""}`} onClick={() => setAuthView("signup-mobile")} type="button">Sign Up</button>
            </div>

            {authView === "login" && (
              <div>
                <div className="panel-head">
                  <h2 className="panel-title">Welcome back</h2>
                  <p className="panel-desc">Sign in with your username or mobile number.</p>
                </div>
                {loginToast && <div className={`form-toast ${loginToast.type}`}>{loginToast.message}</div>}
                <form onSubmit={handleLoginSubmit} noValidate>
                  <Field id="loginId" label="Username or mobile" error={loginErrors.id && "Required."}>
                    <input id="loginId" type="text" placeholder="e.g. arjun_watches or 98765xxxxx" value={loginId} onChange={(e) => setLoginId(e.target.value)} />
                  </Field>
                  <Field id="loginPass" label="Password" error={loginErrors.pass && "Required."}>
                    <input id="loginPass" type="password" placeholder="••••••••" value={loginPass} onChange={(e) => setLoginPass(e.target.value)} />
                  </Field>
                  <div className="row-between">
                    <span />
                    <button type="button" className="btn-ghost sm" style={{ padding: 0, border: "none" }} onClick={() => setLoginToast({ message: "Password reset disabled in demo.", type: "ok" })}>Forgot password?</button>
                  </div>
                  <button type="submit" className="btn-auth" disabled={loggingIn}>
                    {loggingIn ? "Signing in..." : "Log in"}
                  </button>
                </form>
                <p className="switch-line">New to BingeFlix? <button type="button" onClick={() => setAuthView("signup-mobile")}>Create an account</button></p>
              </div>
            )}

            {authView === "signup-mobile" && (
              <div>
                <div className="panel-head">
                  <h2 className="panel-title">Create account</h2>
                  <p className="panel-desc">Enter your 10-digit mobile number for SMS verification.</p>
                </div>
                {mobileToast && <div className={`form-toast ${mobileToast.type}`}>{mobileToast.message}</div>}
                <form onSubmit={handleMobileSubmit} noValidate>
                  <Field id="mobileInput" label="Mobile number" error={mobileError && "Valid 10-digit number required."}>
                    <span className="prefix">+91</span>
                    <input id="mobileInput" type="tel" inputMode="numeric" maxLength={10} placeholder="98765 43210" value={mobile} onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))} />
                  </Field>
                  <button type="submit" className="btn-auth" disabled={sendingOtp}>
                    {sendingOtp ? "Sending SMS OTP..." : "Send OTP"}
                  </button>
                </form>
                <p className="switch-line">Already registered? <button type="button" onClick={() => setAuthView("login")}>Log in</button></p>
              </div>
            )}

            {authView === "signup-otp" && (
              <div>
                <button type="button" className="back-link" onClick={() => setAuthView("signup-mobile")}>← Change number</button>
                <div className="panel-head">
                  <h2 className="panel-title">Verify OTP</h2>
                  <p className="panel-desc">Sent via SMS to <strong>+91 {mobile}</strong></p>
                </div>
                {otpToast && <div className={`form-toast ${otpToast.type}`}>{otpToast.message}</div>}
                <form onSubmit={handleOtpSubmit} noValidate>
                  <Field id="otpInput" label="6-digit code" error={otpError && "Enter valid 6 digits."}>
                    <input id="otpInput" className="otp-input" type="text" inputMode="numeric" maxLength={6} placeholder="000000" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))} />
                  </Field>
                  <div className="row-between">
                    {resendSeconds > 0 ? <span className="hint">Resend in <b>{resendSeconds}</b>s</span> : <span />}
                    <button
                      type="button"
                      className="btn-ghost sm"
                      style={{ padding: 0, border: "none" }}
                      disabled={resendSeconds > 0 || sendingOtp}
                      onClick={() => triggerSmsOtp()}
                    >
                      {sendingOtp ? "Sending..." : "Resend"}
                    </button>
                  </div>
                  <button type="submit" className="btn-auth" disabled={verifyingOtp}>
                    {verifyingOtp ? "Verifying..." : "Verify & continue"}
                  </button>
                </form>
              </div>
            )}

            {authView === "signup-profile" && (
              <div>
                <div className="panel-head">
                  <h2 className="panel-title">Your Profile</h2>
                  <p className="panel-desc">Set your details to finish setup.</p>
                </div>
                {profileToast && <div className={`form-toast ${profileToast.type}`}>{profileToast.message}</div>}
                <form onSubmit={handleProfileSubmit} noValidate>
                  <div className="field-row">
                    <Field id="firstName" label="First name" error={profileErrors.firstName && "Required"}>
                      <input id="firstName" type="text" placeholder="Arjun" value={profile.firstName} onChange={(e) => setProfile((p) => ({ ...p, firstName: e.target.value }))} />
                    </Field>
                    <Field id="lastName" label="Last name" error={profileErrors.lastName && "Required"}>
                      <input id="lastName" type="text" placeholder="Rao" value={profile.lastName} onChange={(e) => setProfile((p) => ({ ...p, lastName: e.target.value }))} />
                    </Field>
                  </div>
                  <div className="field-row">
                    <Field id="dob" label="DOB (DD/MM/YYYY)" error={profileErrors.dob && "Age 13+ (DD/MM/YYYY)"}>
                      <input
                        id="dob"
                        type="text"
                        inputMode="numeric"
                        placeholder="DD/MM/YYYY"
                        maxLength={10}
                        value={profile.dob}
                        onChange={(e) => {
                          const formatted = formatDobInput(e.target.value);
                          setProfile((p) => ({ ...p, dob: formatted }));
                        }}
                      />
                    </Field>
                    <Field id="gender" label="Gender" error={profileErrors.gender && "Select"}>
                      <div className="select-wrap">
                        <select id="gender" value={profile.gender} onChange={(e) => setProfile((p) => ({ ...p, gender: e.target.value }))}>
                          <option value="" disabled>Select</option>
                          <option>Female</option>
                          <option>Male</option>
                          <option>Non-binary</option>
                          <option>Prefer not to say</option>
                        </select>
                      </div>
                    </Field>
                  </div>
                  <Field id="email" label="Email" optional error={profileErrors.email && "Invalid email"}>
                    <input id="email" type="email" placeholder="you@example.com" value={profile.email} onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))} />
                  </Field>
                  <div className="divider" />
                  <Field id="username" label="Username" error={profileErrors.username && "4–20 characters"}>
                    <input id="username" type="text" placeholder="arjun_watches" value={profile.username} onChange={(e) => setProfile((p) => ({ ...p, username: e.target.value }))} />
                  </Field>
                  <Field id="password" label="Password" error={profileErrors.password && "8+ chars with letter & digit"}>
                    <input id="password" type="password" placeholder="••••••••" value={profile.password} onChange={(e) => setProfile((p) => ({ ...p, password: e.target.value }))} />
                  </Field>
                  <Field id="confirmPassword" label="Confirm password" error={profileErrors.confirmPassword && "Passwords don't match"}>
                    <input id="confirmPassword" type="password" placeholder="••••••••" value={profile.confirmPassword} onChange={(e) => setProfile((p) => ({ ...p, confirmPassword: e.target.value }))} />
                  </Field>
                  <button type="submit" className="btn-auth" disabled={creatingAccount}>
                    {creatingAccount ? "Saving to cloud..." : "Create account"}
                  </button>
                </form>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

