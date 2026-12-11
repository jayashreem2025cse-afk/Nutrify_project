import axiosClient from './axiosClient';

/**
 * POST /api/users/regsiter (exact backend path spelling)
 */
export async function registerUser(payload) {
  const response = await axiosClient.post('/api/users/register', payload);
  return response.data;
}

/**
 * POST /api/users/login
 * Uses an 8s timeout because backend Login does not emit an HTTP response
 * when bcrypt password comparison returns false.
 */
export async function loginUser(credentials) {
  const response = await axiosClient.post('/api/users/login', credentials, {
    timeout: 8000,
  });
  return response.data;
}
