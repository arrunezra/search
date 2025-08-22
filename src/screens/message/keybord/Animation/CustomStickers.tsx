import { Dimensions, StyleSheet, Text, TouchableOpacity, View, ActivityIndicator } from 'react-native'
import React, { useCallback, useEffect, useState } from 'react'
import { FlashList } from '@shopify/flash-list';
import FastImage from '@d11/react-native-fast-image';
import { AnimationEmoji } from '../../../../services/AnimationURL';
import axios from 'axios';
import { animationEmojiUrl } from '../../../../types/EnvironmentValue';
import { useSelector, useDispatch } from 'react-redux';
import { AppDispatch, RootState } from '../../../../redux/store/store';
import { fetchImages } from '../../../../redux/thunk/animationImage';
import { setImageToChat } from '../../../../redux/reducer/gifSlice';
import YStack from '../../../../components/YStack';

const CustomStickers = (parm: any) => {
    const { commomGifSelected } = parm;
    const [page, setPage] = useState(1);
    const itemsPerPage = 10;
    const dispatch = useDispatch<AppDispatch>();
    const { items, status, error } = useSelector((state: RootState) => state.animation);
    //console.log('Items', items)


    useEffect(() => {
        dispatch(fetchImages({ page: page, pageSize: 10 }));
    }, [dispatch, page]);

    const totalPages = Math.ceil(items.total / itemsPerPage);
    if (status === 'loading') {
        return <ActivityIndicator size="large" />;
    }

    if (status === 'failed') {
        return <Text>Error: {error}</Text>;
    }

    const renderItems = (prm: any) => {
        //console.log('renderItems===', JSON.stringify(prm))
        const { width, height } = Dimensions.get('window');
        //console.log('pram====', prm)
        return (

            <View key={'V' + prm.index} style={{ flex: 1, height: width / 5, width: width / 5, padding: 1 }}>

                <TouchableOpacity activeOpacity={0.9}

                    onPress={() => {

                        dispatch(setImageToChat({
                            isSend: true,
                            url: animationEmojiUrl + prm.item ,
                            displayGifImage:''
                        }))
                    }}
                >
                    <FastImage
                        style={{ height: '100%', width: '100%', alignSelf: "center" }}
                        source={{
                            uri: animationEmojiUrl + prm.item,
                            //headers: { Authorization: 'someAuthToken' },
                            priority: FastImage.priority.normal,
                        }}
                        resizeMode={FastImage.resizeMode.cover}
                    />
                    {/* <Image source={{ uri: prm.item.node?.image?.uri }} style={{ height: '100%', width: '100%' }} /> */}

                </TouchableOpacity>
            </View>


        );
    };
    return (
        <YStack flex={1} style={{marginTop:15}} >

            <FlashList

                numColumns={5}
                keyExtractor={(item: any) => {
                    //console.log('item', item)
                    return item;
                }}
                renderItem={renderItems}
                
                data={items.animations}
                onEndReached={() => {
                    //setPage((prev) => Math.min(prev + 1, totalPages))
                }}
                onEndReachedThreshold={0.8}
            />
        </YStack>
    )
}

export default CustomStickers

const styles = StyleSheet.create({})