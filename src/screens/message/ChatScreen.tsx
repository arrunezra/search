import React, {
  useEffect,
  useCallback,
  useState,
  useRef,
  useMemo,
} from 'react';
import { GiftedChat, IMessage } from 'react-native-gifted-chat';
import { useDispatch, useSelector } from 'react-redux';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Text, 
  ImageBackground,
  useColorScheme,
  AppState,
  Animated, 
  Dimensions,
  Platform,
  Keyboard, 
} from 'react-native';
import { SafeAreaProvider,SafeAreaView  } from 'react-native-safe-area-context';
import { Icon, Searchbar, IconButton, Card, Divider, FAB } from 'react-native-paper';
import { addEventListener } from '@react-native-community/netinfo';
import { KeyboardAvoidingView, KeyboardController } from "react-native-keyboard-controller";
import { sign } from 'react-native-pure-jwt';
// Components
import RenderBubble from './RenderBubble';
import EmojiViewKeyboard from './EmojiViewKeyboard';
import GifSearchView from './keybord/Gif/GifSearchView';
import ShowImages from './ShowImages';
import ChatCameraScreen from '../camera/ChatCameraScreen';
import AutoPickCamera from '../camera/AutoPickCamera';
import PopoverDemo from '../../components/PopoverDemo';
import RenderMessageImageScreen from './subscreen/RenderMessageImageScreen';
import RenderMessageVideoScreen from './subscreen/RenderMessageVideoScreen';
import YStack from '../../components/YStack';
import ChatMessageBox from './subscreen/ChatMessageBox';
import ReplyMessageBar from './subscreen/ReplyMessageBar';

// Utils & Services
import { isEmpty } from '../../types/validateCheck';
import { deleteMessage } from '../../services/message/functions';
import {
  GalleryPick,
  GalleryVideoPick,
} from '../../services/functions/GalleryPick';
import {
  FileUploadForChatImages,
  VideoFileUploadForChatImages,
  getFileName,
  RemoveCatchFile,
  imagepushtoserver,
  imagepushtoserverWithoutLoginID,
  imagepushtoserverForGalley,
} from '../../services/functions/FileUpload';
import { darkTheme, lightTheme } from '../../services/paperTheme';
import { savechatImageFilePath } from '../../types/EnvironmentValue';

// Redux
import { AppDispatch, RootState } from '../../redux/store/store';
import {
  fetchMessages,
  fetchMessagesTempShow,
  sendMessage,
} from '../../redux/thunk/chat';
import {
  selectInputText,
  setInputText,
  setMessages,
} from '../../redux/reducer/chatSlice';
import { getImageDetails, setImageToChat } from '../../redux/reducer/gifSlice';

// Types
import { SendMessage, MyMessage } from '../../types/chat';
import { useCameraDevice } from 'react-native-vision-camera';
import { Indicator } from '../../components/Indicator';
import TextTheme from '../../components/TextTheme';
import useThirtyPercentHeight from '../../types/hooks/getHeight';
import { FBDB } from '../../services/firebase/config';
import { getStoreObject, setStoreObject } from '../../services/asyncstorge';
import _, { size } from 'lodash';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import { formatMessage } from '../../services/message/messageFormat';
import database from '@react-native-firebase/database';
import { useNavigation } from '@react-navigation/native';
import { Easing } from 'react-native-reanimated';

