import { useState, useEffect } from "react";

const POSTERS_COL_1 = [
  { 
    title: "Sholay", 
    meta: "1975 · Film", 
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR3xWk3iPV-AT25MvHBXPuGSmXb68h_tQ1uySt_L-HdJQoB28nLfmhUGQcc&s=10" 
  },
  { 
    title: "3 Idiots", 
    meta: "2009 · Film", 
    image: "https://m.media-amazon.com/images/M/MV5BNzc4ZWQ3NmYtODE0Ny00YTQ4LTlkZWItNTBkMGQ0MmUwMmJlXkEyXkFqcGc@._V1_.jpg" 
  },
  { 
    title: "Dangal", 
    meta: "2016 · Film", 
    image: "https://m.media-amazon.com/images/M/MV5BMTQ4MzQzMzM2Nl5BMl5BanBnXkFtZTgwMTQ1NzU3MDI@._V1_.jpg" 
  },
  { 
    title: "RRR", 
    meta: "2022 · Film", 
    image: "https://upload.wikimedia.org/wikipedia/en/d/d7/RRR_Poster.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original" 
  },
  { 
    title: "KGF Chapter 1", 
    meta: "2018 · Film", 
    image: "https://m.media-amazon.com/images/S/pv-target-images/0978dc3775492a124027b21df5153ab61b4c90cc518cbe126ebb3769d34640d5.jpg" 
  },
  { 
    title: "The Godfather", 
    meta: "1972 · Film", 
    image: "https://m.media-amazon.com/images/M/MV5BNGEwYjgwOGQtYjg5ZS00Njc1LTk2ZGEtM2QwZWQ2NjdhZTE5XkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg" 
  },
  { 
    title: "Jurassic Park", 
    meta: "1993 · Film", 
    image: "https://upload.wikimedia.org/wikipedia/en/e/e7/Jurassic_Park_poster.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original" 
  },
  { 
    title: "Saiyaara", 
    meta: "2025 · Film", 
    image: "https://m.media-amazon.com/images/M/MV5BMTk2ZmFhYjctYWZiYy00N2IxLWEzMWItZGRiMDY4ZDQwZWFlXkEyXkFqcGc@._V1_.jpg" 
  },
];

const POSTERS_COL_2 = [
  { 
    title: "Avenger Infinity War", 
    meta: "2018 · Film", 
    image: "https://m.media-amazon.com/images/M/MV5BMjMxNjY2MDU1OV5BMl5BanBnXkFtZTgwNzY1MTUwNTM@._V1_FMjpg_UX1000_.jpg" 
  },
  { 
    title: "Mirzapur", 
    meta: "Series", 
    image: "https://resizing.flixster.com/-XZAfHZM39UwaGJIFWKAE8fS0ak=/v3/t/assets/p16201104_b_v11_ab.jpg" 
  },
  { 
    title: "Inception", 
    meta: "2010 · Film", 
    image: "https://upload.wikimedia.org/wikipedia/en/2/2e/Inception_%282010%29_theatrical_poster.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original" 
  },
  { 
    title: "The Batman", 
    meta: "2022 · Film", 
    image: "https://upload.wikimedia.org/wikipedia/en/f/ff/The_Batman_%28film%29_poster.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original" 
  },
  { 
    title: "Interstellar", 
    meta: "2014 · Film", 
    image: "https://m.media-amazon.com/images/M/MV5BYzdjMDAxZGItMjI2My00ODA1LTlkNzItOWFjMDU5ZDJlYWY3XkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg" 
  },
  { 
    title: "Breaking Bad", 
    meta: "Series", 
    image: "https://resizing.flixster.com/62L88C8qWkMfLCuFC81FWJYCo2Y=/fit-in/705x460/v2/https://resizing.flixster.com/-XZAfHZM39UwaGJIFWKAE8fS0ak=/v3/t/assets/p185846_b_v8_ad.jpg" 
  },
  { 
    title: "Stranger Things", 
    meta: "Series", 
    image: "https://m.media-amazon.com/images/M/MV5BMjEzMDAxOTUyMV5BMl5BanBnXkFtZTgwNzAxMzYzOTE@._V1_FMjpg_UX1000_.jpg" 
  },
];

