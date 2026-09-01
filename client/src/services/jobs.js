import api from "./apiConfig";

export const getJobs = async () => {
  try {
    const response = await api.get(`/jobs/all-jobs/`);
    return response.data;
  } catch (error) {
    throw error
  }
};

export const deleteJob = async (id) => {
  try {
    const response = await api.delete(`/jobs/${id}/`);
    return response.data;
  } catch (error) {
    throw error
  }
};

export const getJob = async (id) => {
  try {
    const response = await api.get(`/jobs/${id}/`);
    return response.data;
  } catch (error) {
    throw error
  }
};

export const getUserJob = async (userId) => {
  try {
    const response = await api.get(`/jobs/user-jobs/`, {
      params: { user_id: userId }
    });
    return response.data;
  } catch (error) {
    throw error
  }
};

export const putJob = async (id, credentials) => {
  try {
    const response = await api.patch(`/jobs/${id}/`, credentials);
    return response.data;
  } catch (error) {
    throw error
  }
};

export const postJob = async (credentials) => {
  try {
    const response = await api.post(`/jobs/`, credentials);
    return response.data;
  } catch (error) {
    throw error
  }
};

export const postMessage = async (credentials) => {
  try {
    const response = await api.post(`/messages/`, credentials);
    return response.data;
  } catch (error) {
    throw error
  }
};

export const getMyMessages = async (userId) => {
  try {
    const response = await api.get(`/messages/`);
    return response.data;
  } catch (error) {
    throw error
  }
};

export const getMessagesByJobId = async (conversationId) => {
  try {
    const response = await api.get(`/messages/by-conversation/${conversationId}/`);
    return response.data;
  } catch (error) {
    throw error
  }
};
















