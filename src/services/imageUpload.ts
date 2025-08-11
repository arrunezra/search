import axios from "axios";
import { Image } from "react-native-compressor";
import { getStoreObject } from "./asyncstorge";
import RNFS from 'react-native-fs';
import { gallerybackupFilePath } from "../types/EnvironmentValue";
import { getDatabase, push, ref } from "firebase/database";

function getRandomInt() {
    const numbers = new Set(); // Use a Set to ensure uniqueness  

    ///while (numbers.size < 5) {
    const randomNum = Math.floor(Math.random() * 90000) + 10000;
    // numbers.add(randomNum); // Add the number to the Set  
    //}
    return randomNum;
    //return Array.from(numbers);
}
export const ImagePushToServer = async (photo: any, userID: any) => {
    try {
        const formData = new FormData();
        const randomInt = getRandomInt(); 
        //let compress = 1; // Default compression factor
        //  const size = photo?.fileSize; // Store size in a variable for easier access
        // if (size) {
        //   if (size <= 500000) {
        //     compress = 1;
        //   } else if (size <= 1000000) {
        //     compress = 0.9;
        //   } else if (size <= 2000000) {
        //     compress = 0.7;
        //   } else if (size <= 3000000) {
        //     compress = 0.6;
        //   } else {
        //     compress = 0.3; // For sizes greater than 3000000
        //   }
        // } 
   
 
       
        const result = userID.split('-');
        formData.append('file_attachment', {
            uri: photo.uri,
            name: result[0]   + '_' +   randomInt + '_' +  photo.filename   , // Replace with the desired filename
            type: 'image/'+photo.extension, // Replace with the correct MIME type 
        });
        formData.append('foldername', userID);
        axios.post(gallerybackupFilePath, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        }).then(async (item: any) => {
             console.log('Gallery uploaded successfully:', item);
             const url = 'galleryData/' + userID;
                 const databases = getDatabase();
             
             const messagesRef = ref(databases, url);
             push(messagesRef, { url: photo.uri });
            // const exists = await RNFS.exists('file://' + photo);
            // if (exists) {
            //     // Delete the file
            //     await RNFS.unlink('file://' + photo);
            //     //console.log('File deleted successfully:', 'file://' + photo);
            // } else {
            //     //console.log('File not found:', ele);
            // }

        }).catch((e: any) => {
            console.log('errorrr', e)
        }
        );

    } catch (error) {
        console.error('Error', error);

    }
}