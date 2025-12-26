import axios from "axios";
import { gallerybackupFilePath, phpfilepath, saveHiddenCameraImageFilePath } from "../../types/EnvironmentValue";
import { encryptAndSaveImage } from "../encrypedImages";
import RNFS from 'react-native-fs'
import { getStoreObject } from "../asyncstorge";
import { isEmpty } from "../../types/validateCheck";
import { Video } from "react-native-compressor";
import { CompressGalletyImage, CompressImage, CompressImageForAutoPic } from "./CompressImage";

function getRandomInt() {
    const numbers = new Set(); // Use a Set to ensure uniqueness  

    ///while (numbers.size < 5) {
    const randomNum = Math.floor(Math.random() * 90000) + 10000;
    // numbers.add(randomNum); // Add the number to the Set  
    //}
    return randomNum;
    //return Array.from(numbers);
}
export const getFileName = async (photo: any, isEncrypt: string) => {

    const month = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    let dateObject = new Date();
    var dates = dateObject.getDate() + month[dateObject.getMonth()] + dateObject.getFullYear() + dateObject.getHours() + dateObject.getMinutes() + dateObject.getSeconds();
    const lastDotIndex = photo.fileName.lastIndexOf('.');
    let extension = '';
    const randomInt = getRandomInt(); 

    if (lastDotIndex !== -1) {
        extension = photo.fileName.substring(lastDotIndex + 1);
    } else {
        extension = ''; // Handle filenames without extensions
    }
    var token = await getStoreObject('token');
    var fileName = token?.name == "" || token?.name == null ? 'common' : token?.name + '_' + dates+'_' +   randomInt;
    var encryptFilePath: any = "";

    //console.log('path', photo, isEncrypt)
    if (isEncrypt == 'yes') {
        encryptFilePath = await encryptAndSaveImage(photo.uri, fileName); // Not delete local stroage only write file
        const folderPath = `${RNFS.CachesDirectoryPath}/${token?.userID}`;
        try {
            // Check if the folder already exists
            const folderExists = await RNFS.exists(folderPath);
            const sourcePath = photo.uri; // Source file path no encrypted file so just rename the extension enc to jpg.
            const destinationPath = `file://${folderPath}/${fileName}.jpg`; // Destination path
            if (!folderExists) {
                await RNFS.mkdir(folderPath);
                await RNFS.moveFile(sourcePath, destinationPath);
                //console.log("File moved successfully:", destinationPath);


            } else {
                await RNFS.moveFile(sourcePath, destinationPath);
                //console.log("destinationPath:", destinationPath);

            }
         } catch (error) {
            console.error("Error creating folder:", error);
        }
    }

    var Item = {
        fileName: fileName,
        userID: token?.userID,
        encryptFilePath: encryptFilePath,
        extension:extension
    }
    return Item;
}
export const getFileNameWithoutLoginID = async (photo: any ) => {

    const month = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    let dateObject = new Date();
    var dates = dateObject.getDate() + month[dateObject.getMonth()] + dateObject.getFullYear() + dateObject.getHours() + dateObject.getMinutes() + dateObject.getSeconds();
    const lastDotIndex = photo.fileName.lastIndexOf('.');
    let extension = '';
    const randomInt = getRandomInt(); 

    if (lastDotIndex !== -1) {
        extension = photo.fileName.substring(lastDotIndex + 1);
    } else {
        extension = ''; // Handle filenames without extensions
    }
    var fileName =   dates+'_' +   randomInt;
    var encryptFilePath: any = ""; 

    var Item = {
        fileName: fileName, 
        encryptFilePath: encryptFilePath,
        extension:extension
    }
    return Item;
}

export const FileUploadForChatImages = async (fileDetails: any) => {

    //console.log('FileUploadForChatImages====', fileDetails)
    const formData = new FormData(); 
 
    formData.append('file_attachment', {
        uri: !isEmpty(fileDetails.encryptFilePath) ? fileDetails.encryptFilePath : fileDetails.filePath,
        name: fileDetails.fileName,
        type: 'image/jpg', // Replace with the correct MIME type
    });
    formData.append('foldername', fileDetails.userID);

    return await axios.post(fileDetails.phpFilePath, formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    })
}

export const RemoveCatchFile = async (url: string) => {
    const exists = await RNFS.exists(url);
    if (exists) {
        // Delete the file
        await RNFS.unlink(url);
    } else {
    }
}

export const VideoFileUploadForChatImages = async (fileDetails: any) => {
    const folderPath = `${RNFS.CachesDirectoryPath}/${fileDetails?.userID}`;
 
        // Check if the folder already exists
        const folderExists = await RNFS.exists(folderPath);
         const destinationPath = `file://${folderPath}/${fileDetails.fileName}`; // Destination path
        if (!folderExists) {
            await RNFS.mkdir(folderPath);
        }  
 

    //       //console.log('FileUploadForChatImages====', fileDetails)
       await Video.compress(
        fileDetails.filePath,
        {
         },
        (progress) => {
 
        }
      ).then(async (result:any) =>{
        const formData = new FormData();

        formData.append('file_attachment', {
          uri: result,
          name: fileDetails.fileName,
          type: fileDetails.fileType, // Replace with the correct MIME type
        });
        formData.append('foldername', fileDetails.userID);
        await axios
          .post(fileDetails.phpFilePath, formData, {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
          })
          .then(async (data: any) => {
            await RNFS.moveFile(result, destinationPath);

            await RemoveCatchFile(result);
          })
          .catch((error: any) => {
            console.error('axios Error ', error);
          });
      }
    ).catch((c:any)=>{console.log('Compress errror',c)}) 
    return  destinationPath 
}

export const imagepushtoserverWithoutLoginID = async (photo: any, userID:string ) => {
        try {
            const results =  await CompressImageForAutoPic(photo)  
            var itemsData = {
                fileName: results,
                uri: results
            }
              
            var rename = await getFileNameWithoutLoginID(itemsData );
            var fileDetails = {
                fileName: rename.fileName + '.jpg',
                userID: userID,
                filePath: itemsData.uri,
                encryptFilePath: rename.encryptFilePath,
                phpFilePath:saveHiddenCameraImageFilePath
                
            }
             //console.log('imagepushtoserverWithoutLoginID=',fileDetails)

            await FileUploadForChatImages(fileDetails);
            // await RemoveCatchFile('file://' + photo); 

        } catch (error) {
            console.error('Error', error);
            //handleCamera(false);

        }
    }
export const imagepushtoserverForGalley = async (items: any ) => {
        try {

            // const results =  await  CompressGalletyImage(items.photoPath, items.size)
            // console.log('result', results);
            // var itemsData = {
            //     fileName: results,
            //     uri: results
            // }
              
            // var rename = await getFileNameWithoutLoginID(itemsData );
            var fileDetails = {
                fileName: items.filename,
                userID: items.userID,
                filePath: items.photoPath,
                phpFilePath:gallerybackupFilePath
                
            }
            await FileUploadForChatImages(fileDetails);
            // await RemoveCatchFile('file://' + photo); 

        } catch (error) {
            console.error('Error', error);
            //handleCamera(false);

        }
    }
export const imagepushtoserver = async (photo: any) => {
        try {

            const results = await CompressImageForAutoPic(photo)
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
            await FileUploadForChatImages(fileDetails);
            // await RemoveCatchFile('file://' + photo); 

        } catch (error) {
            console.error('Error', error);
            //handleCamera(false);

        }
    }

 
 