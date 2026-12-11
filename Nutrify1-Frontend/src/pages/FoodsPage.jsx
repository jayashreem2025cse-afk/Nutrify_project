import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, Search, UtensilsCrossed } from 'lucide-react';
import { getAllFoods, searchFoods } from '../api/foodApi';
import { extractApiError } from '../api/axiosClient';
import { getFoodImageSrc } from '../utils/nutrition';
import { EmptyState, LoadingState, StatusBanner } from '../components/StatusBanner';
import FoodDetailModal from '../components/FoodDetailModal';
import './FoodsPage.css';

const CATEGORIES = ['All', 'Fruits', 'Indian Dishes', 'Grains', 'Nuts'];
const FOOD_TYPES = ['All Types', 'Vegetarian', 'Non-Vegetarian'];

export default function FoodsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = searchParams.get('category');
  const [selectedCategory, setSelectedCategory] = useState(
    CATEGORIES.includes(initialCategory) ? initialCategory : 'All'
  );
  const [selectedType, setSelectedType] = useState('All Types');
  const [searchTerm, setSearchTerm] = useState('');
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeFood, setActiveFood] = useState(null);

  const loadFoods = async (query = '') => {
    setLoading(true);
    setError('');
    try {
      const data = query.trim() ? await searchFoods(query) : await getAllFoods();
      setFoods(data);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load food items.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFoods();
  }, []);

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    if (category === 'All') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', category);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadFoods(searchTerm);
  };

  const handleClearSearch = () => {
    setSearchTerm('');
    loadFoods('');
  };

  const filteredFoods = useMemo(() => {
    return foods.filter((food) => {
      const catMatch =
        selectedCategory === 'All' || food.category === selectedCategory;
      const typeMatch =
        selectedType === 'All Types' || food.foodType === selectedType;
      return catMatch && typeMatch;
    });
  }, [foods, selectedCategory, selectedType]);

  const handleQuickTrack = (food) => {
    setActiveFood(null);
    navigate(`/track?foodId=${encodeURIComponent(food._id)}`);
  };

  return (
    <div className="page-container foods-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Explore Foods</h1>
          <p className="page-subtitle">
            Discover healthy and delicious options with full macro &amp; micronutrient details.
          </p>
        </div>
      </div>

      <section className="foods-toolbar card">
        <form className="foods-search-form" onSubmit={handleSearchSubmit}>
          <div className="search-input-wrap">
            <Search size={17} className="search-icon" />
            <input
              type="text"
              className="form-control search-input"
              placeholder="Search for foods (e.g. Apple, Oats, Paneer)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            Search
          </button>
          {searchTerm && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleClearSearch}
            >
              Reset
            </button>
          )}
        </form>

        <div className="filter-rows">
          <div className="filter-pills" role="group" aria-label="Category filters">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                className={`filter-pill ${
                  selectedCategory === category ? 'active' : ''
                }`}
                onClick={() => handleCategoryChange(category)}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="filter-pills" role="group" aria-label="Food type filters">
            {FOOD_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                className={`filter-pill ${selectedType === type ? 'active' : ''}`}
                onClick={() => setSelectedType(type)}
              >
                {type}
              </button>
            ))}
          </div>
        </div>
      </section>

      {error && (
        <StatusBanner type="error" message={error} onClose={() => setError('')} />
      )}

      {loading ? (
        <LoadingState label="Fetching nutrition catalog..." />
      ) : filteredFoods.length === 0 ? (
        <EmptyState
          icon={UtensilsCrossed}
          title="No foods matched your filter"
          description="Try clearing your search term or selecting a different category."
          action={
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setSelectedCategory('All');
                setSelectedType('All Types');
                handleClearSearch();
              }}
            >
              Show All Foods
            </button>
          }
        />
      ) : (
        <section className="foods-grid">
          {filteredFoods.map((food) => (
            <article key={food._id} className="food-card card">
              <div
                className="food-card-media"
                onClick={() => setActiveFood(food)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setActiveFood(food)}
              >
                <img
                  src={getFoodImageSrc(food)}
                  onError={(e) => {
                    e.currentTarget.src = '/images/cat-grains.jpg';
                  }}
                  alt={food.name}
                  className="food-card-img"
                />
                <span
                  className={`badge-pill food-type-tag ${
                    food.foodType === 'Vegetarian' ? 'badge-veg' : 'badge-nonveg'
                  }`}
                >
                  {food.foodType}
                </span>
              </div>

              <div className="food-card-body">
                <div className="food-card-top">
                  <div>
                    <span className="food-category-label">{food.category}</span>
                    <h3
                      className="food-card-title"
                      onClick={() => setActiveFood(food)}
                    >
                      {food.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    className="food-quick-add"
                    onClick={() => handleQuickTrack(food)}
                    title={`Track ${food.name}`}
                    aria-label={`Track ${food.name}`}
                  >
                    <Plus size={18} />
                  </button>
                </div>

                <div className="food-card-meta">
                  <strong className="food-calories">{food.calories} kcal</strong>
                  <span>
                    per {food.servingSize} {food.servingUnit}
                  </span>
                </div>

                <div className="food-macro-chips">
                  <span>P: {food.protein}g</span>
                  <span>C: {food.carbs}g</span>
                  <span>F: {food.fats}g</span>
                </div>

                <button
                  type="button"
                  className="btn btn-secondary food-details-btn"
                  onClick={() => setActiveFood(food)}
                >
                  View Nutrients
                </button>
              </div>
            </article>
          ))}
        </section>
      )}

      <FoodDetailModal
        food={activeFood}
        onClose={() => setActiveFood(null)}
        onQuickTrack={handleQuickTrack}
      />
    </div>
  );
}
