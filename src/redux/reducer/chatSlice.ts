import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ChatState, Message } from '../../types/chat';
import { fetchMessages, sendMessage } from '../thunk/chat';

// Initial state
const initialState: ChatState = {
    messages: [],
    inputText: '',
    loading: false,
    error: null,
};


const chatSlice = createSlice({
    name: 'chat',
    initialState,
    reducers: {
        setInputText: (state, action: PayloadAction<string>) => {
            state.inputText = action.payload;
        },
        setMessages: (state, action: PayloadAction<Message[]>) => {
            state.messages = action.payload; // Update messages state
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchMessages.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchMessages.fulfilled, (state, action: any) => {
                state.loading = false;
                state.messages = action.payload?.length > 0 ? action.payload : []; // Update messages state
            })
            .addCase(fetchMessages.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Error fetching messages';
            })

    },
});
export const { setInputText, setMessages } = chatSlice.actions;
export const selectInputText = (state: { chat: ChatState }) => state.chat.inputText;
 
export default chatSlice.reducer;
