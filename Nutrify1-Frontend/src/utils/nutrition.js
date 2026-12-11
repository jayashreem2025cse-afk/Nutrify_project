export const DAILY_TARGETS = {
  calories: 2000,
  protein: 90,
  carbs: 250,
  fats: 65,
};

export const CATEGORY_FALLBACK_IMAGES = {
  Fruits: '/images/cat-fruits.jpg',
  'Indian Dishes': '/images/cat-indian.jpg',
  Grains: '/images/cat-grains.jpg',
  Nuts: '/images/cat-nuts.jpg',
};

export function getFoodImageSrc(food) {
  if (food?.image && /^https?:\/\/|^\/images\//i.test(food.image.trim())) {
    return food.image.trim();
  }
  return CATEGORY_FALLBACK_IMAGES[food?.category] || '/images/hero-bowl.jpg';
}

export function calculateTrackNutrition(tracks = []) {
  return tracks.reduce(
    (acc, entry) => {
      const food = entry?.foodId && typeof entry.foodId === 'object' ? entry.foodId : null;
      const qty = Number(entry?.quantity) || 0;
      if (!food || qty <= 0) return acc;

      acc.calories += (Number(food.calories) || 0) * qty;
      acc.protein += (Number(food.protein) || 0) * qty;
      acc.carbs += (Number(food.carbs) || 0) * qty;
      acc.fats += (Number(food.fats) || 0) * qty;
      acc.fiber += (Number(food.fiber) || 0) * qty;
      return acc;
    },
    { calories: 0, protein: 0, carbs: 0, fats: 0, fiber: 0 }
  );
}

export function roundNutrient(value) {
  return Math.round((Number(value) || 0) * 10) / 10;
}
