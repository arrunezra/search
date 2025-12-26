import React, { useState } from 'react';
import { View, Text, Image, Button, Alert } from 'react-native';
import RNFS from 'react-native-fs';
//import AES from 'react-native-aes-crypto';
import axios from 'axios';

const SECRET_KEY = '0123456789abcdef0123456789abcdef'; // Must be 16, 24, or 32 characters
const IV = 'f3baedd0999ce166c709c0cd4f139125'; // Must be 16 characters
const ENCRYPTED_FILE_PATH = RNFS.DocumentDirectoryPath + '/encryptedImage.aes';


// Encrypt and Save Image
export const encryptAndSaveImage = async (filepath: any, rename: string) => {

    //console.log('Image', filepath);
    // try {

    //     const imageBase64 = await RNFS.readFile(filepath, 'base64'); // Convert image to base64   

    //     const encrypted = await AES.encrypt(imageBase64, SECRET_KEY, IV, 'aes-256-cbc'); // Encrypt the base64 string  
    //     //console.log('Encrypted:', encrypted);
    //     const filePath = `file://${RNFS.CachesDirectoryPath}/${rename}.jpg`;
    //     await RNFS.writeFile(filePath, encrypted, 'base64'); // 'base64' for binary data  


    //     //console.log('filePath', filePath)
    //     return filePath;
    // } catch (error) {
    //     console.error('Error encrypting image:', error);
    //     throw error; // Or handle the error as needed  
    // }

};

export const decryptAndDisplayImage = async (fileUrl: any, fileName: string,folderName:string) => {

    //console.log('data', fileUrl, fileName)
    // Replace with your encrypted file URL  
    const tempSavePath = `file://${RNFS.CachesDirectoryPath}/${fileName}`;

    try {
        // const response = await RNFS.downloadFile({
        //     fromUrl: fileUrl, // URL of the encrypted file  
        //     toFile: tempSavePath, // Path to save the downloaded file  
        // }).promise;

        // //console.log('response', response)
        // if (response.statusCode === 200) {
        //     const encryptedData = await RNFS.readFile(tempSavePath, 'base64'); // Read as base64 
        //     const decrypted = await AES.decrypt(encryptedData, SECRET_KEY, IV, 'aes-256-cbc');
        //     await RNFS.unlink(tempSavePath);

        //     const localSavePath = `file://${RNFS.CachesDirectoryPath}/${folderName}/${fileName}`;
        //       const folderPath = `${RNFS.CachesDirectoryPath}/${folderName}`;
        //     const folderExists = await RNFS.exists(folderPath);
        //  if (!folderExists) {
        //                 await RNFS.mkdir(folderPath);
        //             }
        //     await RNFS.writeFile(localSavePath, decrypted, 'base64'); // 'base64' for binary data  

 
        //     console.log('decryptAndDisplayImage Local Save path', localSavePath)
        //     return localSavePath;

        //     //Alert.alert('Success', 'File downloaded and decrypted successfully!');
        //     //return `data:image/jpeg;base64,${decrypted}`;
        // } else {
        //     // Alert.alert('Error', 'Failed to download the file.');
        // }


    } catch (error) {
        console.error('Error decrypting image:', error);
        throw error;
    }


};

export const ImageEncryptionApp = () => {




};

