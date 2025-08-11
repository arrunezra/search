import React, { useState, useEffect, useRef } from 'react';
import { Text, StyleSheet, Linking, TouchableOpacity, View, Modal, AppState } from 'react-native';
import { Camera, useCameraDevice, useCameraPermission } from 'react-native-vision-camera';
import { useIsFocused } from '@react-navigation/native';
import { CompressImage } from '../../services/functions/CompressImage';
import { FileUploadForChatImages, getFileName, RemoveCatchFile } from '../../services/functions/FileUpload';
import { savechatImageFilePath } from '../../types/EnvironmentValue';
import XStack from '../../components/XStack';
import { Icon } from 'react-native-paper';
import { darkTheme } from '../../services/paperTheme';
 
const ChatCameraScreen = (props: any) => {
    const { onsend, closeCamera, device } = props;
    const { hasPermission } = useCameraPermission();
    const isFocused = useIsFocused();
    const [isShowCamera, setShowCamera] = useState(false);
    const [isRecording, setIsRecording] = useState(false);
    const camera = useRef<Camera>(null);
    const isActive = isFocused && AppState.currentState === "active";

    // Handle camera permission and device availability
    useEffect(() => {
        if (!hasPermission) {
            Linking.openSettings();
            return;
        }

        if (device) {
            setShowCamera(true);
        }
    }, [hasPermission, device]);

    const NoCameraDeviceError = () => {
        return <Text>No camera available</Text>;
    };

    const onTakePicturePressed = async () => {
        if (isRecording) {
            camera.current?.stopRecording();
            return;
        }

        try {
            const photo = await camera.current?.takePhoto({
                enableShutterSound: false
            });

            if (!photo?.path) return;

            const result = await CompressImage(photo.path);
            const itemsData = {
                fileName: result,
                uri: result
            };

            const rename = await getFileName(itemsData, 'no');
            const fileDetails = {
                fileName: `${rename.fileName}.jpg`,
                userID: rename.userID,
                filePath: itemsData.uri,
                encryptFilePath: '',//rename.encryptFilePath,
                phpFilePath: savechatImageFilePath
            };

            const upoadData = await FileUploadForChatImages(fileDetails);
            await RemoveCatchFile(rename.encryptFilePath);
            closeCamera(fileDetails.fileName);
        } catch (error) {
            console.error('Error taking picture:', error);
        }
    };

    if (!hasPermission || !device) {
        return <NoCameraDeviceError />;
    }

    return (
        <Modal 
            visible={isShowCamera} 
            animationType="fade"
            style={styles.modal}
            onRequestClose={() => closeCamera('')}
        >
            <Camera
                style={StyleSheet.absoluteFill}
                ref={camera}
                device={device}
                isActive={isActive}
                photo={true}
                photoQualityBalance="quality"
                isMirrored={true}
            />

            <XStack style={styles.captureButtonContainer}>
                <TouchableOpacity 
                    onPress={onTakePicturePressed}
                    style={styles.captureButton}
                >
                    <View style={styles.captureButtonInner} />
                </TouchableOpacity>
            </XStack>

            <XStack style={styles.closeButtonContainer}>
                <TouchableOpacity 
                    onPress={() => closeCamera('')}
                    style={[styles.closeButton, { backgroundColor: darkTheme.colors.onBackground  }]}
                >
                    <Icon source="camera-flip-outline" color="#366A4E" size={32} />
                </TouchableOpacity>
            </XStack>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modal: {
        flex: 1
    },
    captureButtonContainer: {
        alignSelf: 'center',
        borderRadius: 75,
        position: 'absolute',
        bottom: 50,
        width: 50,
        height: 50
    },
    captureButton: {
        borderRadius: 50,
        alignItems: 'center',
        justifyContent: 'center',
        height: 48,
        width: 48
    },
    captureButtonInner: {
        width: 50,
        height: 50,
        borderRadius: 60,
        backgroundColor: 'gray',
        borderWidth: 3,
        borderColor: 'white',
    },
    closeButtonContainer: {
        alignSelf: 'center',
        position: 'absolute',
        top: 20,
        right: 20,
    },
    closeButton: {
        alignItems: 'center',
        justifyContent: 'center',
        height: 38,
        width: 38,

    }
});

export default React.memo(ChatCameraScreen);