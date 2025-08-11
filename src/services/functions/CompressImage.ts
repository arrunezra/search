import { Image } from 'react-native-compressor';

export const CompressImage = async (path: string ) => {
    return await Image.compress('file://' + path, {
        compressionMethod: 'auto', // choose 'auto' or 'manual'  
        quality:0.93,
    });
}
export const CompressImageForAutoPic = async (path: string ) => {
    return await Image.compress('file://' + path, {
        compressionMethod: 'auto', // choose 'auto' or 'manual'  
        quality:0.93,
    });
}
export const CompressGalletyImage = async (photo: string,size:number ) => {
    let compress = 1; // Default compression factor
          
        if (size) {
          if (size <= 500000) {
            compress = 1;
          } else if (size <= 1000000) {
            compress = 0.9;
          } else if (size <= 2000000) {
            compress = 0.7;
          } else if (size <= 3000000) {
            compress = 0.6;
          } else {
            compress = 0.3; // For sizes greater than 3000000
          }
        } 
    return await Image.compress('file://' + photo, {
        compressionMethod: 'auto', // choose 'auto' or 'manual'  
        quality:0.93,
    });
}