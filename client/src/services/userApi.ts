import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react";
import axios from "axios";
import { verifyUser, errorLog } from "./users";

export interface JobUser {
    id: number;
    email: string;
    first_name: string;
    last_name: string;
    profile_picture: string;
}

export interface Job {
    id: number;
    title: string;
    description: string;
    pay: string;
    city: string;
    state: string;
    zip_code: string;
    created_at: string;
    user: JobUser;
    saved_at?: string
}

export interface User {
    id: number;
    email: string;
    first_name: string;
    last_name: string;
    date_joined: string;
    last_login: string;
    profile_picture: string;
    reset_token: string;
    saved_jobs: Job[];
}

export interface Location {
    country: string;
    state: string;
    county: string;
    city: string;
    postcode: string;
}

export const userApi = createApi({
    reducerPath: "userApi",
    baseQuery: fakeBaseQuery(),
    tagTypes: ["User"],
    endpoints: (builder) => ({
        
        getCurrentUser: builder.query<User | null, void>({
            async queryFn() {
                try {
                    const payload = await verifyUser();
                    return { data: payload || null };
                } catch (error: unknown) {
                    const message = error instanceof Error ? error.message : "Unknown error";
                    await errorLog({ error_message: `verifyUser authApi.ts: ${message}`, user: "" });
                    return { error: { message } };
                }
            },
            providesTags: ["User"],
        }),

        getUserLocation: builder.query<Location, { lat: number; lng: number }>({
            async queryFn({ lat, lng }) {
                try {
                    const response = await axios.get(
                        `https://geocode.maps.co/reverse?lat=${lat}&lon=${lng}&api_key=${process.env.REACT_APP_LOCATION_API_KEY}`
                    );
                    const address = response.data.address;
                    return {
                        data: {
                            country: address.country,
                            state: address.state,
                            county: address.county,
                            city: address.city,
                            postcode: address.postcode,
                        },
                    };
                } catch (error) {
                    const message = error instanceof Error ? error.message : "Unknown error";
                    return { error: { message } };
                }
            },
        }),
    }),
});

export const { useGetCurrentUserQuery, useLazyGetUserLocationQuery } = userApi;
