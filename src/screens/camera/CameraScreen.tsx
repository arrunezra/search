import { View, Text, StyleSheet, AppState,  Linking, TouchableOpacity } from 'react-native'
import React, { memo,  useRef, useState } from 'react'
import { Camera , useCameraPermission } from 'react-native-vision-camera'
import {  useIsFocused } from '@react-navigation/native'
import {  useCameraRoll } from "@react-native-camera-roll/camera-roll";
import {  Image } from 'react-native-compressor';
import { getStoreObject } from '../../services/asyncstorge';
import RNFS from 'react-native-fs'
import { Icon } from 'react-native-paper';
import XStack from '../../components/XStack';

const CameraScreen = (props: any = null) => {
    const { onsend, showCamera, device } = props;
    //const device = useCameraDevice('front')
    const { hasPermission } = useCameraPermission()
    const isFocused = useIsFocused();
    const NoCameraDeviceError = () => {
        return <Text   >No camera</Text>
    }
    if (!hasPermission) {
        Linking.openSettings()
    }
    if (!hasPermission) return <NoCameraDeviceError />
    if (device == null) return <NoCameraDeviceError />
    const camera = useRef<Camera>(null)

    //const [photo, setPhoto] = useState<PhotoFile>();
    const isActive = isFocused && AppState.currentState === "active";
    const [photos, getPhotos, save] = useCameraRoll();
    const [isRecording, setIsRecording] = useState(false);
    // setTimeout(() => {
    //     // onTakePicturePressed();
    // }, 2000);
    const onTakePicturePressed = async () => {

        if (isRecording) {
            camera.current?.stopRecording();
            return;
        }
        const photo: any = await camera.current?.takePhoto({
            enableShutterSound: false

        });
        const result = await Image.compress(`file://${photo?.path}`);

        var items = [];
        const month = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        let dateObject = new Date();
        var token = await getStoreObject('token');
        var dates = token?.name == "" || token?.name == null ? 'common' : token?.name + '_' + dateObject.getDate() + month[dateObject.getMonth()] + dateObject.getFullYear() + dateObject.getHours() + dateObject.getMinutes() + dateObject.getSeconds();

        const lastDotIndex = result.lastIndexOf('.');
        let extension = '';
        if (lastDotIndex !== -1) {
            extension = result.substring(lastDotIndex + 1);
        } else {
            extension = ''; // Handle filenames without extensions
        }
        items.push({
            uri: result,
            fileName: dates + '.' + extension
        })
        onsend([], items);
        const exists = await RNFS.exists(result);
        if (exists) {
            // Delete the file
            await RNFS.unlink(result);
        } else {
        }
        showCamera(false)
    }
    const onstartRecording = () => {
        if (!camera.current) return;
        setIsRecording(true)

        camera.current.startRecording({
            onRecordingFinished: (video: any) => {
                setIsRecording(false)
                const path = video.path
                var assdfs = save(`file://${path}`, {
                    type: 'video',

                })
            },
            onRecordingError: (error: any) => {
                setIsRecording(false)
                console.error(error)
            }
        })
    }

    //, { opacity: 0, backgroundColor: 'transparent' }

    return (
        <View style={{ flex: 1 }}>
            <Camera
                style={[StyleSheet.absoluteFill]}
                ref={camera}
                device={device}
                isActive={isActive}
                photo={true}
                video={true}
                audio={true}
                photoQualityBalance="quality"
                 isMirrored={true}

             /> 
            <XStack style={{ alignSelf: 'center', borderRadius: 75, position: 'absolute', bottom: 50, width: 50, height: 50 }}   >


                <TouchableOpacity onPress={onTakePicturePressed}
                    style={{ borderRadius: 50, alignItems: 'center', justifyContent: 'center', height: 48, width: 48 }}>
                     <View style={{
                                    width: 50,
                                    height: 50,
                                    borderRadius: 60,
                                    backgroundColor: 'green',
                                    borderWidth: 3,
                                    borderColor: 'yellow',
                                    }} />
                </TouchableOpacity>
            </XStack>
            <XStack style={{ alignSelf: 'center', position: 'absolute', top: 20, right: 20 }}   >


                <TouchableOpacity onPress={() => { showCamera(false) }}
                    style={{ alignItems: 'center', justifyContent: 'center', height: 24, width: 24 }}>
                     <Icon source="camera-flip-outline" color={'#366A4E'} size={32} />

                </TouchableOpacity>
            </XStack>
        </View>
    )
}

export default memo(CameraScreen)