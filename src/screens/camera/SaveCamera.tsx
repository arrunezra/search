import { View, Text, StyleSheet, AppState, Linking, TouchableOpacity, Alert } from 'react-native'
import React, { useRef, useState } from 'react'
import { Camera, useCameraDevice, useCameraFormat, useCameraPermission } from 'react-native-vision-camera'
import { useIsFocused } from '@react-navigation/native'
import { CameraRoll } from "@react-native-camera-roll/camera-roll";
import XStack from '../../components/XStack';
import { Icon } from 'react-native-paper';

const SaveCamera = (props: any) => {
    const { onsend, showCamera } = props;
    const camera = useRef<any>(null)

    const [cameraPosition, setCameraPosition] = useState<'front' | 'back'>('front');

    const device = useCameraDevice(cameraPosition)
    const { hasPermission } = useCameraPermission()
    const isFocused = useIsFocused();
    const [isRecording, setIsRecording] = useState(false);
    const [toggleCameraVideo, setToggleCameraVideo] = useState(true);
    const isActive = isFocused && AppState.currentState === "active";
    const format = useCameraFormat(device, [
        { photoHdr: true },
        { videoHdr: true },
        //{ videoResolution: 'max' },
        //{ photoResolution: 'max' }
    ])
    const NoCameraDeviceError = () => {
        //Alert.alert('camera permison')
        return <Text style={{ color: 'red' }} >No camera</Text>
    }
    if (!hasPermission) {
        Linking.openSettings()
    }
    if (!hasPermission) return <NoCameraDeviceError />
    if (device == null) return <NoCameraDeviceError />

    const toggleCamera = () => {
        setCameraPosition((val: any) => val === 'back' ? 'front' : 'back');
    };
    const onTakePicturePressed = async () => {

        if (!toggleCameraVideo) {
            onstartRecording()
        } else {
            try {
                const photo: any = await camera.current?.takePhoto({
                    enableShutterSound: false,
                    enableAutoRedEyeReduction: true
                });
                CameraRoll.saveAsset(`file://${photo?.path}`, {
                    type: 'photo',
                })

            } catch (error) {

            }

        }
        if (isRecording) {
            camera.current?.stopRecording();
            return;
        }

    }

    const onstartRecording = () => {
        if (!camera.current) return;
        setIsRecording(true)

        camera.current.startRecording({
            onRecordingFinished: async (video: any) => {
                setIsRecording(false)
                const path = video.path
                // var assdfs = save(`file://${path}`, {
                //     type: 'video',

                // })
                await CameraRoll.saveAsset(`file://${path}`, {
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
        <View style={{ flex: 1 }} >
            <Camera
                style={[StyleSheet.absoluteFill]}
                ref={camera}
                device={device}
                isActive={isActive}
                photo={true}
                video={true}
                audio={true}
                photoQualityBalance="quality"
                //format={format}
                isMirrored={true}

            //preview={false}
            />
            <XStack   
                style={{ position: 'absolute', alignSelf: 'center', bottom: 50, height: 50 }}
            >
                <XStack  style={{ borderRadius: 50 }}>
                    <TouchableOpacity onPress={() => setToggleCameraVideo(val => !val)} style={{ borderRadius: 50, alignItems: 'center', justifyContent: 'center', height: 48, width: 48 }}>
                        {
                            toggleCameraVideo ?
                                 <Icon source="video" color={'#366A4E'} size={32} />:
                                <Icon source="camera" color={'#366A4E'} size={32} />
                        }
                    </TouchableOpacity>
                </XStack>
                <XStack style={{ alignSelf: 'center', backgroundColor: isRecording ? 'red' : 'white', borderRadius: 75 }}  >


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
                <XStack  style={{ borderRadius: 50 }}>
                    <TouchableOpacity onPress={toggleCamera} style={{ borderRadius: 50, alignItems: 'center', justifyContent: 'center', height: 48, width: 48 }}>
                        <Icon source="camera-flip-outline" color={'#366A4E'} size={32} />

                    </TouchableOpacity>
                </XStack>

            </XStack> 
        </View>
    )
}

export default SaveCamera