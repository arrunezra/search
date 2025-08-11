import { createAsyncThunk } from "@reduxjs/toolkit";
import { giphyApiKey } from "../../types/EnvironmentValue";
import { GifSearchParam } from "../../types/chat";
import { isEmpty, isUndorNull } from "../../types/validateCheck";
import axios from "axios";

export const fetchGifDetails = createAsyncThunk<any, GifSearchParam>(
    'gif/fetchGifDetails',
    async ({ searchAPI, searchText, SearchContent, limit, offset, searchRating }, { rejectWithValue }) => {
        try { 
            if (!isEmpty(searchText) || SearchContent == 'emoji') {

                var url = '';
                if (SearchContent != 'emoji') {
                    url = searchAPI + giphyApiKey + '&q=' + searchText + '&limit=' + limit + '&offset=' + offset + '&rating=' + searchRating + '&lang=en&bundle=messaging_non_clips';

                } else {
                    url = searchAPI + giphyApiKey + '&limit=' + limit + '&offset=' + offset;
                }
                var json = await axios.get(url);
                //if (SearchContent == 'gifs' || SearchContent == 'stickers') {
                var getValue = json.data.data.map((m: any) => {
                    return {
                        id: m.id,
                        originalUrl: m.images.original.url,
                        url: m.images.fixed_height_downsampled.url,
                        sentDate: new Date().toISOString(),
                        height: m.images.fixed_height_downsampled.height,
                        width: m.images.fixed_height_downsampled.width,
                        displayGifImage:m.images.original.mp4
                     }
                });
                return getValue;

                //settempCollection(getValue)
                //setStoreObject('recentSearch', getValue)

                // } 
                // else if (SearchContent == 'emoji') {
                //     var getValue = json.data.data.map((m: any) => {
                //         return {
                //             id: m.id,
                //             originalUrl: m.images.original.url,
                //             url: m.images.preview_gif.url,
                //             sentDate: new Date().toISOString(),
                //             height: m.images.preview_gif.height,
                //             width: m.images.preview_gif.width,

                //         }
                //     });
                //     return getValue;
                //     //settempCollection(getValue);
                //     //setStoreObject('recentSearch', getValue)

                // }

            }
        } catch (error: any) {
            return rejectWithValue(error.response?.data || 'An error occurred');
        }
    }
);