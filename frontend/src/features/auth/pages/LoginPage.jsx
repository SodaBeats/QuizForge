import React, { useState, useContext } from "react";
import { Navigate, useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { AuthContext } from "../../../app/providers/AuthProvider";
import { getThemeVariables } from "../../../app/providers/themeVariables.js";
import { authApi } from "../api/auth.api.js";
import ccdiLogo from "../../../assets/ccdi-logo.webp";
import "./LoginPage.css";

const LOGIN_THEME_STYLE = getThemeVariables("orange");

// Eye icon for the show/hide password toggle (inline SVG, no library needed)
function EyeIcon({ open }) {
  return open ? (
    <svg
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

export function LoginPage() {
  const { token, userInfo, setToken, setUserInfo } =
    useContext(AuthContext);
  const [isLogin, setIsLogin] = useState(true);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [role, setRole] = useState("student");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  // RequireRole redirects logged-out visitors to /login with
  // state.from = the page they wanted; return them there after login
  // instead of always dumping them on the role home.
  const location = useLocation();
  const returnTo = location.state?.from;

  if (token && userInfo?.role) {
    const roleHome = {
      teacher: "/teacher",
      student: "/student",
      admin: "/admin",
    };

    if (roleHome[userInfo.role]) {
      return <Navigate to={roleHome[userInfo.role]} replace />;
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!email || !password) {
      toast.error("Please fill in all fields");
      return;
    }

    if (!isLogin && (!firstName || !lastName)) {
      toast.error("Please enter your first and last name");
      return;
    }

    if (!isLogin && password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const body = isLogin
        ? {
            email: email.toLocaleLowerCase(),
            password: password,
          }
        : {
            first_name: firstName.trim(),
            last_name: lastName.trim(),
            email: email.toLocaleLowerCase().trim(),
            password: password,
            role: role,
          };

      const data = isLogin
        ? await authApi.login(body)
        : await authApi.signup(body);

      if (isLogin && data.user.role === "teacher") {
        setToken(data.accessToken);
        setUserInfo(data.user);
        navigate(returnTo ?? "/teacher", { replace: true });
      } else if (isLogin && data.user.role === "student") {
        setToken(data.accessToken);
        setUserInfo(data.user);
        navigate(returnTo ?? "/student", { replace: true });
      } else if (isLogin && data.user.role === "admin") {
        setToken(data.accessToken);
        setUserInfo(data.user);
        navigate(returnTo ?? "/admin", { replace: true });
      } else {
        toast.success(data.message || "Account created!");

        setIsLogin(true);
        setFirstName("");
        setLastName("");
        setEmail("");
        setPassword("");
        setConfirmPassword("");
        setShowPassword(false);
        setShowConfirmPassword(false);
      }
    } catch (error) {
      console.error("Error:", error);

      toast.error(error.message || "An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main
      style={LOGIN_THEME_STYLE}
      className={`page-container leaning-mode ${
        isLogin ? "login-mode" : "signup-mode"
      }`}
      id="pageContainer"
    >
      {/* =====================================================
          BRAND TAGLINE
          Hidden in leaning mode because it is already
          part of the background composition.
         ===================================================== */}

      <div className="brand-tagline">
        <h1>
          Smarter
          <br />
          Exams
          <br />
          <span className="accent-text">Better Learning</span>
        </h1>

        <div className="accent-bar" />
      </div>

      {/* =====================================================
          MAIN STAGE
         ===================================================== */}

      <div className="stage-wrapper">
        {/* =================================================
            CLIPBOARD CARD
            In leaning mode the full scene comes from login-design.webp.
           ================================================= */}

        <div className="clipboard-card" id="clipboardCard">
          <div className="clipboard-board">
            {/* Normal/standing mode clip */}
            <div className="clipboard-clip">
              <div className="clip-loop" />

              <div className="clip-bar" />
            </div>

            {/* =============================================
                PAPER / FORM AREA
               ============================================= */}

            <div className="paper-sheet">
              {/* =========================================
                  HEADER
                 ========================================= */}

              <header className="card-header">
                <div className="brand-logo">
                  <img
                    className="logo-icon-box"
                    src={ccdiLogo}
                    alt="CCDI"
                  />

                  <div className="brand-text">
                    <h2 className="brand-name">
                      Ilmari<span className="highlight">Gen</span>
                    </h2>

                    <p className="brand-subtext">Learn • Practice • Achieve</p>
                  </div>
                </div>

                <div className="classroom-badge">
                  <span className="badge-icon">🎓</span>

                  <div className="badge-text">
                    <span className="small-text">Built for the</span>

                    <span className="strong-text">Classroom</span>
                  </div>
                </div>
              </header>

              {/* =========================================
                  WELCOME SECTION
                 ========================================= */}

              <section className="headline-section">
                <h3 className="welcome-title">
                  {isLogin ? (
                    <>
                      Welcome <span className="highlight-orange">Back!</span>
                    </>
                  ) : (
                    <>
                      Create <span className="highlight-orange">Account!</span>
                    </>
                  )}
                </h3>

                <p className="welcome-subtitle">
                  {isLogin
                    ? "Log in to access your quizzes and continue learning."
                    : "Sign up to start creating or taking quizzes."}
                </p>
              </section>

              {/* =========================================
                  LOGIN / SIGNUP FORM
                 ========================================= */}

              <form
                id="loginForm"
                className="login-form"
                onSubmit={handleSubmit}
                autoComplete="on"
                noValidate
              >
                {/* =======================================
                    SIGNUP FIELDS
                   ======================================= */}

                {!isLogin && (
                  <>
                    {/* First + Last Name */}

                    <div className="signup-name-row">
                      <div className="form-group">
                        <label className="input-label" htmlFor="firstNameInput">
                          First name
                        </label>

                        <div className="input-wrapper">
                          <span className="input-icon">👤</span>

                          <input
                            type="text"
                            id="firstNameInput"
                            name="firstName"
                            className="custom-input"
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            placeholder="Juan"
                            required
                            autoComplete="given-name"
                          />
                        </div>
                      </div>

                      <div className="form-group">
                        <label className="input-label" htmlFor="lastNameInput">
                          Last name
                        </label>

                        <div className="input-wrapper">
                          <span className="input-icon">👤</span>

                          <input
                            type="text"
                            id="lastNameInput"
                            name="lastName"
                            className="custom-input"
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            placeholder="Dela Cruz"
                            required
                            autoComplete="family-name"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Role */}

                    <div className="form-group">
                      <label className="input-label">I am a...</label>

                      <div className="role-selector">
                        <button
                          type="button"
                          className={`role-option ${
                            role === "student" ? "active" : ""
                          }`}
                          onClick={() => setRole("student")}
                        >
                          Student
                        </button>

                        <button
                          type="button"
                          className={`role-option ${
                            role === "teacher" ? "active" : ""
                          }`}
                          onClick={() => setRole("teacher")}
                        >
                          Teacher
                        </button>
                      </div>
                    </div>
                  </>
                )}

                {/* =======================================
                    EMAIL
                   ======================================= */}

                <div className="form-group" id="emailGroup">
                  <div className="input-wrapper">
                    <span className="input-icon">✉</span>

                    <div className="input-content">
                      <input
                        type="email"
                        id="emailInput"
                        name="email"
                        className="custom-input"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Email"
                        required
                        autoComplete="email"
                      />
                    </div>
                  </div>

                  <span className="field-error" id="emailError" />
                </div>

                {/* =======================================
                    PASSWORD
                   ======================================= */}

                <div className="form-group" id="passwordGroup">
                  <div className="input-wrapper">
                    <span className="input-icon">🔒</span>

                    <div className="input-content">
                      <input
                        type={showPassword ? "text" : "password"}
                        id="passwordInput"
                        name="password"
                        className="custom-input"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Password"
                        required
                        autoComplete={
                          isLogin ? "current-password" : "new-password"
                        }
                      />
                    </div>

                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      aria-pressed={showPassword}
                    >
                      <EyeIcon open={showPassword} />
                    </button>
                  </div>

                  <span className="field-error" id="passwordError" />
                </div>

                {/* =======================================
                    CONFIRM PASSWORD
                    (same structure as Email/Password so
                    all fields have the same height)
                   ======================================= */}

                {!isLogin && (
                  <div className="form-group">
                    <div className="input-wrapper">
                      <span className="input-icon">🔒</span>

                      <div className="input-content">
                        <input
                          type={showConfirmPassword ? "text" : "password"}
                          id="confirmPasswordInput"
                          name="confirmPassword"
                          className="custom-input"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Confirm password"
                          required
                          autoComplete="new-password"
                        />
                      </div>

                      <button
                        type="button"
                        className="password-toggle"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        aria-label={
                          showConfirmPassword
                            ? "Hide confirm password"
                            : "Show confirm password"
                        }
                        aria-pressed={showConfirmPassword}
                      >
                        <EyeIcon open={showConfirmPassword} />
                      </button>
                    </div>
                  </div>
                )}

                {/* =======================================
                    REMEMBER ME
                   ======================================= */}

                {isLogin && (
                  <div className="form-options">
                    <label className="custom-checkbox-container">
                      <input
                        type="checkbox"
                        id="rememberMe"
                        name="rememberMe"
                        defaultChecked
                      />

                      <span className="checkmark">
                        <span className="check-icon">✓</span>
                      </span>

                      <span className="checkbox-label">Remember me</span>
                    </label>

                    <span className="forgot-link">Forgot password?</span>
                  </div>
                )}

                {/* =======================================
                    SUBMIT BUTTON
                   ======================================= */}

                <button
                  type="submit"
                  className="submit-btn"
                  disabled={loading}
                  id="submitBtn"
                >
                  {loading ? (
                    <>
                      <span className="loading-spinner" />

                      <span className="btn-text">Processing...</span>
                    </>
                  ) : (
                    <>
                      <span className="btn-arrow-badge">→</span>

                      <span className="btn-text">
                        {isLogin ? "Log in" : "Sign up"}
                      </span>
                    </>
                  )}
                </button>
              </form>

              {/* =========================================
                  FOOTER
                 ========================================= */}

              <footer className="card-footer">
                <p>
                  {isLogin
                    ? "Don't have an account?"
                    : "Already have an account?"}

                  <button
                    type="button"
                    className="signup-link"
                    onClick={() => {
                      setIsLogin(!isLogin);
                      setShowPassword(false);
                      setShowConfirmPassword(false);
                    }}
                  >
                    {isLogin ? "Sign up" : "Log in"}

                    <span className="small-arrow">→</span>
                  </button>
                </p>
              </footer>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
