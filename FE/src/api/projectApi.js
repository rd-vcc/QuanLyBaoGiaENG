import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
  timeout: 10000,
});

export const fetchProjects = async () => {
  const res = await API.get('/projects');
  return res.data;
};

export const createProject = async (data) => {
  const res = await API.post('/projects', data);
  return res.data;
};

export const updateProject = async (id, data) => {
  const res = await API.put(`/projects/${id}`, data);
  return res.data;
};

export const deleteProject = async (id) => {
  const res = await API.delete(`/projects/${id}`);
  return res.data;
};
