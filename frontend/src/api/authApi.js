import axiosClient from './axiosClient';

export const loginUser = async (email, password) => {
  // FastAPI OAuth2 expects form data not JSON for login
  const formData = new URLSearchParams();
  formData.append('username', email);
  formData.append('password', password);

  const response = await axiosClient.post('/auth/login', formData, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });

  return response.data;
};

export const registerUser = async (email, password) => {
  const response = await axiosClient.post('/auth/register', { email, password });
  return response.data;
};