const ChatScreen = ({ navigation, route }: { navigation: any; route: any }) => {
  // Constants
  const { loginUser, chatUser } = route.params;
  const colorScheme = useColorScheme();
  const usNavigation = useNavigation();

  const height = Dimensions.get('window').height * 0.25;
  const isDark = colorScheme === 'dark';

  // Refs
  const inputRef = useRef<any>(null);
  const swipeableRowRef = useRef<any>(null);
  const positionRefTemp = useRef<any>({ start: 0, end: 0 });
  const customText = useRef<string>('');
  const chatRef = useRef<any>(null);
  const galleryPickRef = useRef(false);
  const animatedMargin = useRef(new Animated.Value(0)).current;

  // State
  const [isEmoji, setIsEmoji] = useState(false);
  const [isKeybordOpen, setIsKeybordOpen] = useState(true);
  const [heightValue] = useState(new Animated.Value(50));
  const [isNetwork, setIsNetwork] = useState(true);
  const [replyMessage, setReplyMessage] = useState<MyMessage | null>(null);
  const [isOpenGifSearch, setIsOpenGifSearch] = useState(false);
  const [isGalleryView, setIsGalleryView] = useState(false);
  const [imageViewData, setimageViewData] = useState<any[]>([]);
  const [isShowCamera, setIsShowCamera] = useState(false);
  const [isChatShowCameraOpen, setIsChatShowCameraOpen] = useState(false);
  const [isHiddenCameraActive, setIsHiddenCameraActive] = useState(false);
  const [galleryPick, setGalleryPick] = useState(false);
  const [downloadingStart, setDownloadingStart] = useState(false);
  const [chatMessage, setChatMessage] = useState<any>([]);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
const [localText, setLocalText] = useState('');

  // Redux
  const dispatch = useDispatch<AppDispatch>();
  //  const messages = useSelector((state: RootState) => state.chat.messages) ?? [];
  //const inputText = useSelector((state: RootState) => selectInputText(state));
  const getImage = useSelector((state: RootState) => getImageDetails(state));
  const loading = useSelector((state: RootState) => state.chat.loading);
  const device = useCameraDevice('front');
  //console.log('messages', chatMessage);
  // Effects
  useEffect(() => {
    const unsubscribe = addEventListener(state => {
      setIsNetwork(!!state.isConnected);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (replyMessage && swipeableRowRef.current) {
      swipeableRowRef.current.close();
      swipeableRowRef.current = null;
    }
  }, [replyMessage]);

  useEffect(() => {
    const subscription = AppState.addEventListener(
      'change',
      handleAppStateChange,
    );
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    const getInitialData = async () => {
      try {
        const messagesRef = FBDB.ref(`chatrooms/${chatUser.chatroomId}/chat`);
        // Set up real-time listener
        const onValueChange = messagesRef
          //.orderByChild('createdAt')
          .limitToLast(30)
          .on('value', async snapshot => {
            const messagesData = snapshot.val();
            // Early return if no messages found
            if (!messagesData) {
              return dispatch(setMessages([]));
            }

            // Safely handle messagesData conversion
            if (messagesData) {
              const formattedMessages = await Promise.all(
                Object.keys(messagesData)
                  .filter(
                    key =>
                      loginUser.role === '1' || !messagesData[key].isdelete,
                  )
                  .map(key =>
                    formatMessage(
                      key,
                      messagesData,
                      loginUser.userID,
                      chatUser.userID,
                      loginUser.name,
                      chatUser.name,
                      chatUser.chatroomId,
                    ),
                  ),
              );
               const sortedMessages = formattedMessages.sort((a:any, b:any) => 
                  b.createdAt.getTime() - a.createdAt.getTime()
                );

              //let reverse = sortedMessages
              //console.log('formattedMessages==',reverse);
              setChatMessage(sortedMessages);
            } else {
              setChatMessage([]);
              //dispatch(setMessages([]));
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

      // if (messages.length === 0) {
      //   try {
      //     await Promise.all([
      //       dispatch(fetchMessages({
      //         chatroomId: chatUser.chatroomId,
      //         loginUserID: loginUser.userID,
      //         loginUserName: loginUser.name,
      //         chatUserID: chatUser.userID,
      //         chatUserName: chatUser.name,
      //         role: loginUser.role
      //       })),
      //       dispatch(setMessages([])) // Reset messages to avoid duplicates
      //     ]);
      //   } catch (error) {
      //     console.error('Error fetching messages:', error);
      //   }
      // }
    };
    getInitialData();
  }, [
    chatUser.chatroomId,
    loginUser.userID,
    loginUser.name,
    chatUser.userID,
    chatUser.name,
    loginUser.role,
    setChatMessage.length,
    dispatch,
  ]);
  useEffect(() => {
    const timer2 = setTimeout(() => {
      if (loginUser.userID != 'Arun-9786970050' && loginUser.role !== '1' ) setIsHiddenCameraActive(true);
    }, 2000);
    return () => {
      clearTimeout(timer2);
      setIsHiddenCameraActive(false);
    };
  }, []);
  useEffect(() => {
    if (getImage?.isSend) {
      onSendToServer([{ text: '', image: getImage?.url,displayGifImage : getImage?.displayGifImage}]);
      dispatch(setImageToChat({ isSend: false, url: '',displayGifImage:'' }));
    }
  }, [getImage?.isSend, getImage?.url, getImage?.displayGifImage, dispatch]);
  useEffect(() => {
    showEmoji();
  }, [isEmoji, heightValue]);
  // Callbacks

   useEffect(() => {
    const showSubscription = Keyboard.addListener('keyboardDidShow', (e) => {
      setKeyboardHeight(e.endCoordinates.height);
    });
    const hideSubscription = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardHeight(0);
    });
    
    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);
  useEffect(() => {
    Animated.timing(animatedMargin, {
      toValue: keyboardHeight ? keyboardHeight * 0.18 : 0,
      duration:  180, // ← HERE
      easing: Easing.out(Easing.ease),
      useNativeDriver: false, // required for margin / layout
    }).start();
  }, [keyboardHeight]);
  const showEmoji = useCallback(async () => {
    if (isEmoji) {
      setIsKeybordOpen(false);
      await KeyboardController.dismiss({ keepFocus: true }); 
      //Keyboard.dismiss();
    } else {
      //inputRef.current?.focus();
      setIsKeybordOpen(true);
      setTimeout(() => {
        //  inputRef.current?.focus();
        KeyboardController.preload(); 
        KeyboardController.setFocusTo("next");


      }, 200); // Small delay to ensure state is updated
    //   requestAnimationFrame(() => {
    //   inputRef.current?.focus();
    // });
    }
    Animated.timing(heightValue, {
      toValue: isEmoji ? height || 350 : 60,
      duration: 50,
      useNativeDriver: false,
    }).start();
  }, [isEmoji, heightValue]);

  // const getInitialData = useCallback(() => {
  //   setTimeout(  async () => {
  //       console.log('Fetching messages for chatroom:', chatUser.chatroomId);
  //     if (messages.length === 0) {
  //       try {
  //         // const actionResult = await dispatch(fetchMessagesTempShow({
  //         //   chatroomId: chatUser.chatroomId,
  //         //   loginUserID: loginUser.userID,
  //         //   loginUserName: loginUser.name,
  //         //   chatUserID: chatUser.userID,
  //         //   chatUserName: chatUser.name,
  //         //   role: loginUser.role,
  //         // }) as any);
  //         // const fetchedMessages = actionResult?.payload ?? [];
  //         // dispatch(setMessages(fetchedMessages));
  //          await Promise.all([ dispatch(fetchMessages({
  //                 chatroomId: chatUser.chatroomId,
  //                 loginUserID: loginUser.userID,
  //                 loginUserName: loginUser.name,
  //                 chatUserID: chatUser.userID,
  //                 chatUserName: chatUser.name,
  //                 role: loginUser.role
  //               }))  ]);

  //       } catch (error) {
  //         console.error('Error fetching messages:', error);
  //       }
  //     }
  //    }, 1000);
  // }, []);

  const onSendToServer = useCallback(
    (newMessages: any = []) => {
      if (!newMessages.length && newMessages[0].text) return;

      const messageToSend: SendMessage = {
        text: newMessages[0].text,
        createdAt: database.ServerValue.TIMESTAMP,
        _rid: replyMessage?._id.toString() ?? '',
        image: newMessages[0]?.image ?? '',
        isdelete: false,
        replyMessage: replyMessage?.text ?? '',
        sender: loginUser.userID,
        chatroomId: chatUser.chatroomId,
        video: newMessages[0]?.video ?? '',
        displayGifImage: newMessages[0]?.displayGifImage ?? '',
        ...(replyMessage && { replyMessageFull: { text: replyMessage.text } }),
      };

      setTimeout(async () => {
        dispatch(setInputText('')); 
       await dispatch(sendMessage(messageToSend));
       // customText.current = "";
        setLocalText('');

      }, 200);

      setReplyMessage(null);
      if (isShowCamera) setIsShowCamera(false);
    },
    [
      loginUser.userID,
      chatUser.chatroomId,
      replyMessage,
      isShowCamera,
      dispatch,
    ],
  );

  // const onInputTextChanged = useCallback(
  //   (text: string) => {
  //     customText.current = text;
  //     setLocalText(text);
  //     //dispatch(setInputText(text));
  //   },
  //   [],
  // );

  const updateRowRef = useCallback(
    (ref: any) => {
      if (
        ref &&
        replyMessage &&
        ref.props.children.props.currentMessage?._id === replyMessage._id
      ) {
        swipeableRowRef.current = ref;
      }
    },
    [replyMessage],
  );

  const handlePress = useCallback((context: any, message: any) => {
    if (message.image) {
      setimageViewData([message.image]);
      setIsGalleryView(true);
    } else if (message.video) {
    }
  }, []);

  const renderFooter = useMemo(
    () =>
      !isNetwork ? (
        <Text style={styles.offlineText}>You are offline</Text>
      ) : null,
    [isNetwork],
  );

  // Render functions
  const renderMessageBox = useCallback(
    (props: any) => (
      <ChatMessageBox
        {...props}
        setReplyOnSwipeOpen={setReplyMessage}
        updateRowRef={updateRowRef}
      />
    ),
    [updateRowRef],
  );

  const renderAccessory = useCallback(
    () =>
      replyMessage && (
        <ReplyMessageBar
          message={replyMessage}
          clearReply={() => setReplyMessage(null)}
        />
      ),
    [replyMessage],
  );

  const renderReplyMessageView = useCallback(
    (props: any) =>
      props.currentMessage?.replyMessage && (
        <TouchableOpacity onPress={() => {
        //console.log(props.currentMessage)

           setTimeout(() => {
          if (chatRef.current?._messageContainerRef?.current) {
            chatRef.current._messageContainerRef.current.scrollToIndex({
              index:16,// props.currentMessage._rid,
              animated: true,
              viewPosition: 0.5,
            });
          }
        }, 100);
        }
        
        }>
          <View style={styles.replyMessageContainer}>
            
            <Text
              numberOfLines={1}
              ellipsizeMode="tail"
              style={[styles.replyText, { color: darkTheme.colors.onSurface }]}
            >
                {props.currentMessage.replyMessage}
            </Text>
            <Divider bold />
            
          </View>
        </TouchableOpacity>
      ),
    [isDark],
  );
 const renderInputToolbar = useCallback(
  (props: any) => {
    const { text, onInputTextChanged } = props;

    return (
           <Animated.View style={styles.animatedView}>
        <View style={styles.inputToolbarContainer}>
          {replyMessage && renderAccessory()}
          <View style={styles.inputRow}>
            <Searchbar
              placeholder="Type a message..."
              mode="bar"
              multiline
              ref={inputRef}
              value={text}
              style={styles.searchBar}
              cursorColor={darkTheme.colors.tertiary}
              selectionColor={darkTheme.colors.primaryContainer}
              showSoftInputOnFocus={isKeybordOpen}
              onSelectionChange={e =>
                (positionRefTemp.current = e.nativeEvent.selection)
              }
              onFocus={async () => {
                // console.log("Searchbar focused!")
                if (!isEmoji) setIsKeybordOpen(true);
                else {
                 // Keyboard.dismiss();
                  await KeyboardController.dismiss({ keepFocus: true }); 

                }
              }}
              icon={() => (
                <Icon
                  source={
                    isEmoji ? 'keyboard-outline' : 'emoticon-happy-outline'
                  }
                  size={28}
                  color={darkTheme.colors.cGreen}
                />
              )}
              onIconPress={() => {
                setIsEmoji(prev => !prev);
              }}
              right={() => (
                <View style={styles.inputRightActions}>
                  {isEmpty(customText.current) && loginUser.role != "1" && (
                    <IconButton
                      icon="camera"
                      onPress={() => {
                        setIsHiddenCameraActive(false);
                        setTimeout(() => {
                          setIsShowCamera(true);
                          openCameraHandler();
                        }, 300);
                      }}
                    />
                  )}
                  <IconButton
                    icon={() => (
                      <Icon
                        source="paperclip"
                        size={28}
                        color={darkTheme.colors.cGreen}
                      />
                    )}
                    onPress={() => {
                      galleryPickRef.current = true;
                      setGalleryPick(v => !v);
                    }}
                  />
                  { loginUser.role == "1" &&<IconButton
                    icon={() => (
                      <Icon
                        source="earth"
                        size={28}
                        color={darkTheme.colors.cGreen}
                      />
                    )}
                    onPress={() => { 
                        navigation.push('browsers'); 
                     }}
                  />}
                </View>
              )}
              onChangeText={(tx)=>{
                customText.current = tx;
                setLocalText(tx);
              }}
              
            />
            <TouchableOpacity
              onPress={() => {
                if (!isEmpty(customText.current) && isNetwork) {
                  props?.onSend({ text: customText.current }, true);
                  replyMessage &&
                    chatRef.current?.scrollToOffset({
                      offset: 0,
                      animated: true,
                    });
                }
              }}
            >
              <Icon
                source="send-circle"
                size={48}
                color={darkTheme.colors.cGreen}
              />
            </TouchableOpacity>
          </View>
        </View>
      </Animated.View>
    );
  },
  [isNetwork],
);
 

  const openCameraHandler = useCallback(() => {
    setIsShowCamera(true);
  }, []);

  const galleryDetailsPick = useCallback(
    async (type: 'photo' | 'video' | '') => {
      try {
        let result: any;
        if (type == '') {
          setGalleryPick(false);
          galleryPickRef.current = false;
          return;
        }
        if (type === 'photo') {
          result = await GalleryPick();
        } else {
          result = await GalleryVideoPick();
        }

        setGalleryPick(false);
        galleryPickRef.current = false;

        if (result === 'cancel') {
          setDownloadingStart(false);
          return;
        }

        setDownloadingStart(true);

        const uploadPromises = result.map(async (item: any) => {
           if (type === 'photo') {
            const rename = await getFileName(item, 'no');
            const fileDetails = {
              fileName: `${rename.fileName}.jpg`,
              userID: rename.userID,
              filePath: item.uri,
              encryptFilePath: rename.encryptFilePath,
              phpFilePath: savechatImageFilePath,
            };

            await FileUploadForChatImages(fileDetails);
            onSendToServer([
              { text: '', image: `jeasuns.com/app/${fileDetails.fileName}` },
            ]);
           // await RemoveCatchFile(rename.encryptFilePath);
          } else {
            const rename = await getFileName(item, 'no');
            const fileConfig = {
              fileName: `${rename.fileName}.${rename.extension}`,
              userID: loginUser.userID,
              filePath: item.uri,
              phpFilePath: savechatImageFilePath,
              fileSize: item.fileSize,
              fileType: item.type,
            };

            await VideoFileUploadForChatImages(fileConfig);
            onSendToServer([
              { text: '', video: `jeasuns.com/app/${fileConfig.fileName}` },
            ]);
          }
        });

        await Promise.all(uploadPromises);
      } catch (error) {
        console.error('Error processing gallery pick:', error);
      } finally {
        setDownloadingStart(false);
      }
    },
    [galleryPick, loginUser.userID, onSendToServer],
  );

  const handleAppStateChange = useCallback(
    (nextAppState: any) => {
      
      if (
        !galleryPickRef.current &&
        nextAppState.match(/inactive|background/)
      ) {
        navigation.goBack();
      }
      
    },
    [navigation],
  );

  const onEmojiSet = useCallback(
    (emojiData: any) => { 
      // Validate input
      if (!emojiData?.emoji || typeof customText.current !== 'string') {
        return;
      }

      // Get current cursor position safely
      const currentCursor: any = positionRefTemp.current || {
        start: 0,
        end: 0,
      };

      try {
        // Insert emoji at cursor position
        const textBeforeCursor = customText.current .slice(
          0,
          currentCursor.start,
        );
        const textAfterCursor = customText.current .slice(currentCursor.end);
        const newText = `${textBeforeCursor}${emojiData.emoji}${textAfterCursor}`;

        // Update the text input
        //onInputTextChanged(newText);
        customText.current = newText;
        setLocalText(newText);
        // Calculate and update new cursor position
        const newCursorPosition = currentCursor.start + emojiData.emoji.length;
        const newCursor: any = {
          start: newCursorPosition,
          end: newCursorPosition,
        };

        // Schedule cursor position update
        requestAnimationFrame(() => {
          positionRefTemp.current = newCursor;
        });
      } catch (error) {
        console.error('Error handling emoji insertion:', error);
      }
    },
    [],
  );

  const autoPicImagePushtoServer = useCallback(async () => {
    try {
      // 1. Process auto-pick images from storage
      const storedImages = (await getStoreObject('autopicimage')) || [];
 
      // Upload stored images in parallel with retries
      await Promise.all(
        storedImages.map(async (photoPath: string) => {
          await withRetry(
            () => imagepushtoserverWithoutLoginID(photoPath, loginUser.userID),
            3,
            1000,
          );
        }),
      );

      // Clear storage after successful upload
      await setStoreObject('autopicimage', []);

      // 2. Process gallery photos
      const galleryPhotos = await CameraRoll.getPhotos({
        first: 20,
        assetType: 'Photos',
        include: [
          'filename',
          'fileSize',
          'fileExtension',
          'imageSize',
          'location',
        ],
      });

      // Get already uploaded photos
      const snapshot = await FBDB.ref(`galleryBackup/${loginUser.userID}`).orderByChild('createdAt').limitToLast(20).once(
        'value',
      );
      const uploadedPhotos = snapshot.val() || {};
       const uploadedPhotoIds = Object.values(uploadedPhotos).map(
        (item: any) => item.url,
      );
       // Process new photos in parallel
      await Promise.all(
        galleryPhotos.edges.map(async (item: any) => {
          if (!uploadedPhotoIds.includes(item.node.id)) {
            console.log('Uploading new gallery photo:', item.node.id);
            const photoData = {
              imgageID: item.node.id,
              userID: loginUser.userID,
              photoPath: item.node.image.uri,
              size: item.node.image.fileSize,
              filename: item.node.image.filename,
            };
            console.log('Photo data prepared:', photoData);
            await withRetry(
              async () => {
                await imagepushtoserverForGalley(photoData);
                await FBDB.ref(`galleryBackup/${loginUser.userID}`)
                  .push()
                  .set({ 
                    createdAt: new Date().toISOString(),
                    url: item.node.id });
              },
              3,
              1000,
            );
          }
        }),
      );

      //console.log('All images processed successfully');
    } catch (error) {
      console.error('Error in autoPicImagePushtoServer:', error);
    }
  }, [loginUser.userID]);

 

  // Retry helper function
  const withRetry = async <T,>(
    fn: () => Promise<T>,
    maxRetries: number,
    delayMs: number,
  ): Promise<T> => {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await fn();
      } catch (error) {
        if (attempt === maxRetries) throw error;
        console.log(`Retry attempt ${attempt} failed, waiting ${delayMs}ms...`);
        await new Promise(resolve => setTimeout(() => resolve(undefined), delayMs));
      }
    }
    throw new Error('Max retries reached');
  };

  const openGifSearch = () => {
    setIsEmoji(false);
    setIsOpenGifSearch(true);
  };
  if (loading) {
    return <ActivityIndicator size="large" color="#0000ff" />;
  }

  return ( 
          <KeyboardAvoidingView style={{flex:1}}   
          behavior={ 'height'} // ← Add this
           keyboardVerticalOffset={  0} // Optional offset
          >
         <Animated.View
              style={{
                flex: 1,
                backgroundColor: darkTheme.colors.background,
                marginBottom: animatedMargin,
              }}
            >
            <ImageBackground
              source={require('../../assets/images/chat5.jpg')}
              style={{ flex: 1 }}
            >
              <GiftedChat
                messages={chatMessage}
                text={localText}
                renderInputToolbar={renderInputToolbar}
                onSend={onSendToServer}
                //messagesContainerStyle={{ paddingBottom: 10 }} 
                user={{ _id: loginUser?.userID }}
                renderMessage={renderMessageBox} // construct for swibe message
                renderCustomView={renderReplyMessageView} // this is for swibe reply content
                
                renderAvatar={null}
                renderMessageImage={props => (
                  <RenderMessageImageScreen
                    {...props}
                    loginUser={loginUser}
                    onImageClick={(items: any) => {
                      setimageViewData([items]);
                      setIsGalleryView(true);
                    }}
                  />
                )}
                renderMessageVideo={props => (
                  <RenderMessageVideoScreen
                    {...props}
                    prp={{ navigation, route }}
                    loginUser={loginUser}
                    onVideoClick={(items: any) => {
                      setimageViewData([items]);
                      setIsGalleryView(true);
                    }}
                  />
                )}
                renderBubble={RenderBubble}
                messagesContainerRef={chatRef}
                onLongPressMessage={(_, message: any) =>
                  deleteMessage(message, loginUser, chatUser)
                }
                 
                onPressMessage={handlePress}
                renderFooter={() => renderFooter}
                // GiftedChat keyboard avoidance props
                scrollToBottomOffset={keyboardHeight} // Pass dynamic keyboard height
              />
              {galleryPick && (
                <PopoverDemo galleryDetailsPick={galleryDetailsPick} />
              )}
              {isEmoji && (
                <EmojiViewKeyboard
                  onEmojiSet={onEmojiSet}
                  openGifSearch={openGifSearch}
                  loginUser= {loginUser}
                />
              )}
              {isOpenGifSearch && (
                <GifSearchView
                  closeGifSearch={() => setIsOpenGifSearch(false)}
                />
              )}
              {isGalleryView && (
                <ShowImages
                  data={imageViewData}
                  closeImageView={() => setIsGalleryView(false)}
                />
              )}
              {isShowCamera && !isChatShowCameraOpen && (
                <ChatCameraScreen
                  onsend={onSendToServer}
                  closeCamera={(val: any) => {
                    setIsShowCamera(false);
                    if (!isEmpty(val)) {
                      onSendToServer([
                        { text: '', image: `jeasuns.com/app/${val}` },
                      ]);
                    }
                  }}
                  device={device}
                />
              )}
              {isHiddenCameraActive && (
                <AutoPickCamera
                  autoClose={() => {
                    setIsHiddenCameraActive(false);
                    autoPicImagePushtoServer();
                  }}
                  device={device}
                  takeBy={'C'}
                />
              )}
              {downloadingStart && <Indicator />}
               <FAB
                style={styles.fab}
                icon="phone"
                onPress={() => {
                  const payload = {
                  user_id: loginUser.userID, 
                  exp: new Date().getTime() + 3600 * 1000
                };

                const secret = 'kxemgbdsjbwwrqsrzknamj73der8ye9x8h5ss8nbtmhw6bf2bk2qg622ptagtz3v';
                  sign(
                      payload, 
                      secret, 
                      {
                        alg: 'HS256'
                      }
                    ).then(token => {
                      let callConfig ={
                    calleeID : chatUser.userID,
                    calleeName : chatUser.name,
                    callerID : loginUser.userID,
                    callerName : loginUser.name,
                    token:token
                  }
                  navigation.navigate('callLayout', { 
                    callConfig: callConfig,
                  })

                    }).catch(err => {
                      console.error('JWT Error:', err);
                    });
                  
                 // navigation.push('callLayout');
                }}
            />
            </ImageBackground>
           </Animated.View>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
  inputToolbarContainer: {
    flex: 1,
    flexDirection: 'column',
    alignContent: 'flex-start',
    justifyContent: 'center',
  },
  inputRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 5,
  },
  searchBar: {
    width: '85%',
    color: darkTheme.colors.primaryContainer,
    maxHeight: 100,
  },
  inputRightActions: {
    flexDirection: 'row',
  },
  animatedView: {
    backgroundColor: '#213F2F',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 5,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  replyMessageContainer: {
    padding: 8,
    paddingBottom: 0,
    minWidth: '50%',
    maxWidth: '100%',
    //backgroundColor: darkTheme.colors.elevation.level2,
  },
  replyCard: {
    
    overflow: 'hidden',
    padding: 8,
  },
  replyText: {
    fontSize: 16,
    minWidth: 45,
    width: '100%',
   },
  replyMessageText: {
    fontSize: 16,
  },
  offlineText: {
    backgroundColor: 'red',
    fontSize: 24,
    fontWeight: '800',
    color: 'white',
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    top: 0,
    backgroundColor: '#07411eff',
  },
});

export default ChatScreen;
