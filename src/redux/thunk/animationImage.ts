import { createAsyncThunk } from "@reduxjs/toolkit";
import { AnimationResponse } from "../../types/animationImageType";
import axios from "axios";

export const fetchImages = createAsyncThunk<AnimationResponse, { page: number; pageSize: number }>(
    'posts/fetchAnimations',
    async ({ page, pageSize }, { rejectWithValue }) => {
        try {
            const response = await axios.get(`https://www.jeasuns.com/animations?page=${page}&pageSize=${pageSize}`);
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data || 'An error occurred');
        }
    }
);

export const fetchGifImages = createAsyncThunk<AnimationResponse, { page: number; pageSize: number }>(
    'posts/fetchGifImages',
    async ({ page, pageSize }, { rejectWithValue }) => {
        try {
            const response = await axios.get(`https://www.jeasuns.com/customgif?page=${page}&pageSize=${pageSize}`);
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data || 'An error occurred');
        }
    }
);