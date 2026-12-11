import { useEffect, useState } from 'react';
import { Eye, PlusCircle, ShieldCheck, Utensils } from 'lucide-react';
import { addNewFood, getAllFoods } from '../api/foodApi';
import { extractApiError } from '../api/axiosClient';
import { getFoodImageSrc } from '../utils/nutrition';
import FoodDetailModal from '../components/FoodDetailModal';
import { EmptyState, LoadingState, StatusBanner } from '../components/StatusBanner';
import './AdminPage.css';

const INITIAL_FOOD_FORM = {
  name: '',
  category: 'Fruits',
  foodType: 'Vegetarian',
  image: '',
  servingSize: '100',
  servingUnit: 'g',
  calories: '',
  protein: '',
  carbs: '',
  fats: '',
  fiber: '',
  sugar: '',
  saturatedFat: '',
  cholesterol: '',
  sodium: '',
  potassium: '',
  vitaminC: '',
  calcium: '',
  iron: '',
};

const NUMERIC_FIELDS = [
  { name: 'servingSize', label: 'Serving Size', placeholder: '100' },
  { name: 'calories', label: 'Calories (kcal)', placeholder: '95' },
  { name: 'protein', label: 'Protein (g)', placeholder: '0.5' },
  { name: 'carbs', label: 'Carbs (g)', placeholder: '25' },
  { name: 'fats', label: 'Fats (g)', placeholder: '0.3' },
  { name: 'fiber', label: 'Fiber (g)', placeholder: '4.4' },
  { name: 'sugar', label: 'Sugar (g)', placeholder: '19' },
  { name: 'saturatedFat', label: 'Saturated Fat (g)', placeholder: '0.1' },
  { name: 'cholesterol', label: 'Cholesterol (mg)', placeholder: '0' },
  { name: 'sodium', label: 'Sodium (mg)', placeholder: '2' },
  { name: 'potassium', label: 'Potassium (mg)', placeholder: '195' },
  { name: 'vitaminC', label: 'Vitamin C (mg)', placeholder: '8.4' },
  { name: 'calcium', label: 'Calcium (mg)', placeholder: '11' },
  { name: 'iron', label: 'Iron (mg)', placeholder: '0.2' },
];

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState('add'); // 'add' | 'catalog'
  const [form, setForm] = useState(INITIAL_FOOD_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [foods, setFoods] = useState([]);
  const [loadingFoods, setLoadingFoods] = useState(true);
  const [catalogError, setCatalogError] = useState('');
  const [selectedFood, setSelectedFood] = useState(null);

  const loadCatalog = async () => {
    setLoadingFoods(true);
    setCatalogError('');
    try {
      const data = await getAllFoods();
      setFoods(data);
    } catch (err) {
      setCatalogError(extractApiError(err, 'Failed to load food catalog.'));
    } finally {
      setLoadingFoods(false);
    }
  };

  useEffect(() => {
    loadCatalog();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const errors = {};
    if (!form.name.trim() || form.name.trim().length < 3) {
      errors.name = 'Food name must be at least 3 characters.';
    }
    if (!form.image.trim()) {
      errors.image = 'Image URL or path is required.';
    }
    if (!form.servingUnit.trim()) {
      errors.servingUnit = 'Serving unit is required.';
    }
    NUMERIC_FIELDS.forEach(({ name, label }) => {
      const val = form[name];
      if (val === '' || Number.isNaN(Number(val)) || Number(val) < 0) {
        errors[name] = `${label} must be 0 or greater.`;
      }
    });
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
        name: form.name.trim(),
        category: form.category,
        foodType: form.foodType,
        image: form.image.trim(),
        servingSize: Number(form.servingSize),
        servingUnit: form.servingUnit.trim(),
        calories: Number(form.calories),
        protein: Number(form.protein),
        carbs: Number(form.carbs),
        fats: Number(form.fats),
        fiber: Number(form.fiber),
        sugar: Number(form.sugar),
        saturatedFat: Number(form.saturatedFat),
        cholesterol: Number(form.cholesterol),
        sodium: Number(form.sodium),
        potassium: Number(form.potassium),
        vitaminC: Number(form.vitaminC),
        calcium: Number(form.calcium),
        iron: Number(form.iron),
      };

      const res = await addNewFood(payload);
      setSuccessMsg(res?.message || 'New dish added successfully!');
      setForm(INITIAL_FOOD_FORM);
      loadCatalog();
    } catch (err) {
      setApiError(extractApiError(err, 'Failed to add new food item.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container admin-page">
      <div className="page-header">
        <div>
          <span className="badge-pill badge-olive admin-badge">
            <ShieldCheck size={14} />
            Admin Workspace
          </span>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">
            Add new foods to the Nutrify database and preview the live food catalog.
          </p>
        </div>

        <div className="admin-tabs">
          <button
            type="button"
            className={`btn ${activeTab === 'add' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('add')}
          >
            <PlusCircle size={16} />
            <span>Add New Food</span>
          </button>
          <button
            type="button"
            className={`btn ${activeTab === 'catalog' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('catalog')}
          >
            <Utensils size={16} />
            <span>Food Catalog ({foods.length})</span>
          </button>
        </div>
      </div>

      {activeTab === 'add' ? (
        <section className="card admin-form-card">
          <h2>Add New Food Item</h2>
          <p className="admin-form-hint">
            All nutrition fields below match the backend food schema and are required.
          </p>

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

          <form className="admin-food-form" onSubmit={handleSubmit} noValidate>
            <div className="admin-section-label">Basic Details</div>
            <div className="admin-grid-3">
              <div className="form-group">
                <label className="form-label" htmlFor="food-name">
                  Food Name
                </label>
                <input
                  id="food-name"
                  name="name"
                  type="text"
                  className="form-control"
                  placeholder="e.g. Masala Oats Bowl"
                  value={form.name}
                  onChange={handleChange}
                />
                {fieldErrors.name && (
                  <span className="form-error-text">{fieldErrors.name}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="food-category">
                  Category
                </label>
                <select
                  id="food-category"
                  name="category"
                  className="form-control"
                  value={form.category}
                  onChange={handleChange}
                >
                  <option value="Fruits">Fruits</option>
                  <option value="Indian Dishes">Indian Dishes</option>
                  <option value="Grains">Grains</option>
                  <option value="Nuts">Nuts</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="food-type">
                  Food Type
                </label>
                <select
                  id="food-type"
                  name="foodType"
                  className="form-control"
                  value={form.foodType}
                  onChange={handleChange}
                >
                  <option value="Vegetarian">Vegetarian</option>
                  <option value="Non-Vegetarian">Non-Vegetarian</option>
                </select>
              </div>
            </div>

            <div className="admin-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="food-image">
                  Image URL or Local Path
                </label>
                <input
                  id="food-image"
                  name="image"
                  type="text"
                  className="form-control"
                  placeholder="https://... or /images/cat-grains.jpg"
                  value={form.image}
                  onChange={handleChange}
                />
                {fieldErrors.image && (
                  <span className="form-error-text">{fieldErrors.image}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="food-unit">
                  Serving Unit
                </label>
                <input
                  id="food-unit"
                  name="servingUnit"
                  type="text"
                  className="form-control"
                  placeholder="g, ml, bowl, cup"
                  value={form.servingUnit}
                  onChange={handleChange}
                />
                {fieldErrors.servingUnit && (
                  <span className="form-error-text">{fieldErrors.servingUnit}</span>
                )}
              </div>
            </div>

            <div className="admin-section-label">Nutritional Values</div>
            <div className="admin-grid-4">
              {NUMERIC_FIELDS.map((field) => (
                <div key={field.name} className="form-group">
                  <label className="form-label" htmlFor={`food-${field.name}`}>
                    {field.label}
                  </label>
                  <input
                    id={`food-${field.name}`}
                    name={field.name}
                    type="number"
                    step="any"
                    min="0"
                    className="form-control"
                    placeholder={field.placeholder}
                    value={form[field.name]}
                    onChange={handleChange}
                  />
                  {fieldErrors[field.name] && (
                    <span className="form-error-text">{fieldErrors[field.name]}</span>
                  )}
                </div>
              ))}
            </div>

            <div className="admin-form-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                <PlusCircle size={16} />
                <span>{submitting ? 'Saving Food...' : 'Add New Food'}</span>
              </button>
            </div>
          </form>
        </section>
      ) : (
        <section className="card admin-catalog-card">
          <div className="catalog-head">
            <h2>Food Catalog Preview</h2>
            <span className="catalog-count">{foods.length} items</span>
          </div>

          {catalogError && (
            <StatusBanner
              type="error"
              message={catalogError}
              onClose={() => setCatalogError('')}
            />
          )}

          {loadingFoods ? (
            <LoadingState label="Loading food catalog..." />
          ) : foods.length === 0 ? (
            <EmptyState
              icon={Utensils}
              title="Catalog is empty"
              description="Use the Add New Food tab to publish your first nutrition item."
            />
          ) : (
            <div className="catalog-table-wrap">
              <table className="catalog-table">
                <thead>
                  <tr>
                    <th>Food</th>
                    <th>Category</th>
                    <th>Type</th>
                    <th>Serving</th>
                    <th>Calories</th>
                    <th>P / C / F</th>
                    <th>Preview</th>
                  </tr>
                </thead>
                <tbody>
                  {foods.map((item) => (
                    <tr key={item._id}>
                      <td>
                        <div className="table-food-cell">
                          <img
                            src={getFoodImageSrc(item)}
                            onError={(e) => {
                              e.currentTarget.src = '/images/cat-grains.jpg';
                            }}
                            alt={item.name}
                            className="table-food-thumb"
                          />
                          <strong>{item.name}</strong>
                        </div>
                      </td>
                      <td>{item.category}</td>
                      <td>
                        <span
                          className={`badge-pill ${
                            item.foodType === 'Vegetarian'
                              ? 'badge-veg'
                              : 'badge-nonveg'
                          }`}
                        >
                          {item.foodType}
                        </span>
                      </td>
                      <td>
                        {item.servingSize} {item.servingUnit}
                      </td>
                      <td>
                        <strong>{item.calories} kcal</strong>
                      </td>
                      <td>
                        {item.protein}g / {item.carbs}g / {item.fats}g
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setSelectedFood(item)}
                        >
                          <Eye size={14} />
                          <span>Details</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      <FoodDetailModal
        food={selectedFood}
        onClose={() => setSelectedFood(null)}
      />
    </div>
  );
}
