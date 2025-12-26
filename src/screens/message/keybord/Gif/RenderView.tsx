import { View, Text, TouchableOpacity, Image, Dimensions } from 'react-native'
import React, { memo } from 'react'
import _ from 'lodash';
import FastImage from '@d11/react-native-fast-image'
import { setStoreObject } from '../../../../services/asyncstorge';
import { setImageToChat } from '../../../../redux/reducer/gifSlice';

const RenderView = (props: any) => {
    const { index, item, recentSelecetedItem, selectedItems, commomGifSelected, giftChatProps, dispatch } = props;
    const { width, height } = Dimensions.get('window');
    //const { items } = recentSelecetedItem;
    //console.log('props===', props);
    return (<View key={'V' + index} style={{ flex: 1, height: width / 3, width: width / 3, padding: 2 }}>

        <TouchableOpacity

            onPress={() => {
                //selectedItems(item);

                // const index = _.findIndex(items, ['id', item.id]);
                // if (index != -1) {
                //     items[index].sentDate = new Date();
                // } else {
                //     items.push(item);
                // }
                dispatch(setImageToChat({
                    isSend: true,
                    url: item.url,
                    displayGifImage: ''
                }))
                //commomGifSelected(item);
                //setStoreObject('recentSeleceted', items);
            }}
        >
            <FastImage
                style={{ height: '100%', width: '100%', alignSelf: "center" }}
                source={{
                    uri: item.url,
                    //headers: { Authorization: 'someAuthToken' },
                    priority: FastImage.priority.normal,
                }}
                resizeMode={FastImage.resizeMode.cover}
            />
        </TouchableOpacity>
    </View>

    )
}

export default memo(RenderView)