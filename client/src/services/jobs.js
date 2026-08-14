import api from "./apiConfig";

export const getJobs = async () => {
  try {
    const response = await api.get(`/jobs/`);
    return response.data;
  } catch (error) {
    console.error("An error occurred:", error.message);
  }
};

export const deleteJob = async (id) => {
  try {
    const response = await api.delete(`/jobs/${id}/`);
    return response.data;
  } catch (error) {
    console.error("An error occurred:", error.message);
  }
};

export const getJob = async (id) => {
  try {
    const response = await api.get(`/jobs/${id}/`);
    return response.data;
  } catch (error) {
    console.error("An error occurred:", error.message);
  }
};

export const getUserJob = async (id) => {
  try {
    const response = await api.get(`/job/${id}/`);
    return response.data;
  } catch (error) {
    console.error("An error occurred:", error.message);
  }
};

export const putJob = async (id, credentials) => {
  try {
    const response = await api.patch(`/jobs/${id}/`, credentials);
    return response.data;
  } catch (error) {
    console.error("An error occurred:", error.message);
  }
};

export const postJob = async (credentials) => {
  try {
    const response = await api.post(`/jobs/`, credentials);
    return response.data;
  } catch (error) {
    console.error("An error occurred:", error.message);
  }
};

export const getJobDetails = async (id) => {
  try {
    const response = await api.get(`/job/${id}/`);
    return response.data;
  } catch (error) {
    console.error("An error occurred:", error.message);
  }
};

export const postMessage = async (credentials) => {
  try {
    const response = await api.post(`/job-messages/`, credentials);
    return response.data;
  } catch (error) {
    console.error("An error occurred:", error.message);
  }
};

export const getAllMessages = async () => {
  try {
    const response = await api.get(`/job-messages/`);
    return response.data;
  } catch (error) {
    console.error("An error occurred:", error.message);
  }
};

export const getMessages = async (userId) => {
  try {
    const response = await api.get(`/job-messages/${userId}/`);
    return response.data;
  } catch (error) {
    console.error("An error occurred:", error.message);
  }
};

export const getMyMessages = async (userId) => {
  try {
    const response = await api.get(`/my-messages/${userId}/`);
    return response.data;
  } catch (error) {
    console.error("An error occurred:", error.message);
  }
};

export const getMessagesByUsername = async (username) => {
  try {
    const response = await api.get(`messages-username/${username}/`);
    return response.data;
  } catch (error) {
    console.error("An error occurred:", error.message);
  }
};

export const getMessagesByMainUser = async (username) => {
  try {
    const response = await api.get(`messages-mainuser/${username}/`);
    return response.data;
  } catch (error) {
    console.error("An error occurred:", error.message);
  }
};
