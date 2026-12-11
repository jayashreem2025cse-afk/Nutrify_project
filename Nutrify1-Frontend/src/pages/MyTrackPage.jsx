import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Calendar, CheckCircle2, PlusCircle, Utensils } from 'lucide-react';
import { getAllFoods } from '../api/foodApi';
import { addFoodTrack } from '../api/trackApi';
import { extractApiError } from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import { getTodayInputDate, toBackendDateString } from '../utils/date';
import { getFoodImageSrc, roundNutrient } from '../utils/nutrition';
import { LoadingState, StatusBanner } from '../components/StatusBanner';
import './MyTrackPage.css';

export default function MyTrackPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const preselectedFoodId = searchParams.get('foodId') || '';

  const [foods, setFoods] = useState([]);
  const [loadingFoods, setLoadingFoods] = useState(true);

  const [foodId, setFoodId] = useState(preselectedFoodId);
  const [quantity, setQuantity] = useState('1');
  const [date, setDate] = useState(getTodayInputDate());

  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchFoods = async () => {
      setLoadingFoods(true);
      try {
        const list = await getAllFoods();
        if (!active) return;
        setFoods(list);
        if (preselectedFoodId && list.some((f) => f._id === preselectedFoodId)) {
          setFoodId(preselectedFoodId);
        } else if (list.length > 0 && !foodId) {
          setFoodId(list[0]._id);
        }
      } catch (err) {
        if (active) {
          setApiError(extractApiError(err, 'Could not load food options.'));
        }
      } finally {
        if (active) setLoadingFoods(false);
      }
    };
    fetchFoods();
    return () => {
      active = false;
    };
  }, [preselectedFoodId]);

  const selectedFood = useMemo(
    () => foods.find((f) => f._id === foodId) || null,
    [foods, foodId]
  );

  const qtyNumber = Number(quantity) || 0;

  const validate = () => {
    const errors = {};
    if (!foodId) errors.foodId = 'Please select a food item.';
    if (!quantity || Number.isNaN(qtyNumber) || qtyNumber <= 0) {
      errors.quantity = 'Quantity must be greater than 0.';
    }
    if (!date) errors.date = 'Please choose a date.';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    setSuccessMsg('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = {
        userId: user.id,
        foodId,
        quantity: qtyNumber,
        date: toBackendDateString(date),
      };
      const res = await addFoodTrack(payload);
      setSuccessMsg(res?.message || 'Food item added to your track!');
      setQuantity('1');
    } catch (err) {
      setApiError(extractApiError(err, 'Failed to log food item.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container track-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Log Your Meal</h1>
          <p className="page-subtitle">
            Track what you eat today to stay aligned with your daily nutrition goals.
          </p>
        </div>
        <Link to="/history" className="btn btn-secondary">
          <Calendar size={16} />
          <span>View Track</span>
        </Link>
      </div>

      {loadingFoods ? (
        <LoadingState label="Loading food choices..." />
      ) : (
        <div className="track-split-card card-warm">
          <div className="track-form-section">
            {apiError && (
              <StatusBanner
                type="error"
                message={apiError}
                onClose={() => setApiError('')}
              />
            )}
            {successMsg && (
              <StatusBanner
                type="success"
                message={successMsg}
                onClose={() => setSuccessMsg('')}
              />
            )}

            {foods.length === 0 ? (
              <div className="no-foods-notice">
                <Utensils size={24} />
                <p>No foods are currently available in the database.</p>
                <Link to="/foods" className="btn btn-secondary">
                  Explore Foods
                </Link>
              </div>
            ) : (
              <form className="track-form" onSubmit={handleSubmit} noValidate>
                <div className="form-group">
                  <label className="form-label" htmlFor="track-food">
                    Food Item
                  </label>
                  <select
                    id="track-food"
                    className="form-control"
                    value={foodId}
                    onChange={(e) => {
                      setFoodId(e.target.value);
                      setFieldErrors((prev) => ({ ...prev, foodId: '' }));
                    }}
                  >
                    <option value="">-- Select a food --</option>
                    {foods.map((item) => (
                      <option key={item._id} value={item._id}>
                        {item.name} ({item.calories} kcal / {item.servingSize}{' '}
                        {item.servingUnit})
                      </option>
                    ))}
                  </select>
                  {fieldErrors.foodId && (
                    <span className="form-error-text">{fieldErrors.foodId}</span>
                  )}
                </div>

                <div className="track-row-2">
                  <div className="form-group">
                    <label className="form-label" htmlFor="track-qty">
                      Quantity (servings)
                    </label>
                    <input
                      id="track-qty"
                      type="number"
                      step="0.25"
                      min="0.25"
                      className="form-control"
                      value={quantity}
                      onChange={(e) => {
                        setQuantity(e.target.value);
                        setFieldErrors((prev) => ({ ...prev, quantity: '' }));
                      }}
                    />
                    {fieldErrors.quantity && (
                      <span className="form-error-text">{fieldErrors.quantity}</span>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="track-date">
                      Date
                    </label>
                    <input
                      id="track-date"
                      type="date"
                      className="form-control"
                      value={date}
                      onChange={(e) => {
                        setDate(e.target.value);
                        setFieldErrors((prev) => ({ ...prev, date: '' }));
                      }}
                    />
                    {fieldErrors.date && (
                      <span className="form-error-text">{fieldErrors.date}</span>
                    )}
                  </div>
                </div>

                {selectedFood && (
                  <div className="track-preview-box card">
                    <div className="preview-title">
                      <CheckCircle2 size={16} />
                      <span>
                        Estimated Intake ({qtyNumber > 0 ? qtyNumber : 0} serving
                        {qtyNumber === 1 ? '' : 's'})
                      </span>
                    </div>
                    <div className="preview-metrics">
                      <div>
                        <span>Calories</span>
                        <strong>
                          {Math.round((Number(selectedFood.calories) || 0) * Math.max(0, qtyNumber))} kcal
                        </strong>
                      </div>
                      <div>
                        <span>Protein</span>
                        <strong>
                          {roundNutrient((Number(selectedFood.protein) || 0) * Math.max(0, qtyNumber))} g
                        </strong>
                      </div>
                      <div>
                        <span>Carbs</span>
                        <strong>
                          {roundNutrient((Number(selectedFood.carbs) || 0) * Math.max(0, qtyNumber))} g
                        </strong>
                      </div>
                      <div>
                        <span>Fats</span>
                        <strong>
                          {roundNutrient((Number(selectedFood.fats) || 0) * Math.max(0, qtyNumber))} g
                        </strong>
                      </div>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  className="btn btn-primary track-submit-btn"
                  disabled={submitting}
                >
                  <PlusCircle size={17} />
                  <span>{submitting ? 'Adding Food...' : 'Add Food'}</span>
                </button>
              </form>
            )}
          </div>

          <div className="track-visual-section">
            <img
              src={selectedFood ? getFoodImageSrc(selectedFood) : '/images/log-bowl.jpg'}
              onError={(e) => {
                e.currentTarget.src = '/images/cat-fruits.jpg';
              }}
              alt={selectedFood ? selectedFood.name : 'Healthy meal bowl'}
              className="track-visual-img"
            />
            {selectedFood && (
              <div className="track-food-caption card">
                <span className="badge-pill badge-olive">{selectedFood.category}</span>
                <h3>{selectedFood.name}</h3>
                <p>
                  Base serving: {selectedFood.servingSize} {selectedFood.servingUnit} •{' '}
                  {selectedFood.foodType}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
