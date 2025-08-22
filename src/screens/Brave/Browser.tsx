import React, { useRef } from 'react'
import { StyleSheet, Text, View, BackHandler } from 'react-native'

import WebView from 'react-native-webview';
import { useFocusEffect } from '@react-navigation/native';
const Browser = () => {
    const webViewRef = useRef<any>(null);
    const [canGoBack, setCanGoBack] = React.useState(false);

    const handleBackPress = () => {
        if (canGoBack) {
            webViewRef.current.goBack();
            return true; // Prevent default behavior  
        }
        return false; // Allow default back behavior  
    };

    // Attach event listener for hardware back button  
    useFocusEffect(
        React.useCallback(() => {
            const backHandler =  BackHandler.addEventListener('hardwareBackPress', handleBackPress);
            return () => {
                backHandler.remove(); // Correct method for cleaning up
              };
        }, [canGoBack])
    );

    const onNavigationStateChange = (navState: any) => {
        setCanGoBack(navState.canGoBack);
    };
    return (
        <WebView source={{ uri: 'https://www.google.co.in/' }}
            ref={webViewRef}
            style={{ flex: 1,backgroundColor:'black' }}
            onNavigationStateChange={onNavigationStateChange}
            useWebView2={true}
        />
    )
}

export default Browser

const styles = StyleSheet.create({})