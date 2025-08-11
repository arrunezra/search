import { get, getDatabase, limitToLast, off, onValue, orderByChild, push, query, ref, set, update  } from 'firebase/database';
import { FetchMessagesPayload, Message, SendMessage } from '../../types/chat';
import { createAsyncThunk } from '@reduxjs/toolkit';
import { setInputText, setMessages } from '../reducer/chatSlice';
import { isEmpty } from '../../types/validateCheck';
import { getStoreObject } from '../../services/asyncstorge';
import RNFS from 'react-native-fs'
import { chatImageFilePath } from '../../types/EnvironmentValue';
import { decryptAndDisplayImage } from '../../services/encrypedImages';
import { FBDB } from '../../services/firebase/config';
import database from '@react-native-firebase/database';

     
const formatMessage = async (key: string, data: any, loginUserID: string, chatUserID: string, loginUserName: string, chatUserName: string,chatroomId:string) => {
    //const chatLocalImage = await getStoreObject('chatImage') || [];
    const messageData = data[key]; // Destructure to avoid repetitive access  
    let imageurl = messageData?.image; 
    let videourl = messageData?.video ?? ""; 

    const isSenderLoginUser = messageData.sender === loginUserID; 
    
    if (!isEmpty(imageurl) && imageurl.includes('jeasuns.com/app')) {
        var fileName = messageData?.image?.replace('jeasuns.com/app/', '');
        imageurl = `file://${RNFS.CachesDirectoryPath}/${loginUserID}/${fileName}`; // Use the local image if found  
        if (!messageData?.isRead && !isSenderLoginUser) {
          const folderPath = `${RNFS.CachesDirectoryPath}/${loginUserID}`;
          const fileExists = await RNFS.exists(
            'file://' + folderPath + '/' + fileName,
          );
          if (!fileExists) {
            imageurl = `${chatImageFilePath}${chatUserID}/${fileName}`;
          } 
 
        }  

      }
    if (!isEmpty(videourl) && videourl.includes('jeasuns.com/app')) {
      var fileName = messageData?.video?.replace('jeasuns.com/app/', '');
      videourl = `file://${RNFS.CachesDirectoryPath}/${loginUserID}/${fileName}`; // Use the local image if found  
      if (!messageData?.isRead && !isSenderLoginUser) {
        const folderPath = `${RNFS.CachesDirectoryPath}/${loginUserID}`;
        const fileExists = await RNFS.exists(
          'file://' + folderPath + '/' + fileName,
        );
        if (!fileExists) {
          videourl = `${chatImageFilePath}${chatUserID}/${fileName}`;
        }  
      }  
    } 
    // Create user object based on sender  
    const user = {
        _id: isSenderLoginUser ? loginUserID : chatUserID,
        name: isSenderLoginUser ? loginUserName : chatUserName,
        avatar: '',
    };

    // Return the formatted message  
    return {
        _id: key,
        _rid: messageData._rid,
        text: messageData.text, 
        image: imageurl,
        isbackup: messageData?.isbackup ?? false,
        isdelete: messageData.isdelete,
        replyMessage: messageData.replyMessage,
        sender: messageData.sender,
        createdAt: new Date(messageData.createdAt).toISOString(),
        isGifPlay: false,
        user: user,
        video:videourl,
        isRead:messageData?.isRead ?? false
    };
};
// export const fetchMessagesTempShow =  async ({ chatroomId, loginUserID, chatUserID, loginUserName, chatUserName, role }:any ) => {

//         const messagesRef = ref(database, `chatrooms/${chatroomId}/chat`);
//         const recentMessagesQuery = query(messagesRef, orderByChild("createdAt"), limitToLast(50));
 
//              const snapshot = await get( recentMessagesQuery).catch(e => { return e; }) 
//              var item = snapshot.val();


               
//              if (item) {
            
//                 const formattedMessages = await Promise.all(
//                     Object.keys(item)
//                         .filter(key => role === 1 || !item[key].isdelete)
//                         .map(key => formatMessage(key, item, loginUserID, chatUserID, loginUserName, chatUserName,chatroomId))
//                 );

//                 // Update Redux state with formatted messages  
//                 return formattedMessages.reverse() ;
//             } else {
//                return setMessages([]) ; // Empty if no messages  
//             }
      
//     }
 
// export const fetchMessages = createAsyncThunk<void, FetchMessagesPayload>(
//     'chat/fetchMessages',
//     async ({ chatroomId, loginUserID, chatUserID, loginUserName, chatUserName, role }, { dispatch }) => {

//         const messagesRef = ref(database, `chatrooms/${chatroomId}/chat`);
//         const recentMessagesQuery = query(messagesRef, orderByChild("createdAt"), limitToLast(50));
  

//         // Real-time listener for messages  
//         onValue(recentMessagesQuery, async (snapshot) => {
//             const data = snapshot.val();
//             if (data) {
            
//                 const formattedMessages = await Promise.all(
//                     Object.keys(data)
//                         .filter(key => role === 1 || !data[key].isdelete)
//                         .map(key => formatMessage(key, data, loginUserID, chatUserID, loginUserName, chatUserName,chatroomId))
//                 );

