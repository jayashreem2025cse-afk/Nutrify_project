import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Leaf, Lock, Mail } from 'lucide-react';
import { loginUser } from '../api/userApi';
import { extractApiError } from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import { StatusBanner } from '../components/StatusBanner';
import './AuthPages.css';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginWithToken } = useAuth();

  const registeredNotice = location.state?.registered
    ? 'Account created successfully! Please sign in to continue.'
    : '';

  const [form, setForm] = useState({
    email: '',
    password: '',
  });
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const errors = {};
    if (!form.email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!form.password) {
      errors.password = 'Password is required.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const data = await loginUser({
        email: form.email.trim(),
        password: form.password,
      });

      if (!data?.Token) {
        setApiError(data?.message || 'Invalid login credentials.');
        return;
      }

      loginWithToken(data.Token, rememberMe);
      const destination = location.state?.from?.pathname || '/';
      navigate(destination, { replace: true });
    } catch (error) {
      setApiError(extractApiError(error, 'Invalid email or password.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-visual">
          <img
            src="/images/auth-parfait.jpg"
            onError={(e) => {
              e.currentTarget.src = '/images/cat-fruits.jpg';
            }}
            alt="Healthy yogurt and berry oat parfait"
            className="auth-visual-img"
          />
          <div className="auth-visual-overlay">
            <p className="auth-script-quote">
              Good Food
              <br />
              Good Mood
            </p>
          </div>
        </div>

        <div className="auth-form-panel">
          <div className="auth-brand">
            <span className="auth-brand-badge">
              <Leaf size={18} />
            </span>
            <span>Nutrify</span>
          </div>

          <div className="auth-heading">
            <h1>Welcome Back!</h1>
            <p>Continue your wellness journey</p>
          </div>

          {registeredNotice && <StatusBanner type="success" message={registeredNotice} />}
          {apiError && (
            <StatusBanner
              type="error"
              message={apiError}
              onClose={() => setApiError('')}
            />
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">
                Email Address
              </label>
              <div className="input-icon-wrap">
                <Mail size={17} className="input-leading-icon" />
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  className="form-control with-leading-icon"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="email"
                />
              </div>
              {fieldErrors.email && (
                <span className="form-error-text">{fieldErrors.email}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-password">
                Password
              </label>
              <div className="input-icon-wrap">
                <Lock size={17} className="input-leading-icon" />
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-control with-leading-icon with-trailing-icon"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="input-trailing-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {fieldErrors.password && (
                <span className="form-error-text">{fieldErrors.password}</span>
              )}
            </div>

            <div className="auth-options-row">
              <label className="remember-check">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Remember me</span>
              </label>
            </div>

            <button
              type="submit"
              className="btn btn-primary auth-submit-btn"
              disabled={submitting}
            >
              {submitting ? 'Signing in...' : 'Login'}
            </button>
          </form>

          <p className="auth-switch-text">
            Don&apos;t have an account? <Link to="/register">Register</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
