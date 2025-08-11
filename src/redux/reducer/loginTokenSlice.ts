import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { TokenInfoDtails } from "../../types/animationImageType";

// Initial state
const initialState = {
    token: TokenInfoDtails,
    isAdmin: false,
    isDark: false,
    loading: false,
    error: null,
};

const tokenSlice = createSlice({
    name: 'token',
    initialState,
    reducers: {
        setToken: (state, action: PayloadAction<any>) => {
            state.token = action.payload;
        },
        getToken: (state) => {
            state.token;
        },
        setIsDark: (state, action: PayloadAction<any>) => {
            state.token = action.payload;
        },
        getIsDark: (state) => {
            state.isDark;
        },
        setIsAdmin: (state, action: PayloadAction<any>) => {
            state.isAdmin = action.payload;
        },
        getIsAdmin: (state) => {
            state.isAdmin;
        }
    },
});
export const { setToken, getToken, setIsDark, getIsDark, setIsAdmin, getIsAdmin } = tokenSlice.actions;
export default tokenSlice.reducer;
