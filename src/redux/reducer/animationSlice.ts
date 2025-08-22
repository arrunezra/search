import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import { AnimationResponse } from '../../types/animationImageType'
import axios from 'axios';
import { fetchImages,fetchGifImages } from '../thunk/animationImage';


type PostsState = {
    items: AnimationResponse;
    status: 'idle' | 'loading' | 'succeeded' | 'failed';
    error?: any | null;
}
const initialState: PostsState = {
    items: {
        total: 10,
        page: 1,
        pageSize: 1,
        animations: []
    },
    status: 'idle',
    error: null
}


export const animationImageSlice = createSlice({
    name: 'animation',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            // Fetch Posts
            .addCase(fetchImages.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchImages.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.items = action.payload;
            })
            .addCase(fetchImages.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            })
            .addCase(fetchGifImages.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchGifImages.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.items = action.payload;
            })
            .addCase(fetchGifImages.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            })
    }
})

export default animationImageSlice.reducer;
