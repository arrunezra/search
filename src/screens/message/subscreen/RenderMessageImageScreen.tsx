import { useEffect, useState, useMemo, useCallback } from "react";
import { ActivityIndicator, StyleSheet, TouchableOpacity, View } from "react-native";
import FastImage from "@d11/react-native-fast-image";
import * as Progress from 'react-native-progress';
import RNFS from 'react-native-fs';
import AES from 'react-native-aes-crypto';
import { Icon, Text } from "react-native-paper";
import { FBDB } from "../../../services/firebase/config";
import { chatImageFilePath } from "../../../types/EnvironmentValue";
import Video from "react-native-video";
import { isEmpty } from "../../../types/validateCheck";

// Constants
const SECRET_KEY = '0123456789abcdef0123456789abcdef'; // Must be 16, 24, or 32 characters
const IV = 'f3baedd0999ce166c709c0cd4f139125'; // Must be 16 characters

interface RenderMessageImageScreenProps {
  currentMessage: any;
  loginUser: any;
  onImageClick: (uri: string) => void;
}

const RenderMessageImageScreen = ({
  currentMessage,
  loginUser,
  onImageClick
}: RenderMessageImageScreenProps) => {
  // State
  const [downloadingStarts, setDownloadingStarts] = useState(false);
  const [progress, setProgress] = useState(0);
  const [writeLocalFileStart, setWriteLocalFileStart] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [initialSequenceComplete, setInitialSequenceComplete] = useState(false);
  const [isGifPlaying, setGifIsPlaying] = useState(false);

  // Memoized values
  const isSenderLoginUser = useMemo(() => currentMessage.sender === loginUser.userID, [currentMessage, loginUser]);
  const isAnimatedEmoji = useMemo(() => currentMessage.image.includes('data/Animation'), [currentMessage.image]);
  const isLocalFile = useMemo(() => currentMessage.image.includes('file:///'), [currentMessage.image]);
  const isJeasunsUrl = useMemo(() => currentMessage.image.includes('jeasuns.com/app'), [currentMessage.image]);
  const shouldShowDownload = useMemo(() => (
     !isAnimatedEmoji && 
    !isSenderLoginUser && 
    !currentMessage?.isRead && 
    (isLocalFile || isJeasunsUrl)
  ), [ isAnimatedEmoji, isSenderLoginUser, currentMessage, isLocalFile, isJeasunsUrl]);
  
  //const imageRender = useMemo(() => shouldShowDownload && isShowImage, [shouldShowDownload && isShowImage]);
// Handle initial display sequence
  useEffect(() => {
    // Start with still image
    setIsPlaying(false);
    
    const playTimer = setTimeout(() => {
      // Auto-play after 3 seconds
      setIsPlaying(true);
      
      const stopTimer = setTimeout(() => {
        // Auto-stop after another 3 seconds
        setIsPlaying(false);
        setInitialSequenceComplete(true);
      }, 5000);
      
      return () => clearTimeout(stopTimer);
    }, 2000);
    
    return () => clearTimeout(playTimer);
  }, []);
  useEffect(() => { 
      setIsPlaying(true); 
      const stopTimer = setTimeout(() => {
         setIsPlaying(false);
        setInitialSequenceComplete(true);
      }, 7000); 
 
    return () => clearTimeout(stopTimer);
    
  }, [isGifPlaying]);
  // Image source
  const imageSource = useMemo(() => {
  //   console.log('currentMessage=',currentMessage)
  //   var items = {
  //   uri: shouldShowDownload 
  //     ? 'https://www.jeasuns.com/app/php/download.jpg' 
  //     : isPlaying ? currentMessage.image : isEmpty( currentMessage.displayGifImage) ? currentMessage.image  :  currentMessage.displayGifImage  ,
  //   priority: FastImage.priority.normal,
  // };
  // console.log('imageSource==',items) 
  return {
    uri: shouldShowDownload 
      ? 'https://www.jeasuns.com/app/php/download.jpg' 
      : isPlaying ? currentMessage.image  : isEmpty( currentMessage.displayGifImage) ? currentMessage.image  :  currentMessage.displayGifImage  ,
    priority: FastImage.priority.normal,
  };
}, [shouldShowDownload,  currentMessage.image,isPlaying]);

  // Styles
  const imageContainerStyle = useMemo(() => [
    styles.imageContainer,
    {
      borderWidth: isAnimatedEmoji ? 0 : 2,
      borderRadius: isAnimatedEmoji ? 0 : 12,
    }
  ], [isAnimatedEmoji]);

  const imageStyle = useMemo(() => ({
    width: isAnimatedEmoji ? 100 : 180,
    height: isAnimatedEmoji ? 100 : 150,
    position: 'relative' as 'relative',
  }), [isAnimatedEmoji]);

  // Handlers
  const handleImagePress = useCallback(() => {
    if(currentMessage?.displayGifImage){ 
      setGifIsPlaying(pre => !pre);
     }else{
      onImageClick(shouldShowDownload 
      ? 'https://www.jeasuns.com/app/php/download.jpg' 
      : currentMessage.image);
    }
    
  }, [onImageClick, shouldShowDownload, currentMessage.image]);

  const decryptAndDisplayImage = useCallback(async (fileUrl: string, fileName: string, folderName: string) => {
    const tempSavePath = `file://${RNFS.CachesDirectoryPath}/${fileName}`;
    try {
      const response = await RNFS.downloadFile({
        fromUrl: fileUrl,
        toFile: tempSavePath,
        progress: (res) => {
          setProgress(res.bytesWritten / res.contentLength);
        },
      }).promise;

      if (response.statusCode === 200) {
        setWriteLocalFileStart(true);
        const encryptedData = await RNFS.readFile(tempSavePath, 'base64');
        const decrypted = await AES.decrypt(encryptedData, SECRET_KEY, IV, 'aes-256-cbc');
        await RNFS.unlink(tempSavePath);

        const localSavePath = `file://${RNFS.CachesDirectoryPath}/${folderName}/${fileName}`;
        const folderPath = `${RNFS.CachesDirectoryPath}/${folderName}`;
        
        if (!(await RNFS.exists(folderPath))) {
          await RNFS.mkdir(folderPath);
        }

        await RNFS.writeFile(localSavePath, decrypted, 'base64');
        return localSavePath;
      }
    } catch (error) {
      console.error('Error decrypting image:', error);
      throw error;
    }
  }, []);

  const downloadChatEncryptedImage = useCallback(async (param: any) => {
    setProgress(0);
    setDownloadingStarts(true);

    try {
      const { userID } = param.loginUser;
      const { image, sender, _id } = param.currentMessage;
      
      const folderPath = `${RNFS.CachesDirectoryPath}/${userID}`;
      if (!(await RNFS.exists(folderPath))) {
        await RNFS.mkdir(folderPath);
      }

      const filename = image.substring(image.lastIndexOf('/') + 1);
      const filePath = `file://${folderPath}/${filename}`;

      if (!(await RNFS.exists(filePath))) {
        const url = `${chatImageFilePath}${sender}/${filename}`;
        //await decryptAndDisplayImage(url, filename, userID);
      }

      // Update read status
      const messageRef = FBDB.ref(`chatrooms/${param.loginUser.chatroomId}/chat/${_id}`);
      await messageRef.update({ isRead: true });
    } catch (error) {
      console.error('Failed to update read status:', error);
    } finally {
      setDownloadingStarts(false);
      setWriteLocalFileStart(false);
     

    }
  }, [decryptAndDisplayImage]);

  const handleDownloadPress = useCallback(async () => {
    await downloadChatEncryptedImage({
      currentMessage,
      loginUser
    });
  }, [currentMessage, loginUser, downloadChatEncryptedImage]);
  
  return (
    <View style={imageContainerStyle}>
      <TouchableOpacity
        style={{ position: 'relative' }}
        onPress={handleImagePress}
      >
        <FastImage
          style={imageStyle}
          source={imageSource}
          resizeMode={FastImage.resizeMode.cover}
        />
 
        {shouldShowDownload && (  
          <View style={styles.overlay}>  
            {!downloadingStarts && (
              <TouchableOpacity onPress={handleDownloadPress}>
                <Icon source="download" color="white" size={32} />
              </TouchableOpacity>
            )}
            
            {downloadingStarts  && (
              <Progress.Circle 
                size={40} 
                progress={progress} 
                thickness={5}
                indeterminate={progress === 0}
                showsText
                color="white"
                unfilledColor="rgba(0, 0, 0, 0.5)"
                textStyle={{ color: "white" }}
              />
            )}
            
            {writeLocalFileStart && !downloadingStarts && (
              <ActivityIndicator size="small" color="white" />
            )}
          </View>  
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  imageContainer: {
    borderColor: '#2B6646',
    overflow: 'hidden',
    margin: 5,
  },
  overlay: {
    position: 'absolute',
    top: '80%',
    left: '20%',
    transform: [{ translateX: -25 }, { translateY: -25 }],
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 10,
    padding: 10,
  }
});

export default RenderMessageImageScreen;