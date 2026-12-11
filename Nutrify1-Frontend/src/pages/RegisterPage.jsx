import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Leaf, Lock, Mail, Ruler, Scale, User, Calendar } from 'lucide-react';
import { registerUser } from '../api/userApi';
import { extractApiError } from '../api/axiosClient';
import { StatusBanner } from '../components/StatusBanner';
import './AuthPages.css';

export default function RegisterPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    Age: '',
    email: '',
    password: '',
    height: '',
    weight: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const errors = {};
    if (!form.name.trim() || form.name.trim().length < 3) {
      errors.name = 'Name must be at least 3 characters.';
    }
    const ageNum = Number(form.Age);
    if (!form.Age || Number.isNaN(ageNum) || ageNum < 16) {
      errors.Age = 'Age must be at least 16.';
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!form.password || form.password.length < 8) {
      errors.password = 'Password must be at least 8 characters.';
    }
    const heightNum = Number(form.height);
    if (!form.height || Number.isNaN(heightNum) || heightNum <= 0) {
      errors.height = 'Enter your height in cm.';
    }
    const weightNum = Number(form.weight);
    if (!form.weight || Number.isNaN(weightNum) || weightNum <= 0) {
      errors.weight = 'Enter your weight in kg.';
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
      await registerUser({
        name: form.name.trim(),
        Age: Number(form.Age),
        email: form.email.trim(),
        password: form.password,
        height: Number(form.height),
        weight: Number(form.weight),
        role: 'user',
      });
      navigate('/login', { state: { registered: true } });
    } catch (error) {
      setApiError(
        extractApiError(error, 'Registration failed. Check your details or try again.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card auth-card-register">
        <div className="auth-visual">
          <img
            src="/images/auth-parfait.jpg"
            onError={(e) => {
              e.currentTarget.src = '/images/cat-grains.jpg';
            }}
            alt="Wholesome nutrition bowl"
            className="auth-visual-img"
          />
          <div className="auth-visual-overlay">
            <p className="auth-script-quote">
              Eat Smart
              <br />
              Live Healthy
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
            <h1>Create Your Account</h1>
            <p>Start tracking your daily nutrition effortlessly</p>
          </div>

          {apiError && (
            <StatusBanner
              type="error"
              message={apiError}
              onClose={() => setApiError('')}
            />
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="auth-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="reg-name">
                  Full Name
                </label>
                <div className="input-icon-wrap">
                  <User size={16} className="input-leading-icon" />
                  <input
                    id="reg-name"
                    name="name"
                    type="text"
                    className="form-control with-leading-icon"
                    placeholder="Jayashree"
                    value={form.name}
                    onChange={handleChange}
                  />
                </div>
                {fieldErrors.name && (
                  <span className="form-error-text">{fieldErrors.name}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-age">
                  Age (min 16)
                </label>
                <div className="input-icon-wrap">
                  <Calendar size={16} className="input-leading-icon" />
                  <input
                    id="reg-age"
                    name="Age"
                    type="number"
                    min="16"
                    className="form-control with-leading-icon"
                    placeholder="22"
                    value={form.Age}
                    onChange={handleChange}
                  />
                </div>
                {fieldErrors.Age && (
                  <span className="form-error-text">{fieldErrors.Age}</span>
                )}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-email">
                Email Address
              </label>
              <div className="input-icon-wrap">
                <Mail size={16} className="input-leading-icon" />
                <input
                  id="reg-email"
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
              <label className="form-label" htmlFor="reg-password">
                Password (min 8 characters)
              </label>
              <div className="input-icon-wrap">
                <Lock size={16} className="input-leading-icon" />
                <input
                  id="reg-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-control with-leading-icon with-trailing-icon"
                  placeholder="Create a strong password"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="input-trailing-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {fieldErrors.password && (
                <span className="form-error-text">{fieldErrors.password}</span>
              )}
            </div>

            <div className="auth-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="reg-height">
                  Height (cm)
                </label>
                <div className="input-icon-wrap">
                  <Ruler size={16} className="input-leading-icon" />
                  <input
                    id="reg-height"
                    name="height"
                    type="number"
                    min="1"
                    className="form-control with-leading-icon"
                    placeholder="165"
                    value={form.height}
                    onChange={handleChange}
                  />
                </div>
                {fieldErrors.height && (
                  <span className="form-error-text">{fieldErrors.height}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-weight">
                  Weight (kg)
                </label>
                <div className="input-icon-wrap">
                  <Scale size={16} className="input-leading-icon" />
                  <input
                    id="reg-weight"
                    name="weight"
                    type="number"
                    min="1"
                    className="form-control with-leading-icon"
                    placeholder="58"
                    value={form.weight}
                    onChange={handleChange}
                  />
                </div>
                {fieldErrors.weight && (
                  <span className="form-error-text">{fieldErrors.weight}</span>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary auth-submit-btn"
              disabled={submitting}
            >
              {submitting ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p className="auth-switch-text">
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
