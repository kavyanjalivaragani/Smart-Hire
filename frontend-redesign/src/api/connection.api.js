import axiosInstance from './axiosInstance';
export const discoverPeople = (params={}) => axiosInstance.get('/connections/discover',{params});
export const getConnections = () => axiosInstance.get('/connections');
export const sendConnectionRequest = (userId) => axiosInstance.post('/connections/request',{userId});
export const respondConnectionRequest = (id,action) => axiosInstance.put(`/connections/${id}/respond`,{action});
