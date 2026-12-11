import { PlusCircle, X } from 'lucide-react';
import { getFoodImageSrc } from '../utils/nutrition';
import './FoodDetailModal.css';

export default function FoodDetailModal({ food, onClose, onQuickTrack }) {
  if (!food) return null;

  const nutrientRows = [
    { label: 'Calories', value: `${food.calories} kcal` },
    { label: 'Protein', value: `${food.protein} g` },
    { label: 'Carbs', value: `${food.carbs} g` },
    { label: 'Fats', value: `${food.fats} g` },
    { label: 'Fiber', value: `${food.fiber} g` },
    { label: 'Sugar', value: `${food.sugar} g` },
    { label: 'Saturated Fat', value: `${food.saturatedFat} g` },
    { label: 'Cholesterol', value: `${food.cholesterol} mg` },
    { label: 'Sodium', value: `${food.sodium} mg` },
    { label: 'Potassium', value: `${food.potassium} mg` },
    { label: 'Vitamin C', value: `${food.vitaminC} mg` },
    { label: 'Calcium', value: `${food.calcium} mg` },
    { label: 'Iron', value: `${food.iron} mg` },
  ];

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-panel card" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>

        <div className="modal-hero">
          <img src={getFoodImageSrc(food)} alt={food.name} className="modal-food-img" />
          <div className="modal-food-summary">
            <div className="modal-badges">
              <span className="badge-pill badge-olive">{food.category}</span>
              <span
                className={`badge-pill ${
                  food.foodType === 'Vegetarian' ? 'badge-veg' : 'badge-nonveg'
                }`}
              >
                {food.foodType}
              </span>
            </div>
            <h2>{food.name}</h2>
            <p className="modal-serving">
              Serving size: <strong>{food.servingSize} {food.servingUnit}</strong>
            </p>
            {onQuickTrack && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onQuickTrack(food)}
              >
                <PlusCircle size={16} />
                <span>Log This Food</span>
              </button>
            )}
          </div>
        </div>

        <div className="modal-nutrients-section">
          <h3>Full Nutrition Breakdown</h3>
          <div className="nutrients-grid">
            {nutrientRows.map((item) => (
              <div key={item.label} className="nutrient-cell">
                <span>{item.label}</span>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
