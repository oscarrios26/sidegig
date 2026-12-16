import api from "./apiConfig";

interface Job {
    title: string,
    description: string,
    pay: string,
    user?: {
        id: number,
        email: string,
        first_name: string,
        last_name: string,
        profile_name: string
    },
    city: string,
    state: string,
    zip_code: string,
}

interface Message {
    job_id: string,
    body: string
    conversation_id?: string
}

export const getJobs = async () => {
    try {
        const response = await api.get(`/jobs/all-jobs/`);
        return response.data;
    } catch (error) {
        throw error
    }
};

export const deleteJob = async (id: string) => {
    try {
        const response = await api.delete(`/jobs/${id}/`);
        return response.data;
    } catch (error) {
        throw error
    }
};

export const getJob = async (id: string) => {
    try {
        const response = await api.get(`/jobs/${id}/`);
        return response.data;
    } catch (error) {
        throw error
    }
};

export const getUserJob = async (userId: string) => {
    try {
        const response = await api.get(`/jobs/user-jobs/`, {
            params: { user_id: userId }
        });
        return response.data;
    } catch (error) {
        throw error
    }
};


export const postJob = async (credentials: Job) => {
    try {
        const response = await api.post(`/jobs/`, credentials);
        return response.data;
    } catch (error) {
        throw error
    }
};

export const postMessage = async (credentials: Message) => {
    try {
        const response = await api.post(`/messages/`, credentials);
        return response.data;
    } catch (error) {
        throw error
    }
};

export const getMyMessages = async () => {
    try {
        const response = await api.get(`/messages/`);
        return response.data;
    } catch (error) {
        throw error
    }
};

export const getMessagesByJobId = async (conversationId: string) => {
    try {
        const response = await api.get(`/messages/by-conversation/${conversationId}/`);
        return response.data;
    } catch (error) {
        throw error
    }
};
















