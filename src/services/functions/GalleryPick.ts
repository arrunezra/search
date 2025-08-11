
import { Alert } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';


export const GalleryPick = async () => {
    const result = await launchImageLibrary({
        mediaType: 'photo',
        selectionLimit: 25,
        quality: 0.5
    })
    if (result.didCancel) {
        return "cancel";

    } else if (result.errorMessage) {
        Alert.alert(result.errorMessage)
        return result.errorMessage;
    }
    else {
        return result.assets;
    }
}

export const GalleryVideoPick = async () => {
    const result = await launchImageLibrary({
        mediaType: 'video',
        selectionLimit: 25,
        quality: 0.5
    })
    if (result.didCancel) {
        return "cancel";

    } else if (result.errorMessage) {
        Alert.alert(result.errorMessage)
        return result.errorMessage;
    }
    else {
        return result.assets;
    }
}
