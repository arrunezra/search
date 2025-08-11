import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { getDatabase, ref, get, query, orderByChild, remove, push } from "firebase/database";
import { chatUserInfo, TokenInfoDtails } from '../../types/animationImageType';
import axios from 'axios';
import _ from 'lodash';
import { getStoreObject, setStoreObject } from '../../services/asyncstorge';
import { decryptAndDisplayImage } from '../../services/encrypedImages';
import { chatImageFilePath } from '../../types/EnvironmentValue';
import RNFS from 'react-native-fs'
import { RemoveCatchFile } from '../../services/functions/FileUpload';
import { FBDB } from '../../services/firebase/config';



// Async thunk to fetch user details
export const fetchUserDetails = createAsyncThunk(
    'users/fetchUserDetails',
    async (userID: string, { rejectWithValue }) => {
        try {
             var snapshots =  await (await FBDB.ref(`users/${userID}`).once('value')) ;           
            return snapshots.val() || null; // Return user details 
            // const database = getDatabase(); 
            // const userRef = ref(database, `users/${userID}`);
            //  const snapshot = await get(userRef);
             // if (!snapshot.exists()) { 
            //     throw new Error('User not found');
            // } 
            // return snapshot.val(); // Return user details
        } catch (error: any) {
            return null;
           //return rejectWithValue(error.message || 'Failed to fetch user details');
        }
    }
);

export const fetchChatImages = createAsyncThunk(
    'users/fetchChatImages',
    async (login: any, { rejectWithValue }) => {
        try { 
                const database = getDatabase();
               const getChatURL = ref(
                database,
                `chatrooms/${login.chatroomid}/chat`,
              );

              // Get all messages
              const snapshot = await get(
                query(getChatURL, orderByChild('createdAt')),
              );

              if (snapshot.exists()) {
                const messages = snapshot.val();
                const messageKeys = Object.keys(messages);
                // If more than 20 messages exist, delete the oldest ones
                if (messageKeys.length > 20) {
                  const sortedKeys = messageKeys.sort(
                    (a, b) => messages[a].createdAt - messages[b].createdAt,
                  );
                  const messagesToDelete = sortedKeys.slice(
                    0,
                    messageKeys.length - 20,
                  );

                  const promises = messagesToDelete?.map(async (key: any) => {
                    if ( messages[key].isbackup) {
                      await remove(
                        ref(
                          database,
                          `chatrooms/${login.chatroomid}/chat/${key}`,
                        ),
                      );
                      const backupURL = ref(
                        database,
                        'backupchat/' + login.chatroomid,
                      );

                      await push(backupURL, messages[key]);
                      var fileName = messages[key].image.replace(
                        'jeasuns.com/app/',
                        '',
                      );
                      let imageurl = `file://${RNFS.CachesDirectoryPath}/${login.loginuser}/${fileName}`; // Use the local image if found
                      await RemoveCatchFile(imageurl);                                                          
                      return messages[key];
                    }
                  });
                }
              }

            
            return null
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to fetch chat image details');
        }
    }
);



// User slice remains the same  
const userSlice = createSlice({
    name: 'users',
    initialState: {
        userDetails: null,
        token: null,
        loading: false,
        error: null,
        chatUserDetails: chatUserInfo,
        chatImgaeFiles: null
    },
    reducers: {
        // Fetch all items (return current state.items)
        getUserDetails: (state) => {
            return state;
        },
        // setChatUserDetails: (state, action: PayloadAction<chatUserInfo>) => {
        //     state.chatUserDetails = action.payload;
        // },

    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchUserDetails.pending, (state) => {
                state.loading = true;
                //state.error = "";
            })
            .addCase(fetchUserDetails.fulfilled, (state, action) => {
                state.loading = false;
                state.userDetails = action.payload;
            })
            .addCase(fetchUserDetails.rejected, (state, action) => {
                state.loading = false;
                //state?.error = action.error.message || "dfs";
            })
            .addCase(fetchChatImages.pending, (state) => {
                state.loading = true;
                //state.error = "";
            })
            .addCase(fetchChatImages.fulfilled, (state, action) => {
                state.loading = false;
                state.chatImgaeFiles = action.payload;
            })
            .addCase(fetchChatImages.rejected, (state, action) => {
                state.loading = false;
                //state?.error = action.error.message || "dfs";
            });
    }
});


export const { getUserDetails } = userSlice.actions;
//export const selectLoginUser = (state: { chat: ChatState }) => state.chat.inputText;
export const selectLoginUser = (state: { users: any }) => state.users.userDetails;

export default userSlice.reducer;