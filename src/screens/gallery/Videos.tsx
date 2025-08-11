import { View, Text, Pressable, LayoutAnimation, TouchableOpacity, Image, Dimensions, Alert, Modal, StyleSheet, Button, useColorScheme } from 'react-native'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { FlashList } from '@shopify/flash-list'
import { CameraRoll } from '@react-native-camera-roll/camera-roll'
import FastImage from '@d11/react-native-fast-image'
import { useIsAdmin } from '../../services/commonData'
import { getStoreObject } from '../../services/asyncstorge'
import YStack from '../../components/YStack'
import { darkTheme, lightTheme } from '../../services/paperTheme'
import { Avatar } from 'react-native-paper'
import TextTheme from '../../components/TextTheme'


const Videos = (props: any) => {
    const [phto, setPhotos] = useState<any>([])
 
    const { width, height } = Dimensions.get('window');
    const [nextCursor, setNextCursor] = useState<any>("50");
    const [hasNextPage, setHasNextPage] = useState<boolean>(false) 

    const list = useRef<any>(null);
    const colorScheme = useColorScheme();
    const isDark = colorScheme === 'dark';
    const [orientation, setOrientation] = useState(Dimensions.get('window').height > Dimensions.get('window').width ? 'portrait' : 'landscape');
    useEffect(() => {
        const onChange = ({ window }: any) => {
            const newOrientation = window.height > window.width ? 'portrait' : 'landscape';
            setOrientation(newOrientation);
        };
        // console.log('orientation===', orientation);
        const orientationEventListener = Dimensions.addEventListener('change', onChange);
        return () => orientationEventListener.remove();
    }, [width]);
    const onGetFirstFile = useMemo(() => () => {
        //console.log('useMemo')

        CameraRoll.getPhotos({
            first: 50, // Number of images to fetch initially
            assetType: 'Videos', // Specify 'Photos' or 'Videos'
        }).then((data) => {
            const { edges, page_info } = data;


            const photos = edges.map((edge) => edge.node.image);
            setHasNextPage(page_info.has_next_page);
            setPhotos(edges);
        });


    }, []);
    useEffect(() => {
        //console.log('1', 'initilaLoad===', initilaLoad)
        onGetFirstFile()
    }, [])
    const fetchNewDate = () => {
        //console.log('fetchNewDate', hasNextPage)
        if (hasNextPage) {
            // Fetch more images
            //console.log('phto', JSON.stringify(phto));
            CameraRoll.getPhotos({
                first: 50,
                after: nextCursor, // Start from the last image
                assetType: 'Videos',
            }).then((data) => {
                const { edges, page_info } = data;
                //const newPhotos = edges.map((edge) => edge.node.image);
                //console.log('newPhotos', JSON.stringify(edges));
                //console.log('page_info', page_info);
                setNextCursor(page_info.end_cursor);

                setHasNextPage(page_info.has_next_page);
                setPhotos([...phto, ...edges]);
            });
        }
    }

    const onPressHandler = useMemo(() => async (parm: any) => {
        //console.log('parm==', parm)
         props.navigation.navigate('Vplayer', {
            uri: parm
        });
 
    }, []);

    const renderItems = useCallback((prm: any) => {
        //console.log('renderItems===', JSON.stringify(prm))
        // console.log('renderItems'); 
        return (
            <View key={'V' + prm.index} style={{ flex: 1, height: width / 4, width: width / 4, padding: 1 }}>

                <TouchableOpacity activeOpacity={0.9}

                    onPress={() => {
                        //Alert.alert('Open ')
                        // removeItem(prm.item.node.Id);
                        onPressHandler(prm.item.node.image.uri)
                        // console.log('props', props)
                        // props.navigation.
                    }}
                >
                    <View style={{ alignItems: 'center' }}  >

                        <FastImage
                            style={{ height: '100%', width: '100%', alignSelf: "center" }}
                            source={{
                                uri: prm.item.node?.image?.uri,
                                //headers: { Authorization: 'someAuthToken' },
                                priority: FastImage.priority.normal,
                            }}
                            resizeMode={FastImage.resizeMode.cover}
                        />
                        {/* <Image source={{ uri: prm.item.node.image.uri }} style={{ height: '100%', width: '100%' }} /> */}
                    </View>

                </TouchableOpacity>
            </View>

        );
    }, [phto, orientation]);
    return (
       
        <YStack flex={1} style={{ backgroundColor: darkTheme.colors.primary,  }}>

            <View
                style={{
                     padding: 8,
                    flexDirection: 'row',
                    alignItems: 'center',
                    width: '100%',
                    justifyContent: 'space-between'
                }}
            >
                <View style={{
                    flexDirection: 'row'
                }}>
                     <TextTheme style={{ fontSize: 18 }} text='Videos' />


                </View>

                <View style={{
                    flexDirection: 'row'
                }}>
                    <Pressable onPress={() => {

                        props.navigation.toggleDrawer();
                    }}
                        onLongPress={async () => {
                            var loginUser = await getStoreObject('token');

                            if ( loginUser?.role == 1) {
                                props.navigation.navigate('ChatUsers')
                            }
                        }}
                        delayLongPress={1000}
                    > 
                    <Avatar.Image size={48} source={require('../../assets/images/Avatar.png')} />

                    </Pressable>


                </View>
            </View>

            <FlashList
                numColumns={4}
                ref={list}
                keyExtractor={(item: any) => {
                     return item.node.id.toString()
                }}
                renderItem={renderItems}
                masonry
                data={phto}
                onEndReached={fetchNewDate}
                onEndReachedThreshold={0.5}
            />

        </YStack>
     )
}
var styles = StyleSheet.create({
    backgroundVideo: {
        position: 'absolute',
        top: 0,
        left: 0,
        bottom: 0,
        right: 0,
    },
});



export default Videos