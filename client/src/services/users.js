import api from "./apiConfig";

export const signUp = async (credentials) => {
  try {
    const resp = await api.post("/user/signup/", credentials);
    localStorage.setItem("token", resp.data.token.token);
    const user = resp.data;
    return user;
  } catch (error) {
    console.error("An error occurred:", error.message);
  }
};

export const logIn = async (credentials) => {
  try {
    const resp = await api.post("/user/login/", credentials);
    localStorage.setItem("token", resp.data.token.token);
    return resp.data;
  } catch (error) {
    console.error("An error occurred:", error.message);
  }
};

export const signOut = async () => {
  try {
    localStorage.removeItem("token");
    return true;
  } catch (error) {
    console.error("An error occurred:", error.message);
  }
};

export const resetPasswordVerification = async (credentials) => {
  try {
    const responce = await api.post(`email-verification/`, credentials);
    return responce;
  } catch (error) {
    console.error("An error occurred:", error.message);
  }
};

export const linkVerification = async (id) => {
  try {
    const responce = await api.get(`password-link-verification/${id}/`);
    return responce;
  } catch (error) {
    console.error("An error occurred:", error.message);
  }
};

export const deleteLinkVerification = async (id) => {
  try {
    const responce = await api.delete(`password-link-verification/${id}/`);
    return responce;
  } catch (error) {
    console.error("An error occurred:", error.message);
  }
};

export const UpdatePassword = async (credentials) => {
  try {
    const responce = await api.post(`update-password/`, credentials);
    return responce;
  } catch (error) {
    console.error("An error occurred:", error.message);
  }
};

export const getUsers = async () => {
  try {
    const response = await api.get(`/users/`);
    return response.data;
  } catch (error) {
    console.error("An error occurred:", error.message);
  }
};

export const verifyUser = async (userId) => {
  try {
    const res = await api.get(`/verify/${userId}/`);
    return res.data;
  } catch (error) {
    console.error("An error occurred:", error.message);
  }
};

export const savedJobs = async (credentials) => {
  try {
    const response = await api.post(`/saved/`, credentials);
    return response.data;
  } catch (error) {
    console.error("An error occurred:", error.message);
  }
};

export const getSavedJobs = async (userId) => {
  try {
    const response = await api.get(`/saved-jobs/${userId}/`);
    return response.data;
  } catch (error) {
    console.error("An error occurred:", error.message);
  }
};

export const deleteSavedJob = async (id) => {
  try {
    const response = await api.delete(`/saved/${id}/`);
    return response.data;
  } catch (error) {
    console.error("An error occurred:", error.message);
  }
};


export const createPicture = async (credentials) => {
  try {
    const response = await api.post(`/user-picture/`, credentials);
    return response.data;
  } catch (error) {
    console.error("An error occurred:", error.message);
  }
};

export const getPicture = async (userId) => {
  try {
    const response = await api.get(`/user-picture/${userId}`);
    return response.data;
  } catch (error) {
    console.error("An error occurred:", error.message);
  }
};

export const deletePicture = async (userId) => {
  try {
    const response = await api.delete(`/user-picture/${userId}/`);
    return response.data;
  } catch (error) {
    console.error("An error occurred:", error.message);
  }
};