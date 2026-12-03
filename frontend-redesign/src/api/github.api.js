import axiosInstance from './axiosInstance';
export const analyzeGithubProfile = (username) => axiosInstance.post('/github/analyze', { username });
