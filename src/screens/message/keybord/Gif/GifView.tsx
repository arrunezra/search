import { StyleSheet, Text, View, TouchableOpacity, Dimensions } from 'react-native'
import React from 'react'
import { FlashList } from '@shopify/flash-list'
import { AppDispatch, RootState } from '../../../../redux/store/store'
import { useSelector, useDispatch } from 'react-redux'
import RenderView from './RenderView'
import { setImageToChat } from '../../../../redux/reducer/gifSlice'
import FastImage from '@d11/react-native-fast-image'
import YStack from '../../../../components/YStack'

const GifView = () => {

  const dispatch = useDispatch<AppDispatch>();
  const gridDataItem = useSelector((state: RootState) => state.gif.gifItems);
 //console.log('gridDataItem==', gridDataItem)
  const { width, height } = Dimensions.get('window');

  const RenderItems = (props: any) => {
    const { index, item } = props;
    return (<View key={'V' + index} style={{ flex: 1, height: width / 3, width: width / 3, padding: 2 }}>
      <TouchableOpacity

        onPress={() => { 
          dispatch(setImageToChat({
            isSend: true,
            url: item.url,
            displayGifImage:item.displayGifImage
          }))
          console.log(item.url); 
        }}
      >
        <FastImage
          style={{ height: '100%', width: '100%', alignSelf: "center" }}
          source={{
            uri: item.url, 
            priority: FastImage.priority.normal,
          }}
          resizeMode={FastImage.resizeMode.cover}
        />
      </TouchableOpacity>
    </View>

    )
  }
  return (
    <YStack flex={1} style={{marginTop:10}}>
      <FlashList
        data={gridDataItem}
        renderItem={RenderItems}
         onEndReachedThreshold={0.9}
        keyExtractor={(item: any) => { 
          return item.id
        }}
        numColumns={3}
        ListEmptyComponent={() => <Text style={{ textAlign: 'center' }}>No GIFs Found</Text>} 
        onEndReached={() => { 
        }}
      />
    </YStack>
  )
}

export default GifView

const styles = StyleSheet.create({})