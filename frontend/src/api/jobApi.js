import axiosClient from './axiosClient';

export const analyzeJob = async (url) => {
  const response = await axiosClient.post('/job/analyze', { url });
  return response.data;
};

export const getJobHistory = async () => {
  const response = await axiosClient.get('/job/history');
  return response.data;
};

export const deleteJobHistory = async (id) => {
  const response = await axiosClient.delete(`/job/history/${id}`);
  return response.data;
};