import axiosClient from './axiosClient';

/**
 * POST /api/tracks/addfoodTrack
 */
export async function addFoodTrack(trackPayload) {
  const response = await axiosClient.post('/api/tracks/addfoodTrack', trackPayload);
  return response.data;
}

/**
 * GET /api/tracks/mytrack/:id
 */
export async function getMyTrack(userId) {
  const response = await axiosClient.get(`/api/tracks/mytrack/${encodeURIComponent(userId)}`);
  return Array.isArray(response.data) ? response.data : [];
}

/**
 * GET /api/tracks/mytrack/:id/:date
 * :date is expected as YYYY-MM-DD (backend converts with new Date(req.params.date) -> D/M/YYYY)
 */
export async function getMyTrackByDate(userId, date) {
  const response = await axiosClient.get(
    `/api/tracks/mytrack/${encodeURIComponent(userId)}/${encodeURIComponent(date)}`
  );
  return Array.isArray(response.data) ? response.data : [];
}
