import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  Flame,
  PlusCircle,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { getMyTrackByDate } from '../api/trackApi';
import { extractApiError } from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import { getTodayInputDate } from '../utils/date';
import {
  calculateTrackNutrition,
  DAILY_TARGETS,
  getFoodImageSrc,
  roundNutrient,
} from '../utils/nutrition';
import { LoadingState, StatusBanner } from '../components/StatusBanner';
import './HomePage.css';

const FOOD_HIGHLIGHTS = [
  {
    category: 'Fruits',
    subtitle: "Nature's Energy",
    image: '/images/cat-fruits.jpg',
  },
  {
    category: 'Indian Dishes',
    subtitle: 'Wholesome Classics',
    image: '/images/cat-indian.jpg',
  },
  {
    category: 'Grains',
    subtitle: 'Fuel Your Body',
    image: '/images/cat-grains.jpg',
  },
  {
    category: 'Nuts',
    subtitle: 'Small Bites, Big Benefits',
    image: '/images/cat-nuts.jpg',
  },
];

export default function HomePage() {
  const { user, updateUserName } = useAuth();
  const [todayTracks, setTodayTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const fetchToday = async () => {
      if (!user?.id) return;
      setLoading(true);
      setError('');
      try {
        const today = getTodayInputDate();
        const data = await getMyTrackByDate(user.id, today);
        if (!active) return;
        setTodayTracks(data);
        const populatedName = data.find((t) => t?.userId?.name)?.userId?.name;
        if (populatedName) {
          updateUserName(populatedName);
        }
      } catch (err) {
        if (active) {
          setError(extractApiError(err, 'Unable to load today’s nutrition summary.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchToday();
    return () => {
      active = false;
    };
  }, [user?.id]);

  const totals = calculateTrackNutrition(todayTracks);
  const calories = Math.round(totals.calories);
  const caloriePct = Math.min(100, Math.round((calories / DAILY_TARGETS.calories) * 100));

  const ringRadius = 56;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (caloriePct / 100) * ringCircumference;

  const macroBars = [
    {
      label: 'Protein',
      value: roundNutrient(totals.protein),
      target: DAILY_TARGETS.protein,
      colorClass: 'fill-peach',
    },
    {
      label: 'Carbs',
      value: roundNutrient(totals.carbs),
      target: DAILY_TARGETS.carbs,
      colorClass: 'fill-gold',
    },
    {
      label: 'Fats',
      value: roundNutrient(totals.fats),
      target: DAILY_TARGETS.fats,
      colorClass: 'fill-sage',
    },
  ];

  return (
    <div className="page-container home-page">
      <section className="hero-banner card-warm">
        <div className="hero-copy">
          <span className="badge-pill badge-gold hero-badge">
            <Sparkles size={13} />
            Eat Smart • Live Healthy
          </span>
          <h1 className="hero-title">
            Welcome back,
            <br />
            {user?.displayName}!
          </h1>
          <p className="hero-subtitle">Small steps. Big changes.</p>
          <Link to="/track" className="btn btn-primary hero-cta">
            <span>Start Tracking</span>
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="hero-media">
          <img
            src="/images/hero-bowl.jpg"
            onError={(e) => {
              e.currentTarget.src = '/images/cat-grains.jpg';
            }}
            alt="Healthy nourish bowl"
            className="hero-bowl-img"
          />
        </div>
      </section>

      {error && (
        <StatusBanner type="error" message={error} onClose={() => setError('')} />
      )}

      {loading ? (
        <LoadingState label="Loading today’s summary..." />
      ) : (
        <section className="summary-grid">
          <div className="card summary-card calories-card">
            <h2 className="card-heading">Today&apos;s Calories</h2>
            <div className="calorie-ring-wrap">
              <svg className="calorie-ring-svg" viewBox="0 0 140 140" aria-hidden="true">
                <circle className="ring-track" cx="70" cy="70" r={ringRadius} />
                <circle
                  className="ring-progress"
                  cx="70"
                  cy="70"
                  r={ringRadius}
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                />
              </svg>
              <div className="calorie-ring-center">
                <strong>{calories}</strong>
                <span>/ {DAILY_TARGETS.calories} kcal</span>
              </div>
            </div>
            <p className="calorie-status">
              <Flame size={15} className="flame-icon" />
              <span>
                {calories === 0
                  ? 'Ready to log your first meal'
                  : calories <= DAILY_TARGETS.calories
                  ? "You're on track!"
                  : 'Daily target reached'}
              </span>
            </p>
          </div>

          <div className="card summary-card macros-card">
            <h2 className="card-heading">Macros Progress</h2>
            <div className="macro-list">
              {macroBars.map((macro) => {
                const pct = Math.min(100, Math.round((macro.value / macro.target) * 100));
                return (
                  <div key={macro.label} className="macro-row">
                    <div className="macro-row-top">
                      <span className="macro-name">{macro.label}</span>
                      <span className="macro-numbers">
                        <strong>{macro.value} g</strong> / {macro.target} g
                      </span>
                    </div>
                    <div className="macro-bar-track">
                      <div
                        className={`macro-bar-fill ${macro.colorClass}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card summary-card meals-card">
            <div className="card-heading-row">
              <h2 className="card-heading">Today&apos;s Meals</h2>
              <Link to="/history" className="text-link">
                View All <ArrowRight size={14} />
              </Link>
            </div>

            {todayTracks.length === 0 ? (
              <div className="meals-empty">
                <p>No foods logged yet for today.</p>
                <Link to="/track" className="btn btn-secondary btn-sm">
                  Log Food Now
                </Link>
              </div>
            ) : (
              <ul className="today-meals-list">
                {todayTracks.slice(0, 4).map((entry) => {
                  const food = entry.foodId && typeof entry.foodId === 'object' ? entry.foodId : null;
                  const itemCals = Math.round((Number(food?.calories) || 0) * (Number(entry.quantity) || 0));
                  return (
                    <li key={entry._id} className="today-meal-item">
                      <img
                        src={getFoodImageSrc(food)}
                        alt={food?.name || 'Logged food'}
                        className="meal-thumb"
                      />
                      <div className="meal-info">
                        <strong>{food?.name || 'Food item'}</strong>
                        <span>
                          {entry.quantity} serving{entry.quantity === 1 ? '' : 's'} • {itemCals} kcal
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
      )}

      <section className="bottom-grid">
        <div className="highlights-block">
          <div className="section-head">
            <h2>Food Highlights</h2>
          </div>
          <div className="highlights-grid">
            {FOOD_HIGHLIGHTS.map((item) => (
              <Link
                key={item.category}
                to={`/foods?category=${encodeURIComponent(item.category)}`}
                className="highlight-card"
              >
                <img src={item.image} alt={item.category} className="highlight-img" />
                <div className="highlight-overlay">
                  <strong>{item.category}</strong>
                  <span>{item.subtitle}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="card quick-access-card">
          <h2 className="card-heading">Quick Access</h2>
          <div className="quick-access-grid">
            <Link to="/foods" className="quick-tile">
              <span className="quick-icon-box">
                <Utensils size={20} />
              </span>
              <span>Foods</span>
            </Link>
            <Link to="/track" className="quick-tile">
              <span className="quick-icon-box">
                <PlusCircle size={20} />
              </span>
              <span>My Track</span>
            </Link>
            <Link to="/history" className="quick-tile">
              <span className="quick-icon-box">
                <CalendarDays size={20} />
              </span>
              <span>View Track</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
