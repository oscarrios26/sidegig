import api from "./apiConfig";

interface SignUp {
    first_name: string,
    last_name: string,
    email: string,
    password: string
}

interface LogIn {
    email: string,
    password: string
}

interface PasswordVerification {
    email: string
}

interface TokenVerification {
    userId: string,
    token: string
}

interface UpdatePassword {
    userId: string,
    token: string,
    password: string
}

interface SaveJob {
    user?: string
    job_id: string
}

interface Picture {
    profile_picture: string
}

interface ErrorLog {
    error_message: string,
    user?: string
}

export const signUp = async (credentials: SignUp) => {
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

export const logIn = async (credentials: LogIn) => {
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

export const resetPasswordVerification = async (credentials: PasswordVerification) => {
    try {
        const responce = await api.post(`/password-reset/create-link/`, credentials);
        return responce;
    } catch (error) {
        throw error
    }
};

export const tokenVerification = async (credentials: TokenVerification) => {
    try {
        const responce = await api.post(`/password-reset/verify-token/`, credentials);
        return responce;
    } catch (error) {
        throw error
    }
};


export const updatePassword = async (credentials: UpdatePassword) => {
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
        const token = localStorage.getItem('token')
        if (token) {
            const res = await api.get(`/users/verify/`);
            return res.data;
        }
    } catch (error) {
        throw error
    }
};

export const createSavedJob = async (credentials: SaveJob) => {
    try {
        const response = await api.post(`/users/saved-jobs/`, credentials);
        return response.data;
    } catch (error) {
        throw error
    }
};

export const getSavedJobs = async (userId: string) => {
    try {
        const response = await api.get(`/users/${userId}/saved-jobs/`);
        return response.data;
    } catch (error) {
        throw error
    }
};

export const deleteSavedJob = async (id: string) => {
    try {
        const response = await api.delete(`/users/saved-jobs/`, { data: { job_id: id } });
        return response.data;
    } catch (error) {
        throw error
    }
};


export const createPicture = async (userId: string, credentials: Picture) => {
    try {
        const response = await api.post(`/users/${userId}/profile-picture/`, credentials);
        return response.data;
    } catch (error) {
        throw error
    }
};

export const getPicture = async (userId: string) => {
    try {
        const response = await api.get(`/user-picture/${userId}`);
        return response.data;
    } catch (error) {
        throw error
    }
};

export const errorLog = async (credentials: ErrorLog) => {
    try {
        const response = await api.post('/error-logs/', credentials);
        return response.data;
    } catch (error) {
        throw error;
    }
};