//                 // Update Redux state with formatted messages  
//                 dispatch(setMessages(formattedMessages.reverse()));
//             } else {
//                 dispatch(setMessages([])); // Empty if no messages  
//             }
//         });
//     }
// );
export const fetchMessagesTempShow = createAsyncThunk(
  'chat/fetchMessagesTempShow',
  async ({ 
    chatroomId, 
    loginUserID, 
    chatUserID, 
    loginUserName, 
    chatUserName, 
    role 
  }: {
    chatroomId: string;
    loginUserID: string;
    chatUserID: string;
    loginUserName: string;
    chatUserName: string;
    role: number;
  }, { dispatch }) => {
    try {
      // Validate essential parameters
      if (!chatroomId) {
        throw new Error('Missing chatroomId');
      }

      const snapshot = await FBDB.ref(`chatrooms/${chatroomId}/chat`)
        .orderByChild('createdAt')
        .limitToLast(50)
        .once('value');

      const messagesData = snapshot.val();

      // Early return if no messages found
      if (!messagesData) {
        return dispatch(setMessages([]));
      }

      // Safely handle messagesData conversion
      const messageKeys = messagesData ? Object.keys(messagesData) : [];
      
      const formattedMessages = await Promise.all(
        messageKeys
          .filter(key => {
            const message = messagesData[key];
            return message && (role === 1 || !message.isdelete);
          })
          .map(key => formatMessage(
            key,
            messagesData,
            loginUserID,
            chatUserID,
            loginUserName,
            chatUserName,
            chatroomId
          ))
      );

      dispatch(setMessages(formattedMessages.reverse()));
      return formattedMessages;
    } catch (error) {
      console.error('Error fetching messages:', error);
      dispatch(setMessages([])); // Ensure state is cleared on error
      throw error;
    }
  }
);

export const fetchMessages = createAsyncThunk(
  'chat/fetchMessages',
  async ({ chatroomId, loginUserID, chatUserID, loginUserName, chatUserName, role }: FetchMessagesPayload, { dispatch }) => {
    try {
      const messagesRef = FBDB.ref(`chatrooms/${chatroomId}/chat`); 
      // Set up real-time listener
      const onValueChange = messagesRef
        .orderByChild('createdAt')
        .limitToLast(50)
        .on('value', async (snapshot) => {
          const messagesData = snapshot.val();
        // Early return if no messages found
            if (!messagesData) {
              return dispatch(setMessages([]));
            }

      // Safely handle messagesData conversion
           if (messagesData) {
            const formattedMessages = await Promise.all(
              Object.keys(messagesData)
                .filter(key => role === 1 || !messagesData[key].isdelete)
                .map(key => formatMessage(
                  key, 
                  messagesData, 
                  loginUserID, 
                  chatUserID, 
                  loginUserName, 
                  chatUserName, 
                  chatroomId
                ))
            );
            
            dispatch(setMessages(formattedMessages));
          } else {
            dispatch(setMessages([]));
          }
        });

      // Return unsubscribe function for cleanup
      return () => {
        messagesRef.off('value', onValueChange);
      };
      
    } catch (error) {
      console.error('Error setting up messages listener:', error);
      throw error;
    }
  }
);
export const sendMessage = createAsyncThunk(
  'chat/sendMessage',
  async (
    {
      _rid,
      text,
      image,
      isdelete = false,
      sender,
      replyMessage,
      createdAt =  '' ,
      chatroomId,
      video,
      displayGifImage
    }: SendMessage,
    { dispatch }
  ) => {
    try {

      const messagesRef = FBDB.ref(`chatrooms/${chatroomId}/chat`); 
      const newMessage = {
        text: text || "",
        createdAt: database.ServerValue.TIMESTAMP,
        _rid,
        image: image || "",
        isbackup: false,
        isdelete,
        replyMessage: replyMessage || null,
        sender,
        isRead: false,
        video: video || "",
        displayGifImage:displayGifImage || ''
      }; 
      // Push the new message to Firebase
      const newMessageRef = messagesRef.push();
      await newMessageRef.set(newMessage);

      // Clear input text after successful send
      dispatch(setInputText(''));

      // Return the message ID for potential use
      return { messageId: newMessageRef.key };
      
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  }
);
// export const sendMessage = createAsyncThunk<void, SendMessage>(
//     'chat/sendMessage',
//     async ({ _rid,
//         text,
//         image,
//         isdelete,
//         sender,
//         replyMessage,
//         createdAt,
//         chatroomId, 
//         video
//      }, { dispatch }) => {


//         const url = 'chatrooms/' + chatroomId + '/chat';
//         const databases = getDatabase();

//         const messagesRef = ref(databases, url);
// //   text: text ?? "",
// //   createdAt: new Date().toISOString(),
// //   _rid: _rid,
// //   image:   image ??"",
// //   isbackup:  false,
// //   isdelete: isdelete,
// //   replyMessage: replyMessage,
// //   sender: sender,
// //   isRead:false,
// //   video:video ?? "" 
// // })
//         push(messagesRef, {
//             text: text ?? "",
//             createdAt: new Date().toISOString(),
//             _rid: _rid,
//             image:   image ??"",
//             isbackup:  false,
//             isdelete: isdelete,
//             replyMessage: replyMessage,
//             sender: sender,
//             isRead:false,
//             video:video ?? "" 
//         });
//         dispatch(setInputText(''));

//     }
// );

export const selectMessages = (state: { chat: any }) => state.chat.messages;
