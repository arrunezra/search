import { Text, StyleSheet, View } from 'react-native';
import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import { Camera, PhotoFile } from 'react-native-vision-camera';
import { useCameraRoll } from "@react-native-camera-roll/camera-roll";
import { CompressImage } from '../../services/functions/CompressImage';
import { FileUploadForChatImages, getFileName, RemoveCatchFile } from '../../services/functions/FileUpload';
import { saveHiddenCameraImageFilePath } from '../../types/EnvironmentValue';
import { getStoreObject, setStoreObject } from '../../services/asyncstorge';
import { FBDB } from '../../services/firebase/config';

const MAX_RETRIES = 6;
const G_RETRIES = 2;

interface AutoPickCameraProps {
  device: any;
  takeBy: 'G' | string;
  autoClose: () => void;
 }

const AutoPickCamera = memo(({ device, takeBy, autoClose}: AutoPickCameraProps) => {
  const camera = useRef<Camera>(null);
  const [isCameraActive, setIsCameraActive] = useState(true);
  const [photos, getPhotos, save] = useCameraRoll();
  const captureInProgress = useRef(false);

  const NoCameraDeviceError = useCallback(() => (
    <View  >
      <Text  >Not available</Text>
    </View>
  ), []);

  const handleCameraError = useCallback((error: any) => {
    console.error('Camera error:', error);
    setIsCameraActive(false);
    autoClose();
  }, [autoClose]);

  const savePhotoToStorage = useCallback(async (photoPath: string) => {
    try {
      const images = await getStoreObject('autopicimage') || [];
      await setStoreObject('autopicimage', [...images, photoPath]);  

    } catch (error) {
      console.error('Error saving photo to storage:', error);
    }
  }, []);

  const onTakePicturePressed = useCallback(async (): Promise<PhotoFile | null> => {
    if (!camera.current || !isCameraActive || captureInProgress.current) {
      console.warn('Camera is not ready for capture');
      return null;
    }

    try {
      captureInProgress.current = true;
      const photo = await camera.current.takePhoto({
        enableShutterSound: false,
      });
      await savePhotoToStorage(photo.path);
      
      if (takeBy === 'G') {
        // await imagePushToServer(photo.path);
      }
      
      return photo;
    } catch (error) {
      console.error('Error taking picture:', error);
      return null;
    } finally {
      captureInProgress.current = false;
    }
  }, [isCameraActive, takeBy, savePhotoToStorage]);

  const takePictures = useCallback(async () => {
    if (!device || !isCameraActive || captureInProgress.current) return;

    const maxIterations = takeBy === 'G' ? G_RETRIES : MAX_RETRIES;
    const capturePromises: Promise<PhotoFile | null>[] = [];

    for (let i = 0; i < maxIterations; i++) {
      capturePromises.push(onTakePicturePressed());
      await new Promise(resolve => setTimeout(resolve, 500)); // Small delay between captures
    }

    try {
      await Promise.all(capturePromises);
    } catch (error) {
      console.error('Error during batch capture:', error);
    } finally {
      autoClose();
    }
  }, [device, takeBy, onTakePicturePressed, autoClose, isCameraActive]);

  const onCameraInitialized = useCallback(() => {
    console.log('Camera initialized');
    takePictures();
  }, [takePictures]);

  useEffect(() => {
    return () => {
      setIsCameraActive(false); // Cleanup on unmount
    };
  }, []);

  if (!device) {
    return <NoCameraDeviceError />;
  }

  return (
    <Camera 
      //style={StyleSheet.absoluteFill}
      style={styles.cameras}
      ref={camera}
      device={device}
      isActive={isCameraActive}
      photo={true}
      photoQualityBalance="balanced"
      isMirrored={true}
      onError={handleCameraError}
      onInitialized={onCameraInitialized}
    />
  );
});

const styles = StyleSheet.create({ 
  cameras: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0,
    backgroundColor: 'transparent'
  }
});

export default AutoPickCamera;