import React, { useState, useRef, useEffect } from "react";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Smartphone,
  Mail,
  UserRound,
  Plus,
  Minus,
  ImagePlus,
  ShieldCheck,
  X,
} from "lucide-react";
import { Button, Field, Modal } from "./UI";
import {
  DEMO_EMAIL,
  DEMO_PASSWORD,
  DEMO_CODE,
  defaultProfile,
  emailValid,
  phoneValid,
  usernameValid,
} from "../data";

async function demoPasswordDigest(value) {
  const bytes = new TextEncoder().encode(value);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}
function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M21.6 12.23c0-.71-.06-1.39-.18-2.05H12v3.88h5.38a4.6 4.6 0 0 1-1.99 3.02v2.5h3.22c1.89-1.74 2.99-4.3 2.99-7.35Z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.7 0 4.96-.9 6.61-2.42l-3.22-2.5c-.9.6-2.04.96-3.39.96-2.61 0-4.82-1.76-5.61-4.12H3.06v2.58A10 10 0 0 0 12 22Z"
      />
      <path
        fill="#FBBC05"
        d="M6.39 13.92a6 6 0 0 1 0-3.84V7.5H3.06a10 10 0 0 0 0 9l3.33-2.58Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.96c1.47 0 2.79.51 3.83 1.5l2.87-2.87A9.62 9.62 0 0 0 12 2a10 10 0 0 0-8.94 5.5l3.33 2.58C7.18 7.72 9.39 5.96 12 5.96Z"
      />
    </svg>
  );
}
function AppleIcon() {
  return (
    <svg
      width="17"
      height="18"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M16.7 1.7c.1 1.4-.4 2.8-1.2 3.8-.9 1-2.4 1.8-3.7 1.7-.2-1.4.5-2.9 1.3-3.8.9-1 2.5-1.7 3.6-1.7zM20.9 17.2c-.6 1.4-.9 2-1.7 3.2-1 1.6-2.4 3-4 3-1.4 0-1.8-.9-3.7-.9-1.8 0-2.2.9-3.7.9-1.6 0-2.8-1.5-3.8-3.1C1.3 16.2.6 11.4 2.5 8.9 3.8 7.2 5.7 6.5 7.4 6.5c1.5 0 2.7.9 3.8.9 1.1 0 2-.9 4.1-.9 1.6 0 3.4.9 4.6 2.3-4 2.2-3.3 8 .9 9.4z" />
    </svg>
  );
}
function PasswordField({
  value,
  onChange,
  placeholder = "Enter your password",
  error,
  label,
}) {
  const [show, setShow] = useState(false);
  return (
    <Field label={label} error={error}>
      <span className="input-with-icon">
        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete="current-password"
          aria-label={label || placeholder}
        />
        <button
          type="button"
          className="icon-btn"
          onClick={() => setShow(!show)}
          aria-label={show ? "Hide password" : "Show password"}
        >
          {show ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </span>
    </Field>
  );
}
function CropPhoto({ source, onCancel, onSave }) {
  const [zoom, setZoom] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [size, setSize] = useState({ w: 1, h: 1 });
  const drag = useRef(null);
  const img = useRef(null);
  const side = 300,
    scale = Math.max(side / size.w, side / size.h) * zoom,
    w = size.w * scale,
    h = size.h * scale;
  const limit = (v, max) => Math.max(-max, Math.min(max, v));
  const x = limit(position.x, (w - side) / 2),
    y = limit(position.y, (h - side) / 2);
  const save = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 300;
    canvas.height = 300;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img.current, (side - w) / 2 + x, (side - h) / 2 + y, w, h);
    onSave(canvas.toDataURL("image/jpeg", 0.88));
  };
  return (
    <Modal onClose={onCancel} className="crop-modal" title="Crop your photo">
      <p className="muted centered">
        For best results, use a JPG or PNG image of at least 300 × 300 px.
      </p>
      <div
        className="crop-view"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { sx: e.clientX, sy: e.clientY, x, y };
        }}
        onPointerMove={(e) => {
          if (drag.current)
            setPosition({
              x: drag.current.x + e.clientX - drag.current.sx,
              y: drag.current.y + e.clientY - drag.current.sy,
            });
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
      >
        <img
          ref={img}
          src={source}
          alt="Photo crop preview"
          onLoad={(e) =>
            setSize({ w: e.target.naturalWidth, h: e.target.naturalHeight })
          }
          style={{
            width: w,
            height: h,
            left: (side - w) / 2 + x,
            top: (side - h) / 2 + y,
          }}
          draggable="false"
        />
        <div className="crop-circle" />
      </div>
      <div className="zoom-control">
        <Minus size={16} />
        <input
          type="range"
          min="1"
          max="3"
          step=".01"
          value={zoom}
          onChange={(e) => setZoom(+e.target.value)}
          aria-label="Zoom photo"
        />
        <Plus size={16} />
      </div>
      <div className="modal-actions">
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button onClick={save}>Save Photo</Button>
      </div>
    </Modal>
  );
}
export default function Auth({ accounts, setAccounts, onComplete }) {
  const [step, setStep] = useState("welcome"),
    [mode, setMode] = useState("email"),
    [contact, setContact] = useState(""),
    [password, setPassword] = useState(""),
    [confirm, setConfirm] = useState(""),
    [otp, setOtp] = useState(""),
    [error, setError] = useState(""),
    [reset, setReset] = useState(false),
    [profile, setProfile] = useState({
      firstName: "",
      lastName: "",
      username: "",
      photo: "",
    }),
    [source, setSource] = useState(""),
    [photoError, setPhotoError] = useState(""),
    [social, setSocial] = useState("");
  const fileInput = useRef(null);
  useEffect(() => {
    setError("");
  }, [step]);
  const normalized =
    mode === "email"
      ? contact.trim().toLowerCase()
      : "+91" + contact.replace(/\D/g, "");
  const valid = mode === "email" ? emailValid(contact) : phoneValid(contact);
  const existing = normalized === DEMO_EMAIL || accounts[normalized];
  const updateProfile = (key, value) =>
    setProfile((p) => ({ ...p, [key]: value }));
  function enter(e) {
    e.preventDefault();
    if (!valid) {
      setError(
        mode === "email"
          ? "Enter a valid email address."
          : "Enter a valid 10-digit Indian mobile number.",
      );
      return;
    }
    setPassword("");
    setConfirm("");
    setOtp("");
    setReset(false);
    setStep(existing && mode === "email" ? "password" : "verify");
  }
  function verify(e) {
    e.preventDefault();
    if (otp !== DEMO_CODE) {
      setError("Incorrect verification code. Try 123456 for this demo.");
      return;
    }
    setError("");
    if (reset) {
      setStep("newPassword");
      return;
    }
    if (existing) {
      onComplete(accounts[normalized]?.profile || defaultProfile);
      return;
    }
    setStep(mode === "email" ? "newPassword" : "profile");
  }
  async function login(e) {
    e.preventDefault();
    const account = accounts[normalized];
    const correct = account?.passwordHash
      ? (await demoPasswordDigest(password)) === account.passwordHash
      : password === DEMO_PASSWORD;
    if (!correct) {
      setError("That password is incorrect. Please try again.");
      return;
    }
    onComplete(account?.profile || defaultProfile);
  }
  async function createPassword(e) {
    e.preventDefault();
    if (password.length < 8) {
      setError("Use at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (reset) {
      const current = accounts[normalized]?.profile || defaultProfile;
      const passwordHash = await demoPasswordDigest(password);
      setAccounts((a) => ({
        ...a,
        [normalized]: { passwordHash, profile: current },
      }));
      setStep("password");
      setPassword("");
      setConfirm("");
      return;
    }
    setStep("profile");
  }
  async function finish(e) {
    e.preventDefault();
    if (
      !profile.firstName.trim() ||
      !profile.lastName.trim() ||
      !usernameValid(profile.username)
    ) {
      setError(
        "Enter both names and a username with 3–24 letters, numbers or underscores.",
      );
      return;
    }
    if (
      Object.values(accounts).some(
        (a) => a.profile.username === profile.username,
      ) ||
      profile.username === "aanya"
    ) {
      setError("This username is already taken. Choose another.");
      return;
    }
    const result = {
      ...profile,
      firstName: profile.firstName.trim(),
      lastName: profile.lastName.trim(),
      email: mode === "email" ? normalized : "",
      phone: mode === "mobile" ? normalized : "",
    };
    const passwordHash =
      mode === "email" ? await demoPasswordDigest(password) : null;
    setAccounts((a) => ({
      ...a,
      [normalized]: { passwordHash, profile: result },
    }));
    onComplete(result);
  }
  function upload(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setPhotoError("Choose a JPG, PNG or WebP image.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setPhotoError("Choose a photo smaller than 8 MB.");
      return;
    }
    setPhotoError("");
    const r = new FileReader();
    r.onload = () => {
      const candidate = new Image();
      candidate.onload = () => setSource(String(r.result));
      candidate.onerror = () =>
        setPhotoError("This image could not be opened. Choose a valid photo.");
      candidate.src = String(r.result);
    };
    r.readAsDataURL(file);
  }
  const back = () => {
    setStep("welcome");
    setPassword("");
    setOtp("");
    setReset(false);
  };
  return (
    <main className="auth-page">
      <div className="auth-backdrop" aria-hidden="true">
        <div className="landing-top">
          <span className="landing-brand">Creators.app</span>
          <span>Sign in</span>
        </div>
        <p>YOUR CREATOR SPACE</p>
        <h1>Lo-Fi Dummy Headline Goes</h1>
        <div className="landing-line" />
        <div className="landing-placeholder" />
      </div>
      <div className="auth-wash" />
      <section
        className={`auth-card ${step === "profile" ? "profile-card" : ""}`}
      >
        {step === "welcome" && (
          <>
            <div className="auth-logo" />
            <h1 className="auth-title">Welcome to Creators.app</h1>
            <p className="auth-subtitle">Please sign in or sign up below.</p>
            <form onSubmit={enter} noValidate>
              <div className="input-label-row">
                <span>{mode === "email" ? "Email" : "Mobile number"}</span>
                <button
                  className="link-button"
                  type="button"
                  onClick={() => {
                    setMode(mode === "email" ? "mobile" : "email");
                    setContact("");
                    setError("");
                  }}
                >
                  {mode === "email" ? (
                    <Smartphone size={14} />
                  ) : (
                    <Mail size={14} />
                  )}{" "}
                  {mode === "email" ? "Use Mobile Number" : "Use Email"}
                </button>
              </div>
              <Field error={error}>
                <div className={mode === "mobile" ? "phone-input" : ""}>
                  {mode === "mobile" && <span>🇮🇳 +91</span>}
                  <input
                    aria-label={mode === "email" ? "Email" : "Mobile number"}
                    type={mode === "email" ? "email" : "tel"}
                    autoComplete={mode === "email" ? "email" : "tel-national"}
                    value={contact}
                    onChange={(e) => {
                      setContact(
                        mode === "mobile"
                          ? e.target.value.replace(/\D/g, "").slice(0, 10)
                          : e.target.value,
                      );
                      setError("");
                    }}
                    placeholder={
                      mode === "email" ? "you@email.com" : "Enter mobile number"
                    }
                  />
                </div>
              </Field>
              <Button type="submit" disabled={!valid} className="full">
                Continue with {mode === "email" ? "Email" : "Mobile Number"}
              </Button>
            </form>
            <div className="auth-separator" />
            <div className="social-buttons">
              <Button variant="outline" onClick={() => setSocial("Google")}>
                <GoogleIcon />
                Sign in with Google
              </Button>
              <Button variant="outline" onClick={() => setSocial("Apple")}>
                <AppleIcon />
                Sign in with Apple
              </Button>
            </div>
          </>
        )}
        {step === "password" && (
          <>
            <button
              className="icon-btn back-icon"
              onClick={back}
              aria-label="Back"
            >
              <ArrowLeft size={19} />
            </button>
            <div className="identity-pill">
              <span>{normalized}</span>
              <button className="link-button strong" onClick={back}>
                Edit
              </button>
            </div>
            <form onSubmit={login}>
              <h2 className="auth-step-title">Enter your password</h2>
              <p className="auth-explain">
                Welcome back! Enter your password to continue.
              </p>
              <PasswordField
                value={password}
                onChange={(v) => {
                  setPassword(v);
                  setError("");
                }}
                error={error}
              />
              <button
                type="button"
                className="link-button forgot"
                onClick={() => {
                  setReset(true);
                  setOtp("");
                  setPassword("");
                  setStep("verify");
                }}
              >
                Forgot password?
              </button>
              <Button type="submit" className="full" disabled={!password}>
                Log in
              </Button>
              {normalized === DEMO_EMAIL && !accounts[normalized]?.passwordHash && (<p className="demo-note">Demo password: {DEMO_PASSWORD}</p>)}
            </form>
          </>
        )}
        {step === "verify" && (
          <>
            <button
              className="icon-btn back-icon"
              onClick={back}
              aria-label="Back"
            >
              <ArrowLeft size={19} />
            </button>
            <div className="identity-pill">
              <span>{normalized}</span>
              <button className="link-button strong" onClick={back}>
                Edit
              </button>
            </div>
            <h2 className="auth-step-title">
              {reset
                ? "Reset your password"
                : "Verify your " +
                  (mode === "email" ? "email" : "mobile number")}
            </h2>
            <p className="auth-explain">Enter the 6-digit verification code.</p>
            <form onSubmit={verify}>
              <Field label="Verification code" error={error}>
                <input
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  className="otp-input"
                  value={otp}
                  onChange={(e) => {
                    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6));
                    setError("");
                  }}
                  placeholder="000000"
                  maxLength={6}
                />
              </Field>
              <Button
                type="submit"
                disabled={otp.length !== 6}
                className="full"
              >
                Verify and continue
              </Button>
              <div className="verify-footer">
                <span>
                  Demo code: <b>{DEMO_CODE}</b>
                </span>
                <button
                  className="link-button"
                  type="button"
                  onClick={() => setError("Demo code resent: 123456")}
                >
                  Resend code
                </button>
              </div>
            </form>
          </>
        )}
        {step === "newPassword" && (
          <>
            <button
              className="icon-btn back-icon"
              onClick={() => setStep("verify")}
              aria-label="Back"
            >
              <ArrowLeft size={19} />
            </button>
            <h2 className="auth-step-title">
              {reset ? "Set a new password" : "Create a password"}
            </h2>
            <p className="auth-explain">Use at least 8 characters.</p>
            <form onSubmit={createPassword}>
              <PasswordField
                label="Password"
                value={password}
                onChange={setPassword}
                placeholder="Choose a password"
              />
              <PasswordField
                label="Confirm password"
                value={confirm}
                onChange={setConfirm}
                placeholder="Confirm your password"
                error={error}
              />
              <Button
                type="submit"
                disabled={password.length < 8 || !confirm}
                className="full"
              >
                {reset ? "Reset password" : "Continue"}
              </Button>
            </form>
          </>
        )}
        {step === "profile" && (
          <>
            <h1 className="profile-title">Complete your profile</h1>
            <p className="auth-subtitle">This is how fans will see you.</p>
            <button
              type="button"
              className="profile-photo"
              onClick={() => fileInput.current.click()}
              aria-label="Upload profile photo"
            >
              {profile.photo ? (
                <img src={profile.photo} alt="Profile photo" />
              ) : (
                <UserRound size={34} strokeWidth={1.7} />
              )}
              <span>
                <Plus size={12} />
              </span>
            </button>
            <input
              ref={fileInput}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={upload}
              hidden
            />
            {photoError && <p className="field-error centered">{photoError}</p>}
            <form onSubmit={finish}>
              <div className="name-fields">
                <Field label="First Name">
                  <input
                    value={profile.firstName}
                    onChange={(e) => updateProfile("firstName", e.target.value)}
                    placeholder="First name"
                    maxLength={40}
                  />
                </Field>
                <Field label="Last Name">
                  <input
                    value={profile.lastName}
                    onChange={(e) => updateProfile("lastName", e.target.value)}
                    placeholder="Last name"
                    maxLength={40}
                  />
                </Field>
              </div>
              <Field label="Username" error={error}>
                <input
                  value={profile.username}
                  onChange={(e) =>
                    updateProfile(
                      "username",
                      e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""),
                    )
                  }
                  placeholder="Choose a username"
                  maxLength={24}
                />
              </Field>
              <p className="username-preview">
                creators.app/{profile.username || "username"}
              </p>
              <Button
                type="submit"
                className="full"
                disabled={
                  !profile.firstName.trim() ||
                  !profile.lastName.trim() ||
                  !usernameValid(profile.username)
                }
              >
                Continue
              </Button>
            </form>
          </>
        )}
      </section>
      {source && (
        <CropPhoto
          source={source}
          onCancel={() => setSource("")}
          onSave={(photo) => {
            updateProfile("photo", photo);
            setSource("");
          }}
        />
      )}
      {social && (
        <Modal title={`Sign in with ${social}`} onClose={() => setSocial("")}>
          <p className="muted">
            This is a mock sign-in. Choose the demo creator account to continue
            without connecting to {social}.
          </p>
          <button
            className="social-account"
            onClick={() => {
              setSocial("");
              onComplete(defaultProfile);
            }}
          >
            <span className="avatar avatar-dark">AK</span>
            <span>
              <strong>Aanya Kapoor</strong>
              <small>{DEMO_EMAIL}</small>
            </span>
            <ShieldCheck size={18} />
          </button>
          <div className="modal-actions">
            <Button variant="outline" onClick={() => setSocial("")}>
              Cancel
            </Button>
          </div>
        </Modal>
      )}
    </main>
  );
}
