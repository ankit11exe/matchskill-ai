import axiosClient from './axiosClient';

export const uploadResume = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await axiosClient.post('/resume/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const getResume = async () => {
  const response = await axiosClient.get('/resume/me');
  return response.data;
};

export const deleteResume = async () => {
  const response = await axiosClient.delete('/resume/me');
  return response.data;
};