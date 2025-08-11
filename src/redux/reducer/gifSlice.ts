import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { GifSearchParam } from "../../types/chat";
import { fetchGifDetails } from "../thunk/gifThunk";

const searchParam: GifSearchParam = {
    offset: 0,
    limit: 25,
    searchAPI: 'https://api.giphy.com/v1/gifs/search?api_key=',
    searchRating: 'pg',
    searchText: 'love',
    SearchContent: 'gifs'
}
type imageURl = {
    url: string,
    isSend: boolean,
    displayGifImage:string
 }
var imageDefault: imageURl = {
    url: "",
    isSend: false,
    displayGifImage:''
 }

// Initial state
const initialState: any = {
    gifItems: [],
    search: searchParam,
    image: imageDefault,
    loading: false,
    error: null,
};


const gifSlice = createSlice({
    name: 'gif',
    initialState,
    reducers: {
        setSearchGIF: (state, action: PayloadAction<any>) => {
            state.search = action.payload;
        },
        getSearchGIFItem: (state) => {
            state.search
        },
        setImageToChat: (state, action: PayloadAction<imageURl>) => {
            state.image = action.payload;
        },
        setGifCollection: (state, action: PayloadAction<imageURl>) => {
            state.gifItems = action.payload;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchGifDetails.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchGifDetails.fulfilled, (state, action: any) => {
                state.loading = false;
                state.gifItems = action.payload;
            })
            .addCase(fetchGifDetails.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Error fetching gif';
            })

    },
});

export const { setSearchGIF, setImageToChat, getSearchGIFItem, setGifCollection } = gifSlice.actions;
export const getSearchGIF = (state: { gif: any }) => state.gif.search;
export const getImageDetails = (state: { gif: any }) => state.gif.image;

export default gifSlice.reducer;