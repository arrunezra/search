
import { Alert } from "react-native";
import { getDatabase, ref, remove, update } from "firebase/database";
import { useSelector } from "react-redux";
import { fetchMessages } from "../../redux/thunk/chat";
import { AsyncThunkAction, ThunkDispatch, UnknownAction } from "@reduxjs/toolkit";
import { FetchMessagesPayload } from "../../types/chat";
import RNFS from 'react-native-fs'
import { CachesDirectoryPathArun, chatImageFilePath } from "../../types/EnvironmentValue";
import { decryptAndDisplayImage } from "../encrypedImages";
import { RemoveCatchFile } from "../functions/FileUpload";
import { isEmpty } from "../../types/validateCheck";
import axios from "axios";
import { FBDB } from "../firebase/config";

export const deleteMessage = (chatID: any, loginUser: any, chatUser: any) => {
    const database = getDatabase();
    //const getChatUserDetail = useSelector(() => getChatUserDetails());
    
    Alert.alert('Delete for everyone', '', [
      {
        text: 'Cancel',
        onPress: () => console.log('Cancel Pressed'),
        style: 'cancel',
      },
      {
        text: 'OK',
        onPress: async () => {
          var url = `chatrooms/${chatUser.chatroomId}/chat/${chatID._id}`;
          const chatroomRef = ref(
            database,
            `chatrooms/${chatUser.chatroomId}/chat/${chatID._id}`,
          );
           
          if (loginUser.role != 1) {
            update(chatroomRef, {isdelete: true})
              .then(() => console.log('update'))
              .catch(error => console.error('error', error));
              
          }else {
            await remove(chatroomRef);
           
          }
          if (
            chatID.sender == loginUser.userID &&
            (chatID.image.includes(chatID.sender) ||
              chatID.video.includes(chatID.sender))
          ) {

            var fileName = '';
            let lastDotIndex:any = "";
            let uri = "";
            if (!isEmpty(chatID.image)){
                lastDotIndex = chatID.image.lastIndexOf('/'); 
                uri = chatID.image;
            }
             else if (!isEmpty(chatID.video)){
              lastDotIndex = chatID.video.lastIndexOf('/'); 
              uri = chatID.video;

             }
             if (lastDotIndex !== -1) {
              fileName = uri.substring(lastDotIndex + 1);
            } else {
              fileName = ''; // Handle filenames without extensions
            }
            //console.log('fileName===',fileName)
             const response = await axios.get('https://jeasuns.com/app/php/deleteallimages.php?fileName=' + fileName + '&userID=' + chatID.sender + '&type=chat' );
            //console.log('delete response',response)
            
            let imageurl = `file://${RNFS.CachesDirectoryPath}/${loginUser.userID}/${fileName}`; // Use the local image if found
            await RemoveCatchFile(imageurl);

          }
        },
      },
    ]);
}
export const downloadChatEncryptedImage = async (param: any) => {
  const folderPath = `${RNFS.CachesDirectoryPath}/${param.loginUser.userID}`;
  const folderExists = await RNFS.exists(folderPath);
  if (!folderExists) { 
    await RNFS.mkdir(folderPath);
  }
  let uri = param.currentMessage.image;
  const lastDotIndex = uri.lastIndexOf('/');
  let filename = '';
  if (lastDotIndex !== -1) {
    filename = uri.substring(lastDotIndex + 1);
  } else {
    filename = ''; // Handle filenames without extensions
  }
  const fileExists = await RNFS.exists('file://' + folderPath + '/' + filename);
  if (!fileExists) {
    const url = `${chatImageFilePath}${param.currentMessage.sender}/${filename}`;
    // const encrypt = await decryptAndDisplayImage(
    //   url,
    //   filename,
    //   param.loginUser.userID,
    // ); 
  } else {
  }
  var database = getDatabase();
  
  const chatroomRef = ref(
    database,
    `chatrooms/${param.loginUser.chatroomId}/chat/${param.currentMessage._id}`,
  );
   await update(chatroomRef, {isRead: true})
    .then(() => console.log('update isRead value'))
    .catch(error => console.error('error', error));
};
export const downloadChatVideo = async (param:any)=>{
    let uri = param.currentMessage.video;
  const lastDotIndex = uri.lastIndexOf('/');
  let filename = ''; 
  if (lastDotIndex !== -1) {
    filename = uri.substring(lastDotIndex + 1);
  } else {
    filename = ''; // Handle filenames without extensions
  }
  let localSavePath = `${CachesDirectoryPathArun}${param.loginUser.userID}/${filename}`;
const folderExists = await RNFS.exists(`${CachesDirectoryPathArun}${param.loginUser.userID}`);
             if (!folderExists) {
                await RNFS.mkdir(`${CachesDirectoryPathArun}${param.loginUser.userID}`);}
 const response = await RNFS.downloadFile({
              fromUrl: uri,
              toFile: localSavePath,
              begin: (res: any) => {
                // You can set an initial state if needed
                //setProgress(true)
              },
              progress: (res:any) => {
                const percentage = (res.bytesWritten / res.contentLength) * 100;
                //setProgress(percentage);
              },
            }).promise;
             var database = getDatabase();
            const chatroomRef = ref(
              database,
              `chatrooms/${param.loginUser.chatroomId}/chat/${param.currentMessage._id}`,
            );
           await update(chatroomRef, {isRead: true})
              .then(() => console.log('update isRead value'))
              .catch(error => console.error('error', error));
 }

 export const getFriendDetails = async (userID: any) => {
     try {
       var snapshots = await FBDB.ref(`users/${userID}`).once('value');
          if(!snapshots.exists()){
                 return null;
              } 
              let userDetails = snapshots.val();
               userDetails.friends = Object.entries(userDetails?.friends).map(([friendId, friendData]) => ({
                 id: friendId,  
                 ...(friendData as any)  
               }));  
 
             return userDetails || null; 
       
     } catch (error: any) {
       return null;
     }
   };

