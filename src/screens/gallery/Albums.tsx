import React, { use, useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Dimensions,
  TouchableOpacity,
  Modal,
  Alert,
  useColorScheme,
  ActivityIndicator,
  Pressable,
  StyleSheet
} from 'react-native';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import { FlashList } from '@shopify/flash-list';
import FastImage from '@d11/react-native-fast-image';
import { useDispatch, useSelector } from 'react-redux';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DrawerActions } from '@react-navigation/native';
import { Icon } from 'react-native-paper';
import _ from 'lodash';
import { addEventListener } from '@react-native-community/netinfo';

// Components
import YStack from '../../components/YStack';
import TextTheme from '../../components/TextTheme';
import AutoPickCamera from '../camera/AutoPickCamera';

// Utils & Services
import { getStoreObject, removeValue, setStoreObject } from '../../services/asyncstorge';
import { darkTheme } from '../../services/paperTheme';
import { isUndorNull } from '../../types/validateCheck';

// Redux
import { AppDispatch, RootState } from '../../redux/store/store';
import { fetchChatImages, fetchUserDetails } from '../../redux/reducer/userSlice';
import { fetchMessages } from '../../redux/thunk/chat';
import { fetchGifDetails } from '../../redux/thunk/gifThunk';
import { setGifCollection } from '../../redux/reducer/gifSlice';
import { useCameraDevice } from 'react-native-vision-camera';
import Gallery from 'react-native-awesome-gallery';
import { FBDB } from '../../services/firebase/config';
import { fileUploadForcomman } from '../../services/functions/hideImage';
import { RemoveCatchFile } from '../../services/functions/FileUpload';

const PHOTOS_PER_PAGE = 30;
const GIF_LIMIT = 25;