function validateMobile(v) {
  return /^[6-9]\d{9}$/.test(v);
}
function validateUsername(v) {
  return /^[a-zA-Z0-9_]{4,20}$/.test(v);
}
function validatePassword(v) {
  return v.length >= 8 && /[A-Za-z]/.test(v) && /\d/.test(v);
}
function validateEmail(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}
function isAdult13(dobStr) {
  if (!dobStr) return false;
  const dob = new Date(dobStr);
  if (isNaN(dob.getTime())) return false;
  const now = new Date();
  if (dob > now) return false;
  const age = (now - dob) / (365.25 * 24 * 3600 * 1000);
  return age >= 13 && age < 120;
}
function generateOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function PosterCard({ item }) {
  return (
    <div
      className="poster-card"
      style={{
        backgroundImage: `linear-gradient(180deg, rgba(0,0,0,0.1) 40%, rgba(9,5,6,0.92) 100%), url(${item.image})`,
      }}
    >
      <div className="poster-inner">
        <span className="poster-title">{item.title}</span>
        <span className="poster-meta">{item.meta}</span>
      </div>
    </div>
  );
}

function PosterStream() {
  return (
    <div className="poster-showcase" aria-hidden="true">
      <div className="stream-col up">
        <div className="stream-track">
          {[...POSTERS_COL_1, ...POSTERS_COL_1].map((p, idx) => (
            <PosterCard key={`c1-${idx}`} item={p} />
          ))}
        </div>
      </div>
      <div className="stream-col down">
        <div className="stream-track">
          {[...POSTERS_COL_2, ...POSTERS_COL_2].map((p, idx) => (
            <PosterCard key={`c2-${idx}`} item={p} />
          ))}
        </div>
      </div>
    </div>
  );
}

