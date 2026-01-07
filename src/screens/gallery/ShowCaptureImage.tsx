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
import { ActivityIndicator, Button, Icon } from 'react-native-paper';
import { darkTheme } from '../../services/paperTheme';

const ShowCaptureImage = (props: any) => {
  const { navigation, route } = props;
  const { type, userID } = route?.params;
  //console.log('Show capture Image=', props) 

  const { width, height } = Dimensions.get('window');
  
  const colorScheme = useColorScheme();
 
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [selectionMode, setSelectionMode] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(colorScheme === 'dark');
  const [totalPage, setTotalPage] = useState(1);
  const [currentPage, setCurreentPage] = useState(0);
  const [appState, setAppState] = useState(AppState.currentState);
  const [isGalleryView, setIsGalleryView] = useState(false);
  const [isSetIndex, setIsSetIndex] = useState(1);
  const [photos, setPhotos] = useState<any>([]);
  const [page, setPage] = useState<any>(1);
  const [isLoading, setIsLoading] = useState<boolean>(false);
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

   useEffect(() => {
    //console.log(page)
     if (page >= 0) {
      fetchNewDate();
    }
  }, [page,fetchNewDate]);


  // Toggle item selection
const toggleSelection = (fileId: string) => {
  setSelectedItems(prev => {
    const newSet = new Set(prev);
    if (newSet.has(fileId)) {
      newSet.delete(fileId);
      // Exit selection mode if no items selected
      if (newSet.size === 0) {
        setSelectionMode(false);
      }
    } else {
      newSet.add(fileId);
    }
    return newSet;
  });
};

// Clear all selections
const clearSelection = () => {
  setSelectedItems(new Set());
  setSelectionMode(false);
};



const RenderSelectionHeader = () => (
  <View style={{
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 10,
    backgroundColor: '#f0f0f0'
  }}>
    <TouchableOpacity onPress={clearSelection}>
      <Icon source="close-circle" color={darkTheme.colors.onPrimary} size={36} /> 
    </TouchableOpacity>
    
    <Text style={{ fontSize: 16, fontWeight: 'bold' }}>
      {selectedItems.size} selected
    </Text>

    <TouchableOpacity 
      onPress={getFileInformation}
      disabled={selectedItems.size === 0}
    >
      <Icon source="information-outline" color={darkTheme.colors.onPrimary} size={36} /> 
    </TouchableOpacity>


    <TouchableOpacity 
      onPress={deleteSelectedItems}
      disabled={selectedItems.size === 0}
    >
      <Icon source="delete" color={darkTheme.colors.onPrimary} size={36} /> 
    </TouchableOpacity>



  </View>
);

const getFileInformation = async()=>{
    if (selectedItems.size === 0) return;
   const selectedFileNames = photos
      .filter((photo:any) => selectedItems.has(photo.FileID))
      .map((photo:any) => photo.CreatedDate)
      .join(',');
       Alert.alert('File Information', `Created Dates: ${selectedFileNames}`);

}
// Delete selected items
const deleteSelectedItems = async () => {
  if (selectedItems.size === 0) return;
  
  setIsLoading(true);
  try {
    // Create comma-separated list of file names
    const selectedFileNames = photos
      .filter((photo:any) => selectedItems.has(photo.FileID))
      .map((photo:any) => photo.FileName)
      .join(',');
    
    const response = await axios.get(
      `https://jeasuns.com/app/php/deleteallimages.php?fileName=${selectedFileNames}&userID=${userID}&type=${type}`,
    );
    
    if (response.data.status === 1) {
              // Success - show detailed result if needed
              Alert.alert(
                'Success', 
                `Deleted ${response.data.data.files_deleted.length} file(s)`
              );
              
              // Remove deleted items from local state
              const deletedFileIds = photos
                .filter((photo:any) => 
                  response.data.data.files_deleted.includes(photo.FileName) ||
                  response.data.data.db_deleted.includes(photo.FileName)
                )
                .map((photo:any) => photo.FileID);
              
              // Update local state
              setPhotos((prev:any) => prev.filter((photo:any) => 
                !deletedFileIds.includes(photo.FileID)
              ));
            } else {
              Alert.alert('Error', response.data.msg || 'Failed to delete files');
            }

    // Clear selection and refresh data
    clearSelection();
    setPage(0); // Refresh data
    
  } catch (error) {
    console.error('Delete error:', error);
    Alert.alert('Error', 'Failed to delete selected items');
  } finally {
    setTimeout(() => {
      setIsLoading(false);
    }, 500);
  }
};

  const renderItems = useCallback(
  (prm: any) => {
    var url = baseUrls[type] || '';
    url =
      type === 'chat'
        ? `file://${RNFS.CachesDirectoryPath}/Arun-9786970050/` +
          prm.item.FileName
        : url + userID + '/' + prm.item.FileName;

    const isSelected = selectedItems.has(prm.item.FileID);

    return (
      <View
        key={'V' + prm.index}
        style={{ flex: 1, height: width / 4, width: width / 4, padding: 1 }}
      >
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => {
            if (selectionMode) {
              // Toggle selection
              toggleSelection(prm.item.FileID);
            } else {
              // Original behavior - open gallery
              setIsSetIndex(parseInt(prm.index));
              setIsGalleryView(true);
            }
          }}
          delayLongPress={500}
          onLongPress={() => {
            if (!selectionMode) {
              // Enter selection mode and select this item
              setSelectionMode(true);
              toggleSelection(prm.item.FileID);
            }
          }}
        >
          <FastImage
            style={{ 
              height: '100%', 
              width: '100%', 
              alignSelf: 'center',
              opacity: isSelected ? 0.7 : 1
            }}
            source={{
              uri: url,
              priority: FastImage.priority.normal,
            }}
            resizeMode={FastImage.resizeMode.cover}
          />
          
          {/* Selection Checkbox */}
          {selectionMode && (
            <View style={{
              position: 'absolute',
              top: 5,
              right: 5,
              width: 24,
              height: 24,
              borderRadius: 12,
              backgroundColor: isSelected ? '#007AFF' : 'rgba(255,255,255,0.7)',
              justifyContent: 'center',
              alignItems: 'center',
              borderWidth: 2,
              borderColor: 'white'
            }}>
              {isSelected && (
                <Text style={{ color: 'white', fontSize: 14, fontWeight: 'bold' }}>✓</Text>
              )}
            </View>
          )} 
        </TouchableOpacity>
      </View>
    );
  },
  [photos, selectedItems, selectionMode],
  );
  return (
    <YStack>
      {selectionMode &&<RenderSelectionHeader/>}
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
          extraData={[selectedItems, selectionMode]}
          ListEmptyComponent={() => (
            <YStack flex={1}>
              <TextTheme
                style={{ color: 'white' }}
                text={'No record Found....'}
              />
            </YStack>
          )}
        />
        {  isLoading && (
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
                animating={true} 
                size="large"
                color="green"
              />
            </View>
          )}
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
