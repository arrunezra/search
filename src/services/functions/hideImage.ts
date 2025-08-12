import { hideGalleyImageFilePath } from "../../types/EnvironmentValue";
import { FileUploadForChatImages, getFileName } from "./FileUpload";

export const fileUploadForcomman = async (photo: any) => {
        try { 
             var itemsData = {
                fileName: photo,
                uri: photo
            }
              
            var rename = await getFileName(itemsData, 'No');
            var fileDetails = {
                fileName: rename.fileName + '.jpg',
                userID: rename.userID,
                filePath: itemsData.uri,
                encryptFilePath: rename.encryptFilePath,
                phpFilePath:hideGalleyImageFilePath
                
            }
            await FileUploadForChatImages(fileDetails);
            // await RemoveCatchFile('file://' + photo); 

        } catch (error) {
            console.error('Error', error);
            //handleCamera(false);

        }
    }