import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { auth } from "./firebase";
import "./UserAuth.css";

const UserAuthContext = createContext(null);

function getAuthErrorMessage(error) {
  const messages = {
    "auth/email-already-in-use": "An account already exists for this email. Login instead.",
    "auth/invalid-credential": "The email or password is incorrect.",
    "auth/invalid-email": "Enter a valid email address.",
    "auth/too-many-requests": "Too many attempts. Please wait a moment and try again.",
    "auth/weak-password": "Choose a stronger password with at least 6 characters.",
    "auth/network-request-failed": "Network error. Check your connection and try again.",
  };
  return messages[error.code] || error.message || "Authentication failed. Please try again.";
}

export function useUserAuth() {
  const context = useContext(UserAuthContext);
  if (!context) {
    throw new Error("useUserAuth must be used inside UserAuthProvider.");
  }
  return context;
}

export function UserAuthProvider({ children }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [sessionError, setSessionError] = useState("");
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  useEffect(
    () =>
      onAuthStateChanged(
        auth,
        (nextUser) => {
          setUser(nextUser);
          setAuthReady(true);
          setSessionError("");
        },
        () => {
          setAuthReady(true);
          setSessionError("We could not verify your account. Please try again.");
        }
      ),
    []
  );

  const openAuth = useCallback(() => setIsAuthOpen(true), []);
  const closeAuth = useCallback(() => setIsAuthOpen(false), []);
  const completeAuth = useCallback(() => {
    setIsAuthOpen(false);
    setSessionError("");
    navigate("/collections");
  }, [navigate]);

  return (
    <UserAuthContext.Provider value={{ user, authReady, openAuth }}>
      {children}
      {isAuthOpen && (
        <AuthDialog
          user={user}
          sessionError={sessionError}
          onClose={closeAuth}
          onAuthenticated={completeAuth}
        />
      )}
    </UserAuthContext.Provider>
  );
}

function AuthDialog({ user, sessionError, onClose, onAuthenticated }) {
  const [formMode, setFormMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);

  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusable = dialogRef.current.querySelectorAll(
        'button:not(:disabled), input:not(:disabled), [href], [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus?.();
    };
  }, [onClose]);

  const handleEmailSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (formMode === "register" && password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    setIsBusy(true);
    try {
      if (formMode === "register") {
        await createUserWithEmailAndPassword(auth, email.trim(), password);
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
      onAuthenticated();
    } catch (authError) {
      setError(getAuthErrorMessage(authError));
    } finally {
      setIsBusy(false);
    }
  };

  const handleSignOut = async () => {
    setError("");
    setIsBusy(true);
    try {
      await signOut(auth);
      onClose();
    } catch (authError) {
      setError(getAuthErrorMessage(authError));
    } finally {
      setIsBusy(false);
    }
  };

  const changeFormMode = (nextMode) => {
    setFormMode(nextMode);
    setError("");
  };

  return (
    <div className="customer-auth-overlay">
      <section
        className="customer-auth-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="customer-auth-title"
        ref={dialogRef}
        tabIndex="-1"
      >
        <button
          ref={closeButtonRef}
          className="customer-auth-close"
          type="button"
          aria-label="Close login"
          onClick={onClose}
        >
          ×
        </button>
        <p className="customer-auth-eyebrow">PORWAL JEWELLERS</p>
        <h2 id="customer-auth-title">
          {user ? "Your account" : formMode === "register" ? "Create your account" : "Welcome back"}
        </h2>
        {user ? (
          <div className="customer-auth-account">
            <p className="customer-auth-description">
              Logged in as {user.email || user.phoneNumber || "customer"}.
            </p>
            {error && <p className="customer-auth-error" role="alert">{error}</p>}
            <button
              className="customer-auth-submit"
              type="button"
              onClick={handleSignOut}
              disabled={isBusy}
            >
              {isBusy ? "Signing out…" : "Log out"}
            </button>
          </div>
        ) : (
          <>
            <p className="customer-auth-description">
              Login or register to continue exploring our collections.
            </p>
            <form className="customer-auth-form" onSubmit={handleEmailSubmit}>
                <label>
                  Email address
                  <input
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                  />
                </label>
                <label>
                  Password
                  <input
                    type="password"
                    autoComplete={formMode === "register" ? "new-password" : "current-password"}
                    minLength="6"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                  />
                </label>
                {formMode === "register" && (
                  <label>
                    Confirm password
                    <input
                      type="password"
                      autoComplete="new-password"
                      minLength="6"
                      value={confirmPassword}
                      onChange={(event) => setConfirmPassword(event.target.value)}
                      required
                    />
                  </label>
                )}
                {error && <p className="customer-auth-error" role="alert">{error}</p>}
                {sessionError && <p className="customer-auth-error" role="alert">{sessionError}</p>}
                <button className="customer-auth-submit" type="submit" disabled={isBusy}>
                  {isBusy
                    ? "Please wait…"
                    : formMode === "register"
                      ? "Create account"
                      : "Login"}
                </button>
                <button
                  className="customer-auth-text-button"
                  type="button"
                  onClick={() =>
                    changeFormMode(formMode === "login" ? "register" : "login")
                  }
                >
                  {formMode === "login"
                    ? "New user? Register here"
                    : "Already registered? Login here"}
                </button>
            </form>
          </>
        )}
      </section>
    </div>
  );
}

export default UserAuthProvider;
