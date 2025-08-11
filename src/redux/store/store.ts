import { configureStore } from '@reduxjs/toolkit'
import animationImageReducer from '../reducer/animationSlice';
import chatReducer from '../reducer/chatSlice';
import usersReducer from '../reducer/userSlice';
import gifReducer from '../reducer/gifSlice';
import tokenReducer from '../reducer/loginTokenSlice';

export const store = configureStore({
    reducer: {
        animation: animationImageReducer,
        chat: chatReducer,
        users: usersReducer,
        gif: gifReducer,
        token: tokenReducer,
    },
})
// Define RootState and AppDispatch types
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

