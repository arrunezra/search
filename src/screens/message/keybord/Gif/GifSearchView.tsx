import {
  StyleSheet,
  Text,
  View,
  Modal,
  Animated,
  Dimensions,
  PanResponder,
  TouchableOpacity,
  Keyboard,
} from 'react-native';
import React, { useState, memo, useEffect, useCallback, useRef } from 'react';
import _, { isEmpty } from 'lodash';
import axios from 'axios';
import FastImage from '@d11/react-native-fast-image';
import { FlashList } from '@shopify/flash-list';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../../../redux/store/store';
import {
  getStoreObject,
  setStoreObject,
} from '../../../../services/asyncstorge';
import {
  getSearchGIFItem,
  setImageToChat,
  setSearchGIF,
} from '../../../../redux/reducer/gifSlice';
import { fetchGifDetails } from '../../../../redux/thunk/gifThunk';
import TextTheme from '../../../../components/TextTheme';
import YStack from '../../../../components/YStack';
import XStack from '../../../../components/XStack';
import { Button, Icon, IconButton } from 'react-native-paper';
import PTextBox from '../../../../components/PaperTextBox';
import { darkTheme, lightTheme } from '../../../../services/paperTheme';
import PaperBtn from '../../../../components/PaperBtn';
import { isUndorNull } from '../../../../types/validateCheck';
const GifSearchView = (prop: any) => {
  const { closeGifSearch, commomGifSelected, initalData } = prop;
  const dispatch = useDispatch<AppDispatch>();
  const gridDataItem: any = useSelector((state: RootState) => state.gif);
  const flashListRef = useRef<any>(null); // Reference for FlashList

  const { width, height } = Dimensions.get('window');
  const [tempCollection, settempCollection] = useState<any>([]);
  const [tempSearch, setTempSearch] = useState<any>('');
  const [ratingModel, setratingModel] = useState<boolean>(false);
  const [selectedValue, setSelectedValue] = useState('option1');
  const [ratingColore, setRatingColore] = useState('pg');
  const [isEndReached, setisEndReached] = useState(false);
  const [token, setToken] = useState<any>();

  const loadGifFiles = async (param: any) => {
    debugger
    const adminDetails: any = await dispatch(
      fetchGifDetails({
        offset: param.offset,
        limit: param.limit,
        searchAPI: param.searchAPI,
        searchRating: param.searchRating || "pg-13",
        searchText: param.searchText,
        SearchContent: param.SearchContent,
      }),
    );
    settempCollection(adminDetails.payload);
    if (param.SearchContent == 'gifs')
      setStoreObject('recentSearch', adminDetails.payload);
  };
  useEffect(() => {
    if (gridDataItem?.gifItems) settempCollection(gridDataItem?.gifItems);
    else {
      dispatch(
        fetchGifDetails({
          offset: 0,
          limit: 25,
          searchAPI: 'https://api.giphy.com/v1/gifs/search?api_key=',
          searchRating: 'pg',
          searchText: 'trends',
          SearchContent: 'gifs',
        }),
      );
    }
    
    const fetchToken = async () => {
      var token = await getStoreObject('token')
       if (!isUndorNull(token)) {
        setToken(token) 
      }
    }
    fetchToken();       
               
             
  }, []);

  const loadNewData = useCallback(async (param: any) => {
    //console.log('loadNewData', param)
    const adminDetails: any = await dispatch(
      fetchGifDetails({
        offset: param.offset,
        limit: param.limit,
        searchAPI: param.searchAPI,
        searchRating: param.searchRating,
        searchText: param.searchText,
        SearchContent: param.SearchContent,
      }),
    );
    console.log('getValue', tempCollection);
    console.log('adminDetails.payload', adminDetails.payload);
    settempCollection((prevItems: any) => {
      //console.log('befor join', [...prevItems, ...getValue])

      return [...prevItems, ...adminDetails.payload];
    });
    // settempCollection((prevItems: any) => {
    //     //console.log('befor join', [...prevItems, ...getValue])

    //     return _.uniqBy([...prevItems, ...adminDetails.payload], 'id')
    // })
    setisEndReached(false);
  }, []);
  const translateY = useState(new Animated.Value(0))[0];

  const panResponder = PanResponder.create({
    onMoveShouldSetPanResponder: (evt, gestureState) => {
      return Math.abs(gestureState.dy) > 10; // Allow dragging if moved more than 10 pixels
    },
    onPanResponderMove: Animated.event([null, { dy: translateY }], {
      useNativeDriver: false,
    }),
    onPanResponderRelease: (evt, gestureState) => {
      if (gestureState.dy > 100) {
        // If dragged down more than 100 pixels, close the modal
        Animated.timing(translateY, {
          toValue: 500, // Move out of the screen
          duration: 300,
          useNativeDriver: true,
        }).start(() => {
          closeGifSearch();
          // setModalVisible(false);
        });
      } else {
        // Otherwise, return the modal to its original position
        Animated.spring(translateY, {
          toValue: 0,
          friction: 5,
          tension: 100,
          useNativeDriver: true,
        }).start();
      }
    },
  });
  const handleToggle = (value: any) => {
    // Toggle the state (for single selection, set the value or reset it)
    setSelectedValue(value);
  };
  const handleRatingToggle = (value: any) => {
    // Toggle the state (for single selection, set the value or reset it)
    setRatingColore(prevValue => (prevValue === value ? null : value));
    setratingModel(false);
  };
  const rathingUpdate = (props: any) => {
    handleRatingToggle(props); 
    const updatedGridDataItem = {
    ...gridDataItem,
    search: {
      ...gridDataItem.search,
      searchRating: props
    }
  };
  
  dispatch(setSearchGIF(updatedGridDataItem.search));
  loadGifFiles(updatedGridDataItem.search);

  };
  const renderDatas = useCallback((props: any) => {
    const { index, item } = props;
    return (
        <View
           key={'V' + index}
          style={{ flex: 1, height:item.width /2, width: width / 3, paddingHorizontal: 5,paddingVertical:2,overflow: 'hidden' }}
        >
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => {
               dispatch(
              setImageToChat({
                isSend: true,
                url: item.url,
                displayGifImage:item.displayGifImage
              }),
            );
            closeGifSearch();
            }}
          >
            <FastImage
              style={{ height: '100%', width: '100%', alignSelf: 'center',overflow: 'hidden' }}
              source={{
                uri: item.url, 
                priority: FastImage.priority.normal,
              }}
              resizeMode={FastImage.resizeMode.cover}
            />
            {/* <Image source={{ uri: prm.item.node?.image?.uri }} style={{ height: '100%', width: '100%' }} /> */}
          </TouchableOpacity>
        </View>

       
    );
  }, []);


  
  return (
       <Modal
         transparent={true}
        animationType="slide"
        visible={true}
        onRequestClose={() => {
          //setModalVisible(false);
          closeGifSearch();
        }}
      >
        <View style={styles.modalBackground}>
          <Animated.View
            style={[styles.modalContainer, { transform: [{ translateY }]}]}
            {...panResponder.panHandlers}
          >
            <View  style={{  flexDirection:'row',justifyContent:'space-evenly', alignContent:'space-evenly',alignItems:'center',marginTop:5,padding:5   }}>
              <PTextBox
                style={{ width:'75%'   }}
                placeholder={'Search hear...'}
                value={tempSearch}
                onChangeText={(val: any) => setTempSearch(val)}
              />
               <IconButton
                contentStyle={{ backgroundColor: darkTheme.colors.primaryContainer }}
                icon={() => <Icon source="image-search" size={36} />}
                size={32}
                iconColor={ darkTheme.colors.onPrimary} 
                onPress={() => {
                   const updatedSearch = {
                    ...gridDataItem.search,
                    searchText: tempSearch,
                    offset: 0,
                  }; 
                  dispatch(setSearchGIF(updatedSearch));
                  loadGifFiles(updatedSearch);
                  Keyboard.dismiss();
                }}
              />
             
            </View>
          
            <FlashList
              data={tempCollection}
              ref={flashListRef}
              renderItem={(props: any) => {
                return renderDatas(props);
              }}
              onEndReachedThreshold={0.9}
              keyExtractor={(item: any, index: any) => {
                 return item.url;
              }}
              masonry
              numColumns={3}
              ListEmptyComponent={() => <Text>No record found</Text>}
              onEndReached={() => {
                  setisEndReached(true);
              }}
              ListFooterComponent={() => {
                if (gridDataItem?.loading == true)
                  return <Icon source="loading" size={20} />;
                else if (isEndReached == true)
                  return (
                    <TouchableOpacity
                      onPress={() => {
                        if (!isEmpty(gridDataItem?.search)) {
                          let count = tempCollection?.length || 0;
                          count = count + 25; 
                          const updatedSearch = {
                            ...gridDataItem.search,
                            //offset: gridDataItem.search.offset + 25,
                            offset: count, 
                          };
                          //console.log('updatedSearch', updatedSearch);
                          loadNewData(updatedSearch);
                          dispatch(setSearchGIF(updatedSearch));
                        }
                      }}
                    >
                      <TextTheme
                        fontSize={18}
                        style={{ textAlign: 'center', fontWeight: 'bold',color:darkTheme.colors.onSurface }}
                        text={'Click me load more...'}
                      ></TextTheme>
                    </TouchableOpacity>
                  );
                else return null;
              }}
            />

            {ratingModel && (
              <YStack style={{ alignItems: 'center',backgroundColor:'#4c946e',justifyContent:'center',alignContent:'center' }}>
                <View style={{flex:1,flexDirection:'row', justifyContent:'center', alignItems: 'flex-start',gap:'20'}}  >
                  <TouchableOpacity
                    onPress={() => {
                      rathingUpdate('pg');
                    }}
                    style={{
                      backgroundColor:
                        ratingColore === 'pg'
                         ? darkTheme.colors.primary
                          : lightTheme.colors.secondary,
                    }}
                  >
                    <Icon source="signal-cellular-1" size={48} color='#025e1f'/>

                    {/* <SignalLow size={'$5'} bg={ratingColore === 'pg' ? '$borderColor' as any : '$backgroundColor'} /> */}
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => {
                      rathingUpdate('pg-13');
                    }}
                    style={{
                      backgroundColor:
                        ratingColore === 'pg-13'
                         ? darkTheme.colors.primary
                          : lightTheme.colors.secondary,
                    }}
                  >
                    <Icon source="signal-cellular-2" size={48} color='#025e1f' />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => {
                      rathingUpdate('r');
                    }}
                    style={{
                      backgroundColor:
                        ratingColore === 'r'
                          ? darkTheme.colors.primary
                          : lightTheme.colors.secondary,
                    }}
                  >
                    <Icon source="signal-cellular-3" size={48} color='#025e1f' />
                  </TouchableOpacity>
                </View>
              </YStack>
            )}

              <View
                style={{  flexDirection:'column',  alignContent:'center',alignItems:'center'}} 
              >
              <View 
                style={{ borderRadius: 50,flexDirection:'row',  alignContent:'center',alignItems:'center',gap:10  }} 
              >  
              <IconButton
                  icon= {()=>{
                   return <Icon source="file-gif-box"
                                    color={selectedValue === 'option1'
                        ? lightTheme.colors.onSurface
                        : darkTheme.colors.onSurface }
                                    size={32}
                              />
                  }}
                 // iconColor={darkTheme.colors.background}
                  size={32}
                  onPress={() =>  {
                    handleToggle('option1');
                    setratingModel(false);
                    const updatedSearch = {
                      ...gridDataItem.search,
                      searchAPI:
                        'https://api.giphy.com/v1/gifs/search?api_key=',
                      SearchContent: 'gifs',
                      offset: 0,
                    };

                    dispatch(setSearchGIF(updatedSearch));
                    loadGifFiles(updatedSearch);
                    flashListRef.current?.scrollToIndex({
                      index: 0,
                      animated: true,
                    });
                  
                  }}
                  style={{
                    backgroundColor:
                      selectedValue === 'option1'
                        ? darkTheme.colors.onSurface
                        : lightTheme.colors.onSurface,
                  }}
                /> 
                 
              
              <IconButton
                  icon= {()=>{
                   return <Icon source="sticker-emoji"
                                    color={selectedValue === 'option2'
                        ? lightTheme.colors.onSurface
                        : darkTheme.colors.onSurface }
                                    size={32}
                              />
                  }}
                 // iconColor={darkTheme.colors.background}
                  size={32}
                  onPress={() =>  {
                   handleToggle('option2');
                    setratingModel(false);

                    const updatedSearch = {
                      ...gridDataItem.search,
                      searchAPI:
                        'https://api.giphy.com/v1/stickers/search?api_key=',
                      SearchContent: 'stickers',
                      offset: 0,
                    };

                    dispatch(setSearchGIF(updatedSearch));
                    loadGifFiles(updatedSearch);
                    flashListRef.current?.scrollToIndex({
                      index: 0,
                      animated: true,
                    });
                  
                  }}
                  style={{
                    backgroundColor:
                      selectedValue === 'option2'
                        ? darkTheme.colors.onSurface
                        : lightTheme.colors.onSurface,
                  }}
                /> 


              <IconButton
                  icon= {()=>{
                   return <Icon source="emoticon-happy-outline"
                                    color={selectedValue === 'option3'
                        ? lightTheme.colors.onSurface
                        : darkTheme.colors.onSurface }
                                    size={32}
                              />
                  }}
                 // iconColor={darkTheme.colors.background}
                  size={32}
                  onPress={() =>  {
                    handleToggle('option3');
                    setratingModel(false);
                    const updatedSearch = {
                      ...gridDataItem.search,
                      searchAPI: 'https://api.giphy.com/v2/emoji?api_key=',
                      SearchContent: 'stickers',
                      offset: 0,
                    };
                    dispatch(setSearchGIF(updatedSearch));
                    loadGifFiles(updatedSearch);
                    flashListRef.current?.scrollToIndex({
                      index: 0,
                      animated: true,
                    });
                  
                  }}
                  style={{
                    backgroundColor:
                      selectedValue === 'option3'
                        ? darkTheme.colors.onSurface
                        : lightTheme.colors.onSurface,
                  }}
                /> 
                
                
               {token?.role == "1" && <IconButton
                  icon= {()=>{
                   return <Icon source="filter"
                                    color={selectedValue === 'option4'
                        ? lightTheme.colors.onSurface
                        : darkTheme.colors.onSurface }
                                    size={32}
                              />
                  }}
                 // iconColor={darkTheme.colors.background}
                  size={32}
                  onPress={() =>  {handleToggle('option4');
                    setratingModel(true);}}
                  style={{
                    backgroundColor:
                      selectedValue === 'option4'
                        ? darkTheme.colors.onSurface
                        : lightTheme.colors.onSurface,
                  }}
                />
                } 
                
              </View>
             </View>
          </Animated.View>
        </View>
      </Modal>
   );
};

export default memo(GifSearchView);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBackground: {
    flex: 1,
    //backgroundColor: 'rgba(0, 0, 0, 0.5)', // Slightly darken background
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingLeft:10,
    paddingRight:10,
    paddingTop:10
  },
  modalContainer: {
    width: '100%',
    height: '90%',
    backgroundColor: '#2E6F4D', // Change back to white for better visibility
    //padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    elevation: 5, // Optional: add shadow effect for Android
  },
  modalText: {
    marginBottom: 20,
    fontSize: 18,
  },
  closeButton: {
    backgroundColor: 'blue',
    padding: 10,
    borderRadius: 5,
  },
  closeButtonText: {
    color: 'red',
  },
});
