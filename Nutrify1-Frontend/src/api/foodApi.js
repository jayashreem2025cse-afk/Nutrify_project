import axiosClient from './axiosClient';

/**
 * GET /api/foods/foods
 */
export async function getAllFoods() {
  const response = await axiosClient.get('/api/foods/foods');
  return Array.isArray(response.data) ? response.data : [];
}

/**
 * GET /api/foods/foods/:name
 */
export async function searchFoods(name) {
  const trimmed = (name || '').trim();
  if (!trimmed) return getAllFoods();
  const response = await axiosClient.get(`/api/foods/foods/${encodeURIComponent(trimmed)}`);
  return Array.isArray(response.data) ? response.data : [];
}

/**
 * POST /api/foods/addNewfood (Admin only)
 */
export async function addNewFood(foodPayload) {
  const response = await axiosClient.post('/api/foods/addNewfood', foodPayload);
  return response.data;
}
