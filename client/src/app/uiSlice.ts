import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { type Location } from "../services/userApi";

export interface UIState {
    isMobileModalOpen: boolean;
    isMessageModalOpen: boolean;
    logInModalOpen: boolean;
    userLocation: Location | null;
    isResetPasswordModalOpen: boolean;
}

const initialState: UIState = {
    isMobileModalOpen: false,
    isMessageModalOpen: false,
    logInModalOpen: false,
    userLocation: null,
    isResetPasswordModalOpen: false,
};

export const uiSlice = createSlice({
    name: "ui",
    initialState,
    reducers: {
        toggleMobileModal: (state, action: PayloadAction<boolean>) => {
            state.isMobileModalOpen = action.payload;
        },
        toggleMessageModal: (state, action: PayloadAction<boolean>) => {
            state.isMessageModalOpen = action.payload;
        },
        toggleLogInModal: (state, action: PayloadAction<boolean>) => {
            state.logInModalOpen = action.payload;
        },
        userLocation: (state, action: PayloadAction<Location>) => {
            state.userLocation = action.payload;
        },
        toggleResetPasswordModal: (state, action: PayloadAction<boolean>) => {
            state.isResetPasswordModalOpen = action.payload;
        }
    },
});

export const { toggleMobileModal, toggleMessageModal, toggleLogInModal, userLocation, toggleResetPasswordModal } = uiSlice.actions;
export default uiSlice.reducer;
