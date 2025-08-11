import { Modal, StyleSheet, Text, View, useColorScheme, TouchableOpacity } from 'react-native'
import React, { useState } from 'react'
import Gallery from 'react-native-awesome-gallery';
import YStack from '../../components/YStack';
import { darkTheme, lightTheme } from '../../services/paperTheme';
import XStack from '../../components/XStack';
import { Icon } from 'react-native-paper';

const   ShowImages = (prps: any) => {
    const { data, closeImageView } = prps;
    const [isGalleryView, setIsGalleryView] = useState(true);
    const [photoSingle, setPhotoSingle] = useState<any>(data);
    const colorScheme = useColorScheme();
    const [isDark, setIsDark] = useState<boolean>(colorScheme === 'dark');
    const closeImage = () => {
        setIsGalleryView(false);
        setPhotoSingle([]);
        closeImageView()
    }
    return (
        <Modal visible={isGalleryView} animationType="fade"
             //transparent={true}
             style={{ backgroundColor:  darkTheme.colors.primary  }}
            onRequestClose={() => {
                closeImage();
            }}>
            <YStack flex={1}>
                <Gallery
                    style={{ backgroundColor: darkTheme.colors.primary }}
                    data={photoSingle}
                    onSwipeToClose={() => { 
                        closeImage();
                    }}

                />
                <XStack style={{ alignSelf: 'center', position: 'absolute', top: 20, right: 20,backgroundColor: darkTheme.colors.primary }}   >
                    <TouchableOpacity onPress={() => { closeImage(); }}
                        style={{ alignItems: 'center', justifyContent: 'center', height: 34, width: 34 }}>
                             <Icon
                                source="close-circle-outline"
                                color={isDark ? darkTheme.colors.onSurface  : lightTheme.colors.onSurface}
                                size={32}
                            />
                    </TouchableOpacity>
                </XStack>
            </YStack>
        </Modal>
    )
}

export default ShowImages

const styles = StyleSheet.create({})