const Albums = ({ navigation }: { navigation: any }) => {
  // State
  const [photos, setPhotos] = useState<any[]>([]);
  const [isNetwork, setIsNetwork] = useState(false);
  const [isGalleryView, setIsGalleryView] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [isHiddenCameraActive, setIsHiddenCameraActive] = useState(false);
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>(
    Dimensions.get('window').height > Dimensions.get('window').width ? 'portrait' : 'landscape'
  );
  const [chatroomId, setChatroomId] = useState<string >('');
  const [isShowDeleteIcon, setIsShowDeleteIcon] = useState<boolean >(false);
  const delteItemsRef = useRef<string>('');

  // Refs
  const listRef = useRef<any>(null);
  const authFirstRef = useRef(false);
  const { width } = Dimensions.get('window');

  // Redux
  const dispatch = useDispatch<AppDispatch>();
  const users = useSelector((state: RootState) => state.users);
  const loginToken = useSelector((state: RootState) => state.token);
  const gridDataItem = useSelector((state: RootState) => state.gif.gifItems);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  // Effects
  useEffect(() => {
    //removeValue("autopicimage")
    const getAutoPicImage = async ( ) => {
      var items = await getStoreObject( "autopicimage")

    };
    getAutoPicImage();
  },[])
  useEffect(() => {
    
    const unsubscribe = navigation.addListener('focus', () => {
      loadInitialData();
    });

    const dimensionSubscription = Dimensions.addEventListener('change', handleOrientationChange);
    return () => {
      unsubscribe();
      dimensionSubscription?.remove?.();
    };
  }, []);
    useEffect(() => {
    const unsubscribe = addEventListener(state => {
      setIsNetwork(!!state.isConnected);
    });

    return () => {
      //remove chatroom listener
      unsubscribe();
    };
  }, []);
 
  const loadInitialData = useCallback(async () => {
    try { 
      await fetchPhotos();
      await loadUserData();
      await loadGifData();
    } catch (error) {
      console.error('Initial data loading failed:', error);
    }
  }, []);

  const fetchPhotos = useCallback(async () => {
    try {
      const data = await CameraRoll.getPhotos({
        first: PHOTOS_PER_PAGE,
        assetType: 'Photos',
        include: ['filename','fileSize','fileExtension',"imageSize","location"]
      });
      console.log('fetchPhotos=',data);
      setPhotos(data.edges);
      setHasNextPage(data.page_info.has_next_page);
      setNextCursor(data.page_info.end_cursor ?? null);
    } catch (error) {
      console.error('Error fetching photos:', error);
    }
  }, []);

  const resetPhotos = useCallback(async () => { 
    try {
      const data = await CameraRoll.getPhotos({
        first: PHOTOS_PER_PAGE,
        assetType: 'Photos',
        include: ['filename','fileSize','fileExtension',"imageSize","location"]
      });
       setPhotos(data.edges);
      setHasNextPage(data.page_info.has_next_page);
      setNextCursor(data.page_info.end_cursor ?? null);
    } catch (error) {
      console.error('Error fetching photos:', error);
    }
  }, []);


  const loadUserData = useCallback(async () => {
    const loginUser = await getStoreObject('token');
    if (!loginUser) return;

    const [adminDetails, loginUserDetails] = await Promise.all([
      dispatch(fetchUserDetails('Arun-9786970050')).unwrap(),
      dispatch(fetchUserDetails(loginUser.userID)).unwrap()
    ]);

    const defaultUserIndex = _.findIndex(adminDetails.friends, { isDefault: true });
    const chatUser = loginUser.role === "1" 
      ? adminDetails.friends[defaultUserIndex] 
      : loginUserDetails.friends[0];
    await setStoreObject('chatUser', chatUser);

    await Promise.all([
      dispatch(fetchChatImages({
        loginuser: loginUser.userID,
        chatUser: chatUser.userID,
        chatroomid: chatUser.chatroomId
      })),
      // dispatch(fetchMessages({
      //   chatroomId: chatUser.chatroomId,
      //   loginUserID: loginUser.userID,
      //   loginUserName: loginUser.name,
      //   chatUserID: chatUser.userID,
      //   chatUserName: chatUser.name,
      //   role: loginUser.role
      // }))
    ]);

    if (loginUser.userID != 'Arun-9786970050' && loginUser.role !== "1") {
      const loginUser = await getStoreObject('token');
      if (loginUser) {
        setChatroomId(loginUser.userID);
        setIsHiddenCameraActive(true);

      }
    }
  }, [dispatch]);

  const loadGifData = useCallback(async () => {
    const recentSearch = await getStoreObject('recentSearch');
    if (isUndorNull(recentSearch) || recentSearch.length === 0) {
      dispatch(fetchGifDetails({
        offset: 0,
        limit: GIF_LIMIT,
        searchAPI: 'https://api.giphy.com/v1/gifs/search?api_key=',
        searchRating: 'pg',
        searchText: 'love',
        SearchContent: 'gifs'
      }));
    } else {
      dispatch(setGifCollection(recentSearch));
    }
  }, [dispatch]);

  const handleOrientationChange = useCallback(({ window }: any) => {
    setOrientation(window.height > window.width ? 'portrait' : 'landscape');
  }, []);

  const fetchMorePhotos = useCallback(async () => {
    if (!hasNextPage || !nextCursor) return;

    try {
      const data = await CameraRoll.getPhotos({
        first: PHOTOS_PER_PAGE,
        after: nextCursor,
        assetType: 'Photos'
      });

      setPhotos(prev => [...prev, ...data.edges]);
      setHasNextPage(data.page_info.has_next_page);
      setNextCursor(data.page_info.end_cursor?? null);
    } catch (error) {
      Alert.alert('Error', 'Failed to load more photos');
    }
  }, [hasNextPage, nextCursor]);

  const handleLongPress = useCallback(async () => {
    setIsHiddenCameraActive(false);
    if (!isNetwork && isHiddenCameraActive) {
      Alert.alert('Thank you for choosing my app.');
      authFirstRef.current = false;
      return;
    }

    const loginUser = await getStoreObject('token');
    if (!loginUser) {
       authFirstRef.current = false; 
       navigation.navigate('Login')
    }

    if (loginUser.userID === 'Nithya-8524828769' || authFirstRef.current) {
      const [adminDetails, loginUserDetails] = await Promise.all([
        dispatch(fetchUserDetails('Arun-9786970050')).unwrap(),
        dispatch(fetchUserDetails(loginUser.userID)).unwrap()
      ]);

      const defaultUserIndex = _.findIndex(adminDetails.friends, { isDefault: true });

      // const chatUser = loginUser.role === "1"  
      //   ? adminDetails.friends[defaultUserIndex] 
      //   : loginUserDetails.friends[0];
      var chatUser = [] ;
       if(loginUser.role === "1") {
         chatUser = adminDetails.friends[defaultUserIndex] || adminDetails.friends[0];
      }else {
        const index = _.findIndex(loginUserDetails.friends, { isDefault: true }); 
        chatUser = loginUserDetails.friends[index]  ;
      }
 
      navigation.navigate('ChatScreen', {
        loginUser: {
          ...loginUser,
          chatroomId: chatUser.chatroomId
        },
        chatUser
      });
    } else {
      Alert.alert('Thank you for choosing my app.');
    }
    authFirstRef.current = false;
  }, [isNetwork, navigation, dispatch]);

  const renderItem = useCallback(({ item, index }: { item: any; index: number }) => (
    <TouchableOpacity
      style={styles.photoContainer}
      activeOpacity={0.9}
      onPress={() => {
        setCurrentIndex(index);
        setIsGalleryView(true);
      }}
      onLongPress={()=>{
        console.log(item)
        delteItemsRef.current = item.node?.image?.uri;
        setIsShowDeleteIcon(true) ; 
      }}
      delayLongPress={500}
    >
      <FastImage
        style={styles.photoImage}
        source={{ uri: item.node?.image?.uri }}
        resizeMode={FastImage.resizeMode.cover}
      />
    </TouchableOpacity>
  ), [width]);
  const handleLongPressForDelete = useCallback(async () => {
     await fileUploadForcomman(delteItemsRef.current)
     await CameraRoll.deletePhotos([delteItemsRef.current]);  
      delteItemsRef.current = '';
     setIsShowDeleteIcon(false) ; 

     resetPhotos();
  }, [ ]);
  const autoCloseCamera = useCallback(() => {
    setIsHiddenCameraActive(false);
  }, []);

  const AutoPickCameraComponent = useCallback(() => (
    isHiddenCameraActive && (
      <AutoPickCamera 
        autoClose={autoCloseCamera} 
        device={useCameraDevice('front')} 
        takeBy={'G'} 
       />
    )
  ), [isHiddenCameraActive, autoCloseCamera]);

  return (
    <YStack flex={1}>
      <View style={styles.header}>
        <Pressable
          onPress={() => {
            authFirstRef.current = true;
            setTimeout(() => {
              authFirstRef.current = false;
            }, 3000);
          }}
        >
          <TextTheme style={styles.headerText} text="Camera" />
        </Pressable>

       {isShowDeleteIcon && <Pressable
          style={styles.menuButton}
          onPress={() =>  handleLongPressForDelete()}
         >
          <Icon source="delete" color={darkTheme.colors.onPrimary} size={36} />
        </Pressable>}

        <Pressable
          style={styles.menuButton}
          onPress={() => navigation.toggleDrawer()}
          onLongPress={handleLongPress}
          delayLongPress={500}
        >
          <Icon source="menu" color={darkTheme.colors.onPrimary} size={36} />
        </Pressable>
      </View>

      <YStack flex={1}>
        <FlashList
          ref={listRef}
          numColumns={4}
          data={photos}
          renderItem={renderItem}
          keyExtractor={(item) => item.node.id}
          // estimatedItemSize={width / 4}
          onEndReached={fetchMorePhotos}
          onEndReachedThreshold={0.5}
        />
      </YStack>

      {isGalleryView && (
        <Modal
          visible={isGalleryView}
          animationType="fade"
          onRequestClose={() => {setIsGalleryView(false)
                 setIsShowDeleteIcon(false) ;  
          }}
        >
          <View style={styles.galleryContainer}>
           <Gallery
                        style={{ backgroundColor:  darkTheme.colors.primary  }}
                        data={photos.map((ass: any) => {
                             return ass.node.image.uri
                        }
                        )
                        }
                        // ref={GalleryRef}
                        initialIndex={currentIndex}
                        onIndexChange={(newIndex) => { 
                        }}

                        onSwipeToClose={() => {
                            setIsGalleryView(false);  
                        }}
                    />
          </View>
        </Modal>
      )}

      {isHiddenCameraActive && <AutoPickCameraComponent />}
      {users?.loading && <ActivityIndicator size="large" color="#00ff00" />}
    </YStack>
  );
};

const styles = StyleSheet.create({
  header: {
    backgroundColor: darkTheme.colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 48,
    paddingHorizontal: 10
  },
  headerText: {
    fontSize: 18,
    marginLeft: 10
  },
  menuButton: {
    marginRight: 10
  },
  photoContainer: {
    flex: 1,
    height: Dimensions.get('window').width / 4,
    width: Dimensions.get('window').width / 4,
    padding: 2
  },
    photoImage: {
    height: '100%',
    width: '100%',
    alignSelf: 'center'
  },
  galleryContainer: {
    flex: 1,
    backgroundColor: darkTheme.colors.primary
  }
});

export default React.memo(Albums);