import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Droplets, Dumbbell, Flame, PlusCircle, Wheat } from 'lucide-react';
import { getAllFoods } from '../api/foodApi';
import { getMyTrack, getMyTrackByDate } from '../api/trackApi';
import { extractApiError } from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import { formatReadableDate, getTodayInputDate } from '../utils/date';
import {
  calculateTrackNutrition,
  getFoodImageSrc,
  roundNutrient,
} from '../utils/nutrition';
import { EmptyState, LoadingState, StatusBanner } from '../components/StatusBanner';
import './ViewTrackPage.css';

export default function ViewTrackPage() {
  const { user } = useAuth();
  const [viewMode, setViewMode] = useState('date'); // 'date' | 'all'
  const [selectedDate, setSelectedDate] = useState(getTodayInputDate());
  const [tracks, setTracks] = useState([]);
  const [foodMap, setFoodMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadFoodLookup = async () => {
      try {
        const list = await getAllFoods();
        if (!active) return;
        const map = {};
        list.forEach((f) => {
          map[f._id] = f;
        });
        setFoodMap(map);
      } catch {
        // Non-blocking: populated date query still includes foodId objects
      }
    };
    loadFoodLookup();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const loadTracks = async () => {
      if (!user?.id) return;
      setLoading(true);
      setError('');
      try {
        const data =
          viewMode === 'date'
            ? await getMyTrackByDate(user.id, selectedDate)
            : await getMyTrack(user.id);
        if (!active) return;
        setTracks(data);
      } catch (err) {
        if (active) {
          setError(extractApiError(err, 'Unable to load your food history.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadTracks();
    return () => {
      active = false;
    };
  }, [user?.id, viewMode, selectedDate]);

  // Normalize foodId whether populated (date endpoint) or raw ID (all-history endpoint)
  const normalizedTracks = useMemo(() => {
    return tracks.map((entry) => {
      const foodObj =
        entry?.foodId && typeof entry.foodId === 'object'
          ? entry.foodId
          : foodMap[entry?.foodId] || null;
      return {
        ...entry,
        foodObj,
      };
    });
  }, [tracks, foodMap]);

  const totals = useMemo(
    () =>
      calculateTrackNutrition(
        normalizedTracks.map((t) => ({ ...t, foodId: t.foodObj }))
      ),
    [normalizedTracks]
  );

  const kpiCards = [
    {
      label: 'Calories',
      value: `${Math.round(totals.calories)}`,
      unit: 'kcal',
      icon: Flame,
      tone: 'tone-peach',
    },
    {
      label: 'Protein',
      value: `${roundNutrient(totals.protein)} g`,
      unit: 'Protein',
      icon: Dumbbell,
      tone: 'tone-olive',
    },
    {
      label: 'Carbs',
      value: `${roundNutrient(totals.carbs)} g`,
      unit: 'Carbs',
      icon: Wheat,
      tone: 'tone-gold',
    },
    {
      label: 'Fats',
      value: `${roundNutrient(totals.fats)} g`,
      unit: 'Fats',
      icon: Droplets,
      tone: 'tone-blue',
    },
  ];

  return (
    <div className="page-container journey-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Your Food Journey</h1>
          <p className="page-subtitle">Track your progress over time</p>
        </div>

        <div className="journey-controls">
          <div className="mode-toggle" role="group" aria-label="View mode">
            <button
              type="button"
              className={`mode-btn ${viewMode === 'date' ? 'active' : ''}`}
              onClick={() => setViewMode('date')}
            >
              By Date
            </button>
            <button
              type="button"
              className={`mode-btn ${viewMode === 'all' ? 'active' : ''}`}
              onClick={() => setViewMode('all')}
            >
              All Logs
            </button>
          </div>

          {viewMode === 'date' && (
            <input
              type="date"
              className="form-control journey-date-input"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              aria-label="Filter logs by date"
            />
          )}
        </div>
      </div>

      {error && (
        <StatusBanner type="error" message={error} onClose={() => setError('')} />
      )}

      <section className="kpi-grid">
        {kpiCards.map(({ label, value, icon: Icon, tone }) => (
          <div key={label} className="kpi-card card">
            <span className={`kpi-icon ${tone}`}>
              <Icon size={20} />
            </span>
            <div>
              <strong className="kpi-value">{value}</strong>
              <span className="kpi-label">{label}</span>
            </div>
          </div>
        ))}
      </section>

      <section className="history-section">
        <div className="history-section-head">
          <h2>
            Food History{' '}
            <span>
              {viewMode === 'date'
                ? `(${formatReadableDate(selectedDate)})`
                : `(${normalizedTracks.length} total entries)`}
            </span>
          </h2>
          <Link to="/track" className="btn btn-primary btn-sm">
            <PlusCircle size={15} />
            <span>Log Food</span>
          </Link>
        </div>

        {loading ? (
          <LoadingState label="Loading food history..." />
        ) : normalizedTracks.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title={
              viewMode === 'date'
                ? `No meals logged for ${formatReadableDate(selectedDate)}`
                : 'No tracked meals yet'
            }
            description="Head to My Track to log your first meal and view your nutrition summary here."
            action={
              <Link to="/track" className="btn btn-primary">
                Log Your First Meal
              </Link>
            }
          />
        ) : (
          <div className="history-list">
            {normalizedTracks.map((entry) => {
              const food = entry.foodObj;
              const qty = Number(entry.quantity) || 0;
              const cals = Math.round((Number(food?.calories) || 0) * qty);
              const pro = roundNutrient((Number(food?.protein) || 0) * qty);
              const carbs = roundNutrient((Number(food?.carbs) || 0) * qty);
              const fats = roundNutrient((Number(food?.fats) || 0) * qty);

              return (
                <article key={entry._id} className="history-row card">
                  <div className="history-row-left">
                    <span className="history-date-badge">{entry.date}</span>
                    <img
                      src={getFoodImageSrc(food)}
                      onError={(e) => {
                        e.currentTarget.src = '/images/cat-grains.jpg';
                      }}
                      alt={food?.name || 'Tracked food'}
                      className="history-thumb"
                    />
                    <div className="history-food-info">
                      <strong>{food?.name || 'Food Item'}</strong>
                      <span>
                        Quantity: {qty} serving{qty === 1 ? '' : 's'}
                        {food ? ` • ${food.servingSize} ${food.servingUnit} each` : ''}
                      </span>
                    </div>
                  </div>

                  <div className="history-row-macros">
                    <span className="macro-pill cal-pill">{cals} kcal</span>
                    <span className="macro-pill">P: {pro}g</span>
                    <span className="macro-pill">C: {carbs}g</span>
                    <span className="macro-pill">F: {fats}g</span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
