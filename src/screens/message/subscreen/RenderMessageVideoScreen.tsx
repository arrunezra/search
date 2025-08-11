import {Pressable, StyleSheet, TouchableOpacity, View} from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import * as Progress from 'react-native-progress';
import RNFS from 'react-native-fs';
import {
  CachesDirectoryPathArun,
  chatImageFilePath,
} from '../../../types/EnvironmentValue';
import {getDatabase, ref, update} from 'firebase/database';
import AES from 'react-native-aes-crypto';
import {useState} from 'react';
import { Icon } from 'react-native-paper';
const RenderMessageVideoScreen = (props: any) => {
  const {currentMessage, loginUser, navigation,onVideoClick,prp} = props;
  const isSenderLoginUser = currentMessage.sender === loginUser.userID;
  const [downloadingStarts, setDownloadingStarts] = useState(false);
  const [progress, setProgress] = useState(0);
  const [writeLocalFileStart, setWriteLocalFileStart] = useState(false);

  const downloadChatVideo = async (param: any) => {
    let uri = param.currentMessage.video;
    const lastDotIndex = uri.lastIndexOf('/');
    let filename = '';
    if (lastDotIndex !== -1) {
      filename = uri.substring(lastDotIndex + 1);
    } else {
      filename = ''; // Handle filenames without extensions
    }
    let localSavePath = `${CachesDirectoryPathArun}${param.loginUser.userID}/${filename}`;
    const folderExists = await RNFS.exists(
      `${CachesDirectoryPathArun}${param.loginUser.userID}`,
    );
    if (!folderExists) {
      await RNFS.mkdir(`${CachesDirectoryPathArun}${param.loginUser.userID}`);
    }
    const response = await RNFS.downloadFile({
      fromUrl: uri,
      toFile: localSavePath,
      begin: (res: any) => {
        // You can set an initial state if needed
        //setProgress(true)
      },
      progress: (res: any) => {
        const percentage = res.bytesWritten / res.contentLength;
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
  };
  return (
    <View
      style={[
        styles.imageContainer,
        {
          borderWidth: 2,
          borderRadius: 12, // Rounded corners
        },
      ]}>
      <TouchableOpacity
        style={{position: 'relative'}}
        onPress={async () => {
          let uri = currentMessage.video;



          
           if (isSenderLoginUser || currentMessage?.isRead) {
            prp.navigation.navigate('Vplayer', {
              uri: props.currentMessage.video,
            });
          } else {
            var param = {
              currentMessage: props.currentMessage,
              loginUser: loginUser,
            };

              //  setDownloadingStarts(true);
              //         await downloadChatVideo(param);
              //         setDownloadingStarts(false);
          }
        }}
        onLongPress={() => {
          //deleteMessage(props.currentMessage, loginUser, chatUser);
        }}>
        <FastImage
          style={{
            width: 180,
            height: 150,
            position: 'relative',
          }}
          source={{
            uri: props.currentMessage.video,
            //headers: { Authorization: 'someAuthToken' },
            priority: FastImage.priority.normal,
          }}
          resizeMode={FastImage.resizeMode.cover}
        />
        <View style={styles.overlay}>
          {(() => {
            if (isSenderLoginUser) {
              return <Icon source="play" color={'white'}  size={32}  />;
            } else if (currentMessage.isRead) {
              return <Icon source="play" color={'white'}  size={32}  />;
            } else {
              if (downloadingStarts) {
                return (
                  <Progress.Circle
                    size={40}
                    progress={progress}
                    thickness={5}
                    indeterminate={progress === 0}
                    showsText
                    color="white" 
                    unfilledColor="rgba(0, 0, 0, 0.5)"
                    textStyle={{color: 'white'}}
                  />
                );
              } else {
                return ( <TouchableOpacity onPress={async () => { var param = {
                        currentMessage: props.currentMessage,
                        loginUser: loginUser,
                      };
                      console.log('param', param);
                      setDownloadingStarts(true);
                      await downloadChatVideo(param);
                      setDownloadingStarts(false);
                    }}>
                <Icon source="download" color={'white'}  size={32}  />
                </TouchableOpacity>  
                );
              }
            }
          })()}
        </View>
      </TouchableOpacity>
    </View>
  );
};

export default RenderMessageVideoScreen;
const styles = StyleSheet.create({
  imageContainer: {
    // Border thickness
    borderColor: '#2B6646', // Border color
    overflow: 'hidden', // Ensures the image stays inside the border
    margin: 5, // Spacing around the image
  },
  overlay: {
    position: 'absolute',
    top: '80%', // Center vertically
    left: '20%', // Center horizontally
    transform: [{translateX: -25}, {translateY: -25}], // Adjust to center the icon
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)', // Optional: semi-transparent background
    borderRadius: 10, // Optional: rounded background
    padding: 10, // Optional: padding around the icon
  },
});
