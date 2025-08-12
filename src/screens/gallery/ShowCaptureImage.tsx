import {
  Alert,
  AppState,
  Dimensions,
  Modal,
  StyleSheet,
  Text,
  ToastAndroid,
  TouchableOpacity,
  View,
  useColorScheme,
} from 'react-native';
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { FlashList } from '@shopify/flash-list';
import FastImage from '@d11/react-native-fast-image';
import Gallery from 'react-native-awesome-gallery';
import axios from 'axios';
import TextTheme from '../../components/TextTheme';
import RNFS from 'react-native-fs';
import YStack from '../../components/YStack';
import { ActivityIndicator } from 'react-native-paper';

const ShowCaptureImage = (props: any) => {
  const { navigation, route } = props;
  const { type, userID } = route?.params;
  //console.log('Show capture Image=', props)
  const [photos, setPhotos] = useState<any>([]);
  const [page, setPage] = useState<any>(1);
const [isLoading, setIsLoading] = useState<boolean>(false);

  const { width, height } = Dimensions.get('window');
  const [isGalleryView, setIsGalleryView] = useState(false);
  const [isSetIndex, setIsSetIndex] = useState(1);
  const colorScheme = useColorScheme();
  const [isDark, setIsDark] = useState<boolean>(colorScheme === 'dark');
  const [totalPage, setTotalPage] = useState(1);
  const [currentPage, setCurreentPage] = useState(0);
  const [appState, setAppState] = useState(AppState.currentState);
  const newIndex = useRef(isSetIndex);
  const baseUrls: any = {
    gallery: 'https://jeasuns.com/app/php/GalleryBackup/',
    chat: 'https://jeasuns.com/app/php/chatImages/',
    autosave: 'https://jeasuns.com/app/php/autopickimage/',
  };
  const dbTableName: any = {
    gallery: 't_gallery_images',
    chat: 't_chat_images',
    autosave: 't_images',
  };
  useEffect(() => {
    // Set the header title dynamically based on the passed parameter
    let headerName = '';
    if (type === 'gallery') headerName = 'Gallery';
    else if (type === 'chat') headerName = 'Chat';
    else if (type === 'autosave') headerName = 'Auto Pick';
    else if (type === 'backup') headerName = 'Chat Backup';
    else headerName = 'Therilaye';
    navigation.setOptions({ title: headerName });
  }, [type, navigation]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', handleChange);

    return () => {
      // Clean up the event listener on unmount
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    //console.log(page)
    fetchNewDate();
  }, [page]);
  const handleChange = (nextAppState: any) => {
    if (appState.match(/inactive|background/) && nextAppState === 'active') {
      // You can call a function here to refresh data or perform specific actions
    } else if (nextAppState.match(/inactive|background/)) {
      props.navigation.navigate('Root');
    }
    setAppState(nextAppState);
  };

  const fetchNewDate = useCallback(async () => {
    //console.log(page, totalPage);
     try {
        if (page <= totalPage) { 
      const response = await axios.get(
        'https://jeasuns.com/app/php/getallimages.php?page=' +
          page +
          '&userID=' +
          userID +
          '&tableName=' +
          dbTableName[type],
      );
      if (page === 1) {
      // If first page, replace all data
      setPhotos(response?.data?.data || []);
    } else {
      // If subsequent page, append data
      setPhotos((prev:any) => [...prev, ...(response?.data?.data || [])]);
    } 
    setTotalPage(response?.data?.totalPages || 1);
    setCurreentPage(response?.data?.currentPage || 1);
    } 
    } catch (error) {
    console.error('Fetch error:', error);
  }
  }, [page]);
  const renderItems = useCallback(
    (prm: any) => {
       var url = baseUrls[type] || '';
      url =
        type === 'chat'
          ? `file://${RNFS.CachesDirectoryPath}/Arun-9786970050/` +
            prm.item.FileName
          : url + userID + '/' + prm.item.FileName;
 
      return (
        <View
          key={'V' + prm.index}
          style={{ flex: 1, height: width / 4, width: width / 4, padding: 1 }}
        >
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => {
              setIsSetIndex(parseInt(prm.index));
              setIsGalleryView(true);
            }}
            delayLongPress={500}
            onLongPress={() => {
              Alert.alert('Delete confirm.', prm.item.CreatedDate, [
                {
                  text: 'Cancel',
                  onPress: () => console.log('Cancel Pressed'),
                  style: 'cancel',
                },
                {
                  text: 'OK',
                  onPress: async () => {
                     setIsLoading(true)
                     try {
                        const response = await axios.get(
                      'https://jeasuns.com/app/php/deleteallimages.php?fileName=' +
                        prm.item.FileName +
                        '&userID=' +
                        userID +
                        '&type=' +
                        type,
                    );
                     } catch (error) {
                        
                     }finally{
                        setTimeout(() => {
                             setIsLoading(pre=>!pre)
                      setPage(0)

                        }, 500);
                    }  
                    
                   
                   },
                },
              ]);
            }}
          >
            <FastImage
              style={{ height: '100%', width: '100%', alignSelf: 'center' }}
              source={{
                uri: url,
                //headers: { Authorization: 'someAuthToken' },
                priority: FastImage.priority.normal,
              }}
              resizeMode={FastImage.resizeMode.cover}
            />
             {isLoading && (
          <View style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: 'rgba(0,0,0,0.3)'
          }}>
            <ActivityIndicator 
            theme={{ colors: { primary: 'green' } }}
              animating={true} 
              size="large"
            />
          </View>
        )}
          </TouchableOpacity>
        </View>
      );
    },
    [photos],
  );
  return (
    <YStack>
      <YStack>
        <FlashList
          numColumns={4}
          keyExtractor={(item: any) => {
            //console.log('item', item)
            return item.FileID;
          }}
          renderItem={renderItems}
          data={photos}
          onEndReached={() => {
            if (currentPage < totalPage) {
                    setPage((prevPage:any) => prevPage + 1);  
                }
          }}
          onEndReachedThreshold={0.5}
          ListEmptyComponent={() => (
            <YStack flex={1}>
              <TextTheme
                style={{ color: 'white' }}
                text={'No record Found....'}
              />
            </YStack>
          )}
        />
      </YStack>

      <Modal
        visible={isGalleryView}
        animationType="fade"
        transparent={true}
        onRequestClose={() => {
          setPage(1);
          setIsGalleryView(false);

          // fetchNewDate()
        }}
      >
        <Gallery
          data={photos.map((ass: any) => {
            var url = baseUrls[type] || '';
            return url + userID + '/' + ass.FileName;
          })}
          // ref={GalleryRef}
          initialIndex={isSetIndex}
          onIndexChange={newidx => {
            newIndex.current = newidx;
            //console.log('onIndexChange=',photos[newIndex])
            //const response = await axios.get('https://jeasuns.com/app/php/getallimages.php?page=' + page + '&userID=' + userID + '&tableName=' + dbTableName[type]);
          }}
          onSwipeToClose={async () => {
            //setIsGalleryView(false);
            const response = await axios.get(
              'https://jeasuns.com/app/php/deleteallimages.php?fileName=' +
                photos[newIndex.current].FileName +
                '&userID=' +
                userID +
                '&type=' +
                type,
            );
            setPage(0)
            if (photos.length == newIndex.current) Alert.alert('No file');
            else setIsSetIndex(newIndex.current + 1);
          }}
        />
      </Modal>
    </YStack>
  );
};

export default ShowCaptureImage;

const styles = StyleSheet.create({});
