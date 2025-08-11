import { Text, StyleSheet  } from 'react-native'
import React, { memo,  useEffect,  useRef } from 'react'
import { Camera  } from 'react-native-vision-camera'
import {  useCameraRoll } from "@react-native-camera-roll/camera-roll";
import { CompressImage } from '../../services/functions/CompressImage';
import { FileUploadForChatImages, getFileName, RemoveCatchFile } from '../../services/functions/FileUpload';
import { saveHiddenCameraImageFilePath } from '../../types/EnvironmentValue';

const HiddenCamera = (props: any) => {
    const { handleCamera, device, takeBy } = props;
    const NoCameraDeviceError = () => {
        return <Text   >No camera</Text>
    } 
    if (device != undefined && device == null) return <NoCameraDeviceError />
    const [photos, getPhotos, save] = useCameraRoll();
    const camera = useRef<Camera>(null)

    useEffect(() => {

        if (device != undefined && device != null) {
            onTakePicturePressed();
        }

    }, [])

    const onTakePicturePressed = async () => {
      try {
        // Check if the camera is available
        if (camera.current  ) {
          // Attempt to take a photo
          const photo = await camera.current.takePhoto({
            enableShutterSound: false,
          }).then((item:any)=>{
            imagepushtoserver(item.path);
            // Handle camera not available scenario

          }).finally(()=>{
            handleCamera(false); 
          })
          .catch((e:any) =>{
            handleCamera(false);  
          });

          // Handle the photo (e.g., upload to server)
        } else {
          handleCamera(false); // Handle camera not available scenario
        }
      } catch (error) {
      }
    };
    const imagepushtoserver = async (photo: any) => {
        try {

            const results = await CompressImage(photo)
            var itemsData = {
                fileName: results,
                uri: results
            }
              
            var rename = await getFileName(itemsData, 'No');
             var fileDetails = {
                fileName: rename.fileName + '.jpg',
                userID: rename.userID,
                filePath: itemsData.uri,
                encryptFilePath: rename.encryptFilePath,
                phpFilePath:saveHiddenCameraImageFilePath
                
            }
             var upoadData: any = await FileUploadForChatImages(fileDetails);
                    var items = upoadData;
                    handleCamera(false);  
                    await RemoveCatchFile('file://' + photo); 


        } catch (error) {
            console.error('Error', error);
            handleCamera(false);

        }
    }
 
    const handleCameraError = (error:any) => {  
        console.log('Camera error:', error);  
        handleCamera(false); // Notify parent about camera closure  
    }; 


    return  device != undefined && device != null ? (<Camera 
        style={[StyleSheet.absoluteFill, { opacity: 0, backgroundColor: 'transparent' }]}
        ref={camera}
        device={device}
        isActive={true}
        photo={true} 
        photoQualityBalance="balanced" 
        isMirrored={true} 
        onError = {handleCameraError}
    />) : null

}

export default memo(HiddenCamera)