import { chatImageFilePath, chatImgaeViewPath } from "../../types/EnvironmentValue";
import { isEmpty } from "../../types/validateCheck";
import RNFS from 'react-native-fs'

export const formatMessage =  
     async (
      key: string,
      data: any,
      loginUserID: string,
      chatUserID: string,
      loginUserName: string,
      chatUserName: string,
      chatroomId: string,
    ) => {
      //const chatLocalImage = await getStoreObject('chatImage') || [];
      const messageData = data[key]; // Destructure to avoid repetitive access
      let imageurl = messageData?.image; 
    let videourl = messageData?.video ?? ""; 

    const isSenderLoginUser = messageData.sender === loginUserID; 
    if (!isEmpty(imageurl) && imageurl.includes('jeasuns.com/app')) {
        //console.log('ImageURL',imageurl)
        var fileName = messageData?.image?.replace('jeasuns.com/app/', '');
        //imageurl = `${chatImgaeViewPath}${loginUserID}/${fileName}`; // Use the local image if found   
        imageurl = `file://${RNFS.CachesDirectoryPath}/${loginUserID}/${fileName}`; // Use the local image if found  
        if (!messageData?.isRead && !isSenderLoginUser) {
          const folderPath = `${RNFS.CachesDirectoryPath}/${loginUserID}`;
          const fileExists = await RNFS.exists(
            'file://' + folderPath + '/' + fileName,
          );
          if (!fileExists) {
            imageurl = `${chatImageFilePath}${chatUserID}/${fileName}`;
          } 
 
        } else {
          imageurl = `${chatImgaeViewPath}${isSenderLoginUser ? loginUserID : chatUserID}/${fileName}`
        } 
 
      }
    if (!isEmpty(videourl) && videourl.includes('jeasuns.com/app')) {
      var fileName = messageData?.video?.replace('jeasuns.com/app/', '');
      videourl = `file://${RNFS.CachesDirectoryPath}/${loginUserID}/${fileName}`; // Use the local image if found 
      // videourl = `${chatImgaeViewPath}${loginUserID}/${fileName}`; // Use the local image if found   
      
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
    const user = {
        _id: isSenderLoginUser ? loginUserID : chatUserID,
        name: isSenderLoginUser ? loginUserName : chatUserName,
        avatar: '',
    };
         
    let createdAt;
  if (messageData.createdAt) {
    if (!messageData?.createdAt)
      return new Date(); // Early return for missing date
    else if (
      typeof messageData.createdAt === 'string' ||
      typeof messageData.createdAt === 'number'
    ) {
      const date = new Date(messageData.createdAt);
      //console.log('string or Number', date.toLocaleString())
      createdAt = isNaN(date.getTime()) ? new Date() : date; // Validate date
    }
    else if (
      typeof messageData.createdAt === 'object' &&
      '_seconds' in messageData.createdAt
    ) {
      // console.log('obnject', new Date(messageData.createdAt._seconds * 1000))

      createdAt = new Date(messageData.createdAt._seconds * 1000);
    } else createdAt = new Date();
  }
      return {
        _id: key,
        _rid: messageData._rid,
        text: messageData?.text || '',
        //createdAt: new Date(messageData.createdAt) ,
        createdAt:createdAt, 
        user: user,
        isbackup: messageData?.isbackup ?? false,

        replyMessage: messageData?.replyMessage || '',
        image: imageurl || '',
        video: videourl || '',
        isdelete: messageData?.isdelete || false,
         
        sender: messageData.sender,
         isGifPlay: false,
        isRead:messageData?.isRead ?? false,
        displayGifImage: messageData?.displayGifImage || '',
      };
    } 
         
          