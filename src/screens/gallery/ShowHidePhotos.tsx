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
import { ActivityIndicator, MD2Colors } from 'react-native-paper';

const ShowHidePhotos = (props: any) => {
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
  const baseUrls: any = 'https://jeasuns.com/app/php/hidegallery/' ;
   
  useEffect(() => {
    const subscription = AppState.addEventListener('change', handleChange); 
    return () => {
      // Clean up the event listener on unmount
      subscription.remove();
    };
  }, []);

  useEffect(() => {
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
      try {
      
    const response = await axios.get(
      `https://jeasuns.com/app/php/gethidegalley.php?page=${page}`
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
  } catch (error) {
    console.error('Fetch error:', error);
  }
  }, [page]);
  const renderItems = useCallback(
    (prm: any) => {
       var url = baseUrls+ '/' + prm.item.FileName; 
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
                    try {
                        setIsLoading(true)
                       const response = await axios.get(
                      'https://jeasuns.com/app/php/deletehidegallery.php?fileName=' + prm.item.FileName  
                    );  
                    setPage(0)
                     } catch (error) {
                       console.log(error) 
                    }finally{
                        setTimeout(() => {
                             setIsLoading(pre=>!pre)
 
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

            {/* <Image source={{ uri: prm.item.node?.image?.uri }} style={{ height: '100%', width: '100%' }} /> */}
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
                setPage((prevPage: number) => prevPage + 1);  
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
             return  baseUrls + '/' +   ass.FileName;
          })}
          // ref={GalleryRef}
          initialIndex={isSetIndex}
          onIndexChange={newidx => {
            newIndex.current = newidx;
            //console.log('onIndexChange=',photos[newIndex])
            //const response = await axios.get('https://jeasuns.com/app/php/getallimages.php?page=' + page + '&userID=' + userID + '&tableName=' + dbTableName[type]);
          }}
          onSwipeToClose={async () => { 
             const response = await axios.get(
                      'https://jeasuns.com/app/php/deletehidegallery.php?fileName=' +photos[newIndex.current].FileName  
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

export default ShowHidePhotos;

const styles = StyleSheet.create({});


 