function Field({ id, label, optional, error, hint, children }) {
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

function Toast({ toast }) {
  if (!toast) return null;
  return <div className={`form-toast show ${toast.type}`}>{toast.message}</div>;
}

export default function App() {
  const [view, setView] = useState("login");
  const [accounts, setAccounts] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);

  const [loginId, setLoginId] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [loginErrors, setLoginErrors] = useState({});
  const [loginToast, setLoginToast] = useState(null);

  const [mobile, setMobile] = useState("");
  const [mobileError, setMobileError] = useState(false);
  const [mobileToast, setMobileToast] = useState(null);

  const [otp, setOtp] = useState("");
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [otpError, setOtpError] = useState(false);
  const [otpToast, setOtpToast] = useState(null);
  const [resendSeconds, setResendSeconds] = useState(30);

  const emptyProfile = { firstName: "", lastName: "", dob: "", gender: "", email: "", username: "", password: "", confirmPassword: "" };
  const [profile, setProfile] = useState(emptyProfile);
  const [profileErrors, setProfileErrors] = useState({});
  const [profileToast, setProfileToast] = useState(null);

  useEffect(() => {
    if (view !== "signup-otp" || resendSeconds <= 0) return;
    const t = setTimeout(() => setResendSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [view, resendSeconds]);

  function findAccount(identifier) {
    const idLower = identifier.trim().toLowerCase();
    return accounts.find((a) => a.username.toLowerCase() === idLower || a.mobile === identifier.trim());
  }

  function handleLoginSubmit(e) {
    e.preventDefault();
    setLoginToast(null);
    const errs = {};
    if (!loginId.trim()) errs.id = true;
    if (!loginPass) errs.pass = true;
    setLoginErrors(errs);
    if (errs.id || errs.pass) return;

    const account = findAccount(loginId);
    if (!account || account.password !== loginPass) {
      setLoginToast({ message: "Invalid credentials.", type: "err" });
      return;
    }
    setCurrentUser(account);
    setView("welcome");
  }

  function handleMobileSubmit(e) {
    e.preventDefault();
    setMobileToast(null);
    if (!validateMobile(mobile)) {
      setMobileError(true);
      return;
    }
    setMobileError(false);
    if (accounts.some((a) => a.mobile === mobile)) {
      setMobileToast({ message: "Number already registered. Please log in.", type: "err" });
      return;
    }
    setGeneratedOtp(generateOtp());
    setOtp("");
    setOtpError(false);
    setResendSeconds(30);
    setView("signup-otp");
  }

  function handleOtpSubmit(e) {
    e.preventDefault();
    setOtpToast(null);
    if (otp.trim().length !== 6 || otp.trim() !== generatedOtp) {
      setOtpError(true);
      setOtpToast({ message: "Incorrect OTP.", type: "err" });
      return;
    }
    setOtpError(false);
    setProfile(emptyProfile);
    setProfileErrors({});
    setView("signup-profile");
  }

  function handleResend() {
    setGeneratedOtp(generateOtp());
    setOtp("");
    setOtpToast({ message: "Code resent.", type: "ok" });
    setResendSeconds(30);
  }

  function updateProfile(key, value) {
    setProfile((p) => ({ ...p, [key]: value }));
  }

  function handleProfileSubmit(e) {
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

    if (accounts.some((a) => a.username.toLowerCase() === profile.username.trim().toLowerCase())) {
      setProfileErrors((e) => ({ ...e, username: true }));
      setProfileToast({ message: "Username already taken.", type: "err" });
      return;
    }

    const account = {
      mobile,
      username: profile.username.trim(),
      password: profile.password,
      firstName: profile.firstName.trim(),
      lastName: profile.lastName.trim(),
      dob: profile.dob,
      gender: profile.gender,
      email: profile.email.trim() || null,
    };
    setAccounts((a) => [...a, account]);
    setCurrentUser(account);
    setView("welcome");
  }

  function handleSignOut() {
    setCurrentUser(null);
    setLoginId("");
    setLoginPass("");
    setLoginErrors({});
    setLoginToast(null);
    setView("login");
  }

  const isSignupFamily = view.indexOf("signup") === 0;
  const activeTab = view === "welcome" ? (accounts.length && currentUser ? null : "login") : isSignupFamily ? "signup" : "login";

  return (
    <div className="bf-root">
      <style>{CSS}</style>

      {/* Floating backdrop stream for mobile/narrow view */}
      <div className="bg-posters-layer" aria-hidden="true">
        <PosterStream />
      </div>

      <div className="layout">
        {/* ============ HERO SECTION ============ */}
        <header className="hero">
          <div className="filmstrip" aria-hidden="true">
            {Array.from({ length: 14 }).map((_, i) => (
              <span key={i}></span>
            ))}
          </div>

          <div className="hero-content">
            <div className="brand">
              <span className="brand-mark">
                Binge<em>Flix</em>
              </span>
              <span className="brand-tag">movies &amp; series</span>
            </div>

            <div className="hero-text-block">
              <h1 className="hero-headline">
                Every country has a story worth <i>subtitling.</i>
              </h1>
              <p className="hero-sub">
                One account, every industry — Indian Cinema to K-drama to Animes & Mollywood to Nordic noir.
              </p>
            </div>

            {/* Desktop Posters Stream */}
            <div className="desktop-posters-wrap">
              <PosterStream />
            </div>
          </div>
        </header>

        {/* ============ AUTH PANEL ============ */}
        <main className="auth">
          <div className="auth-card">
            {view !== "welcome" && (
              <div className="tabs" role="tablist">
                <button className={`tab${activeTab === "login" ? " active" : ""}`} onClick={() => setView("login")} type="button">
                  Log in
                </button>
                <button className={`tab${activeTab === "signup" ? " active" : ""}`} onClick={() => setView("signup-mobile")} type="button">
                  Sign up
                </button>
              </div>
            )}

            {/* Login */}
            {view === "login" && (
              <div className="view">
                <div className="panel-head">
                  <h2 className="panel-title">Welcome back</h2>
                  <p className="panel-desc">Sign in with your username or mobile number.</p>
                </div>

                <Toast toast={loginToast} />

                <form onSubmit={handleLoginSubmit} noValidate>
                  <Field id="loginId" label="Username or mobile" error={loginErrors.id && "Required."}>
                    <input id="loginId" type="text" placeholder="e.g. arjun_watches or 98765xxxxx" autoComplete="username" value={loginId} onChange={(e) => setLoginId(e.target.value)} />
                  </Field>

                  <Field id="loginPass" label="Password" error={loginErrors.pass && "Required."}>
                    <input id="loginPass" type="password" placeholder="••••••••" autoComplete="current-password" value={loginPass} onChange={(e) => setLoginPass(e.target.value)} />
                  </Field>

                  <div className="row-between">
                    <span></span>
                    <button type="button" className="btn-ghost" onClick={() => setLoginToast({ message: "Password reset disabled in demo.", type: "ok" })}>
                      Forgot password?
                    </button>
                  </div>

                  <button type="submit" className="btn btn-primary">Log in</button>
                </form>

                <p className="switch-line">
                  New to BingeFlix? <button type="button" onClick={() => setView("signup-mobile")}>Create an account</button>
                </p>
              </div>
            )}

            {/* Signup: Mobile */}
            {view === "signup-mobile" && (
              <div className="view">
                <div className="panel-head">
                  <h2 className="panel-title">Create account</h2>
                  <p className="panel-desc">Enter your 10-digit mobile number.</p>
                </div>

                <Toast toast={mobileToast} />

                <form onSubmit={handleMobileSubmit} noValidate>
                  <Field id="mobileInput" label="Mobile number" error={mobileError && "Valid 10-digit number required."}>
                    <span className="prefix">+91</span>
                    <input id="mobileInput" type="tel" inputMode="numeric" maxLength={10} placeholder="98765 43210" autoComplete="tel-national" value={mobile} onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))} />
                  </Field>

                  <button type="submit" className="btn btn-primary">Send OTP</button>
                </form>

                <p className="switch-line">
                  Already registered? <button type="button" onClick={() => setView("login")}>Log in</button>
                </p>
              </div>
            )}

            {/* Signup: OTP */}
            {view === "signup-otp" && (
              <div className="view">
                <button type="button" className="back-link" onClick={() => setView("signup-mobile")}>&larr; Change number</button>

                <div className="panel-head">
                  <h2 className="panel-title">Verify OTP</h2>
                  <p className="panel-desc">Sent to <strong>+91 {mobile}</strong></p>
                </div>

                <div className="demo-otp">Demo OTP: <b>{generatedOtp}</b></div>
                <Toast toast={otpToast} />

                <form onSubmit={handleOtpSubmit} noValidate>
                  <Field id="otpInput" label="6-digit code" error={otpError && "Enter valid 6 digits."}>
                    <input
                      id="otpInput"
                      className="otp-input"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="000000"
                      autoComplete="one-time-code"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    />
                  </Field>

                  <div className="row-between">
                    {resendSeconds > 0 ? (
                      <span className="hint">Resend in <b>{resendSeconds}</b>s</span>
                    ) : <span></span>}
                    <button type="button" className="btn-ghost" disabled={resendSeconds > 0} onClick={handleResend}>Resend</button>
                  </div>

                  <button type="submit" className="btn btn-primary">Verify &amp; continue</button>
                </form>
              </div>
            )}

            {/* Signup: Profile */}
            {view === "signup-profile" && (
              <div className="view">
                <div className="panel-head">
                  <h2 className="panel-title">Your Profile</h2>
                  <p className="panel-desc">Set your details to finish setup.</p>
                </div>

                <Toast toast={profileToast} />

                <form onSubmit={handleProfileSubmit} noValidate>
                  <div className="field-row">
                    <Field id="firstName" label="First name" error={profileErrors.firstName && "Required"}>
                      <input id="firstName" type="text" placeholder="Arjun" autoComplete="given-name" value={profile.firstName} onChange={(e) => updateProfile("firstName", e.target.value)} />
                    </Field>
                    <Field id="lastName" label="Last name" error={profileErrors.lastName && "Required"}>
                      <input id="lastName" type="text" placeholder="Rao" autoComplete="family-name" value={profile.lastName} onChange={(e) => updateProfile("lastName", e.target.value)} />
                    </Field>
                  </div>

                  <div className="field-row">
                    <Field id="dob" label="DOB" error={profileErrors.dob && "Age 13+"}>
                      <input id="dob" type="date" autoComplete="bday" value={profile.dob} onChange={(e) => updateProfile("dob", e.target.value)} />
                    </Field>
                    <Field id="gender" label="Gender" error={profileErrors.gender && "Select"}>
                      <div className="select-wrap">
                        <select id="gender" value={profile.gender} onChange={(e) => updateProfile("gender", e.target.value)}>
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
                    <input id="email" type="email" placeholder="you@example.com" autoComplete="email" value={profile.email} onChange={(e) => updateProfile("email", e.target.value)} />
                  </Field>

                  <div className="divider"></div>

                  <Field id="username" label="Username" error={profileErrors.username && "4–20 characters"}>
                    <input id="username" type="text" placeholder="arjun_watches" autoComplete="username" value={profile.username} onChange={(e) => updateProfile("username", e.target.value)} />
                  </Field>

                  <Field id="password" label="Password" error={profileErrors.password && "8+ chars with letter & digit"}>
                    <input id="password" type="password" placeholder="••••••••" autoComplete="new-password" value={profile.password} onChange={(e) => updateProfile("password", e.target.value)} />
                  </Field>

                  <Field id="confirmPassword" label="Confirm password" error={profileErrors.confirmPassword && "Passwords don't match"}>
                    <input id="confirmPassword" type="password" placeholder="••••••••" autoComplete="new-password" value={profile.confirmPassword} onChange={(e) => updateProfile("confirmPassword", e.target.value)} />
                  </Field>

                  <button type="submit" className="btn btn-primary">Create account</button>
                </form>
              </div>
            )}

            {/* Welcome */}
            {view === "welcome" && currentUser && (
              <div className="view welcome">
                <div className="welcome-badge">
                  <svg viewBox="0 0 24 24" fill="none">
                    <path d="M4 12.5L9.5 18L20 6" stroke="#cb2d22" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <h2 className="panel-title">Welcome, {currentUser.firstName}!</h2>
                <p className="panel-desc">Your profile has been created.</p>

                <div className="profile-list">
                  <div><span>Username</span><span>{currentUser.username}</span></div>
                  <div><span>Mobile</span><span>+91 {currentUser.mobile}</span></div>
                  <div><span>Name</span><span>{currentUser.firstName} {currentUser.lastName}</span></div>
                  <div><span>DOB</span><span>{currentUser.dob || "—"}</span></div>
                  <div><span>Gender</span><span>{currentUser.gender || "—"}</span></div>
                  <div><span>Email</span><span>{currentUser.email || "—"}</span></div>
                </div>

                <button type="button" className="btn btn-primary" style={{ marginTop: 22 }} onClick={handleSignOut}>Sign out</button>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

const CSS = `
.bf-root {
  --bg: #090506;
  --surface: #1b1516;
  --input-surface: #20191a;
  --slate: #404445;
  --brick: #912614;
  --vermilion: #cb2d22;
  --text-hi: #f4ede9;
  --text-lo: #a99f9c;
  --text-faint: #6f6664;
  --line: rgba(244, 237, 233, 0.08);
  --font-display: 'Georgia', serif;
  --font-body: 'Inter', system-ui, -apple-system, sans-serif;
  --radius: 4px;
  position: relative;
  width: 100vw;
  min-height: 100vh;
  background: var(--bg);
  color: var(--text-hi);
  font-family: var(--font-body);
  overflow-x: hidden;
  -webkit-font-smoothing: antialiased;
}

.bf-root * { box-sizing: border-box; }
.bf-root button { font-family: inherit; }
.bf-root ::selection { background: var(--vermilion); color: #fff; }

/* 2-column desktop grid */
.layout {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: 1.15fr 1fr;
  width: 100%;
  height: 100vh;
  max-height: 100vh;
}

/* Left Hero Section */
.hero {
  position: relative;
  background:
    radial-gradient(80% 60% at 10% 10%, rgba(145, 38, 20, 0.25), transparent 60%),
    linear-gradient(180deg, #100a0b 0%, #080405 100%);
  padding: 44px 44px 36px 72px;
  border-right: 1px solid var(--line);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  height: 100%;
}

.hero-content {
  display: flex;
  flex-direction: column;
  height: 100%;
  gap: 20px;
}

.filmstrip {
  position: absolute;
  left: 0; top: 0; bottom: 0; width: 28px;
  background: rgba(5, 3, 3, 0.9);
  border-right: 1px solid var(--line);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-evenly;
  padding: 10px 0;
  z-index: 3;
}
.filmstrip span {
  width: 12px;
  height: 12px;
  border-radius: 2px;
  background: var(--bg);
  border: 1px solid rgba(244, 237, 233, 0.15);
}

.brand { display: flex; align-items: baseline; gap: 10px; }
.brand-mark {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 28px;
  letter-spacing: 0.02em;
}
.brand-mark em { font-style: italic; color: var(--vermilion); }
.brand-tag {
  font-size: 12px;
  color: var(--text-lo);
  border-left: 1px solid var(--slate);
  padding-left: 10px;
}

.hero-text-block { max-width: 480px; }
.hero-headline {
  font-family: var(--font-display);
  font-size: clamp(24px, 2.6vw, 36px);
  line-height: 1.18;
  margin: 0 0 8px;
  font-weight: 600;
}
.hero-headline i { font-style: italic; color: var(--vermilion); }
.hero-sub {
  font-size: 14px;
  line-height: 1.5;
  color: var(--text-lo);
  margin: 0;
}

/* Vertical scrolling showcase */
.desktop-posters-wrap {
  flex: 1;
  min-height: 0;
  position: relative;
  overflow: hidden;
  mask-image: linear-gradient(180deg, transparent 0%, rgba(0,0,0,1) 8%, rgba(0,0,0,1) 92%, transparent 100%);
  -webkit-mask-image: linear-gradient(180deg, transparent 0%, rgba(0,0,0,1) 8%, rgba(0,0,0,1) 92%, transparent 100%);
}

.poster-showcase {
  display: flex;
  gap: 20px;
  justify-content: center;
  align-items: center;
  height: 100%;
  width: 100%;
}

.stream-col {
  width: 140px;
  height: 100%;
  overflow: hidden;
  position: relative;
}

.stream-track {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
}

.poster-card {
  width: 100%;
  aspect-ratio: 2 / 3;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.22);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.7);
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 12px;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  flex-shrink: 0;
}

.poster-inner {
  display: flex;
  flex-direction: column;
  gap: 3px;
  text-shadow: 0 2px 6px rgba(0, 0, 0, 0.95);
}
.poster-title {
  font-family: var(--font-display);
  font-size: 13px;
  font-weight: 700;
  color: #fff;
  line-height: 1.15;
}
.poster-meta {
  font-size: 9.5px;
  color: rgba(255, 255, 255, 0.85);
}

.stream-col.up .stream-track { animation: scrollUp 22s linear infinite; }
.stream-col.down .stream-track { animation: scrollDown 22s linear infinite; }

@keyframes scrollUp {
  0% { transform: translateY(0); }
  100% { transform: translateY(-50%); }
}
@keyframes scrollDown {
  0% { transform: translateY(-50%); }
  100% { transform: translateY(0); }
}

/* Background floating posters for Mobile: fully contained and sharp */
.bg-posters-layer {
  position: fixed;
  inset: 0;
  z-index: 1;
  opacity: 0.65;
  pointer-events: none;
  display: none;
  overflow: hidden;
}

/* Right Auth Section */
.auth {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 32px;
  background: var(--bg);
  height: 100%;
  overflow-y: auto;
}

.auth-card {
  width: 100%;
  max-width: 380px;
}

.tabs {
  display: flex;
  border-bottom: 1px solid var(--line);
  margin-bottom: 24px;
}
.tab {
  flex: 1;
  background: none;
  border: none;
  color: var(--text-faint);
  font-size: 15px;
  font-weight: 600;
  padding: 0 0 12px;
  cursor: pointer;
  position: relative;
}
.tab.active { color: var(--text-hi); }
.tab::after {
  content: "";
  position: absolute;
  left: 0; right: 0; bottom: -1px;
  height: 2px;
  background: var(--vermilion);
  transform: scaleX(0);
  transition: transform .2s ease;
}
.tab.active::after { transform: scaleX(1); }

.panel-head { margin-bottom: 20px; }
.panel-title {
  font-family: var(--font-display);
  font-size: 24px;
  font-weight: 500;
  margin: 0 0 5px;
}
.panel-desc {
  font-size: 13px;
  color: var(--text-lo);
  margin: 0;
  line-height: 1.45;
}

.field { margin-bottom: 14px; }
.field-row { display: flex; gap: 10px; }
.field-row .field { flex: 1; }

label {
  display: block;
  font-size: 12px;
  color: var(--text-lo);
  margin-bottom: 5px;
}
label .opt { color: var(--text-faint); }

.input-wrap {
  display: flex;
  align-items: stretch;
  background: var(--input-surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
}
.input-wrap:focus-within { border-color: var(--vermilion); }
.prefix {
  display: flex;
  align-items: center;
  padding: 0 10px;
  font-size: 13.5px;
  color: var(--text-lo);
  border-right: 1px solid var(--line);
}
.bf-root input, .bf-root select {
  width: 100%;
  background: transparent;
  border: none;
  color: var(--text-hi);
  font-size: 14px;
  font-family: var(--font-body);
  padding: 10px 12px;
  min-width: 0;
}
.bf-root input:focus, .bf-root select:focus { outline: none; }
.bf-root input::placeholder { color: var(--text-faint); }
.select-wrap { position: relative; width: 100%; display: flex; }
.select-wrap::after {
  content: "";
  position: absolute;
  right: 12px; top: 50%;
  width: 6px; height: 6px;
  border-right: 1.5px solid var(--text-lo);
  border-bottom: 1.5px solid var(--text-lo);
  transform: translateY(-65%) rotate(45deg);
  pointer-events: none;
}

.otp-input {
  text-align: center;
  font-size: 18px;
  letter-spacing: 0.28em;
}
.hint { font-size: 11px; color: var(--text-faint); margin-top: 4px; }
.error-text { font-size: 11.5px; color: var(--vermilion); margin-top: 4px; }
.field.has-error .input-wrap { border-color: var(--vermilion); }

.btn {
  width: 100%;
  padding: 12px 14px;
  border-radius: var(--radius);
  border: none;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}
.btn-primary { background: var(--vermilion); color: #fff; }
.btn-primary:hover { filter: brightness(1.1); }
.btn-ghost {
  background: none;
  border: none;
  color: var(--text-lo);
  font-size: 12.5px;
  cursor: pointer;
  text-decoration: underline;
  padding: 0;
}

.demo-otp {
  background: rgba(145, 38, 20, 0.16);
  border: 1px dashed var(--brick);
  border-radius: var(--radius);
  padding: 8px 11px;
  font-size: 12px;
  color: #e7bfb2;
  margin-bottom: 14px;
}
.demo-otp b { color: #fff; letter-spacing: 0.08em; }

.row-between {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
.divider { height: 1px; background: var(--line); margin: 18px 0; }
.switch-line {
  text-align: center;
  font-size: 13px;
  color: var(--text-lo);
  margin-top: 16px;
}
.switch-line button {
  background: none;
  border: none;
  color: var(--vermilion);
  font-weight: 600;
  cursor: pointer;
}

.back-link {
  background: none;
  border: none;
  color: var(--text-faint);
  font-size: 12px;
  cursor: pointer;
  margin-bottom: 10px;
  padding: 0;
}
.form-toast {
  font-size: 12px;
  padding: 8px 12px;
  border-radius: var(--radius);
  margin-bottom: 12px;
}
.form-toast.err { background: rgba(203, 45, 34, 0.16); border: 1px solid var(--vermilion); color: #f3b8b3; }
.form-toast.ok { background: rgba(145, 38, 20, 0.16); border: 1px solid var(--brick); color: #e7bfb2; }

.welcome-badge {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: rgba(203, 45, 34, 0.15);
  border: 1px solid var(--vermilion);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
}
.welcome-badge svg { width: 16px; height: 16px; }
.profile-list div {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px solid var(--line);
  font-size: 13px;
}
.profile-list span:first-child { color: var(--text-lo); }
.profile-list span:last-child { color: var(--text-hi); font-weight: 500; }

/* Responsive adjustments for true mobile screens (< 820px) */
@media (max-width: 820px) {
  .layout {
    grid-template-columns: 1fr;
    height: auto;
    max-height: none;
    min-height: 100vh;
  }
  .hero {
    height: auto;
    padding: 24px 20px 14px 44px;
    border-right: none;
    border-bottom: 1px solid var(--line);
    background: rgba(16, 10, 11, 0.88);
  }
  .hero-content {
    gap: 8px;
  }
  .hero-text-block {
    max-width: 100%;
  }
  .desktop-posters-wrap {
    display: none;
  }
  .bg-posters-layer {
    display: block;
  }
  .auth {
    height: auto;
    min-height: calc(100vh - 120px);
    background: rgba(9, 5, 6, 0.82);
    padding: 28px 20px 48px;
  }
}
`;
