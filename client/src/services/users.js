import api from "./apiConfig";

export const signUp = async (credentials) => {
  try {
    const resp = await api.post("/users/signup/", credentials);
    localStorage.setItem("token", resp.data.access_token);
    localStorage.setItem("refresh_token", resp.data.refresh);
    const user = resp.data;
    return user;
  } catch (error) {
    throw error
  }
};

export const logIn = async (credentials) => {
  try {
    const resp = await api.post("api/token/", credentials);
    localStorage.setItem("token", resp.data.access);
    localStorage.setItem("refresh_token", resp.data.refresh);
    return resp.data;
  } catch (error) {
    throw error
  }
};

export const signOut = async () => {
  try {
    localStorage.removeItem("token");
    localStorage.removeItem("refresh_token");
    return true;
  } catch (error) {
    throw error
  }
};

export const resetPasswordVerification = async (credentials) => {
  try {
    const responce = await api.post(`/password-reset/create-link/`, credentials);
    return responce;
  } catch (error) {
    throw error
  }
};

export const tokenVerification = async (credentials) => {
  try {
    const responce = await api.post(`/password-reset/verify-token/`, credentials);
    return responce;
  } catch (error) {
    throw error
  }
};


export const updatePassword = async (credentials) => {
  try {
    const responce = await api.post(`/password-reset/reset-password/`, credentials);
    return responce;
  } catch (error) {
    throw error
  }
};

export const getUsers = async () => {
  try {
    const response = await api.get(`/users/`);
    return response.data;
  } catch (error) {
    throw error
  }
};

export const verifyUser = async () => {
  try {
    const res = await api.get(`/users/verify/`);
    return res.data;
  } catch (error) {
    throw error
  }
};

export const createSavedJob = async (credentials) => {
  try {
    const response = await api.post(`/users/saved-jobs/`, credentials);
    return response.data;
  } catch (error) {
    throw error
  }
};

export const getSavedJobs = async (userId) => {
  try {
    const response = await api.get(`/users/${userId}/saved-jobs/`);
    return response.data;
  } catch (error) {
    throw error
  }
};

export const deleteSavedJob = async (id) => {
  try {
    const response = await api.delete(`/users/saved-jobs/`, { data: { job_id: id } });
    return response.data;
  } catch (error) {
    throw error
  }
};


export const createPicture = async (userId, credentials) => {
  try {
    const response = await api.post(`/users/${userId}/profile-picture/`, credentials);
    return response.data;
  } catch (error) {
    throw error
  }
};

export const getPicture = async (userId) => {
  try {
    const response = await api.get(`/user-picture/${userId}`);
    return response.data;
  } catch (error) {
    throw error
  }
};

export const deletePicture = async (userId) => {
  try {
    const response = await api.delete(`/users/${userId}/profile-picture/`);
    return response.data;
  } catch (error) {
    throw error
  }
};

export const errorLog = async (credentials) => {
  try {
    const response = await api.post('/error-logs/', credentials);
    return response.data;
  } catch (error) {
    throw error;
  }
};