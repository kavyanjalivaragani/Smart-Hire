import axiosInstance from '../../api/axiosInstance';

const base = '/x/interview';
export const startPractice = (payload) => axiosInstance.post(`${base}/start`, payload);
export const getInterview = (id) => axiosInstance.get(`${base}/${id}`);
export const answerQuestion = (id, payload) => axiosInstance.post(`${base}/${id}/answer`, payload);
export const myInterviews = () => axiosInstance.get(`${base}/mine`);
export const assignInterview = (applicationId, payload = {}) =>
  axiosInstance.post(`${base}/assign`, { applicationId, ...payload });
export const interviewsForApplication = (applicationId) =>
  axiosInstance.get(`${base}/application/${applicationId}`);
