import React, { useRef, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  BackHandler,
  TouchableOpacity,
  Pressable,
  SafeAreaView,
  Platform,
  StatusBar,
  useColorScheme,
} from 'react-native';

import WebView from 'react-native-webview';
import { useFocusEffect } from '@react-navigation/native';
import TextTheme from '../../components/TextTheme';
import { darkTheme, lightTheme } from '../../services/paperTheme';
import YStack from '../../components/YStack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
const GooglePage = (props: any) => {
  const webViewRef = useRef<any>(null);
  const [canGoBack, setCanGoBack] = React.useState(false);
  const colorScheme = useColorScheme();
  const [isDark, setIsDark] = useState<boolean>(colorScheme === 'dark');
  const handleBackPress = () => {
    if (canGoBack) {
      if (webViewRef.current) {
        webViewRef.current.goBack();
        return true; // Prevent default behavior
      }
    }
    return false; // Allow default back behavior
  };

  // Attach event listener for hardware back button
  useFocusEffect(
    React.useCallback(() => {
      const backHandler = BackHandler.addEventListener(
        'hardwareBackPress',
        handleBackPress,
      );
      return () => backHandler.remove();
    }, [canGoBack]),
  );

  const onNavigationStateChange = (navState: any) => {
    setCanGoBack(navState.canGoBack);
  };

  return (
    //  <View
    //   style={{
    //     backgroundColor: isDark ? '' : lightTheme.colors.onBackground,
    //     flexDirection: 'row',
    //     alignItems: 'center',
    //     width: '100%',
    //     justifyContent: 'space-between',
    //     alignContent: 'center',
    //   }}
    // >
    //   <View
    //     style={{
    //       flexDirection: 'row',
    //       height: 30,
    //       paddingLeft: 10,
    //       justifyContent: 'center',
    //       alignItems: 'center',
    //     }}
    //   >
    //     <Pressable
    //       onLongPress={async () => {
    //         props.navigation.navigate('Root');
    //       }}
    //       delayLongPress={500}
    //     >
    //       <TextTheme style={{ fontSize: 18 }} text="Google" />
    //     </Pressable>
    //   </View>
    // </View>
    // <WebView
    //   source={{ uri: 'https://www.google.co.in/' }}
    //   style={{ flex: 1 }}
    //   ref={webViewRef}
    //   onNavigationStateChange={onNavigationStateChange}
    //   useWebView2={true}
    // />
   
    <View style={styles.container}>
      <View
        style={{
          backgroundColor: darkTheme.colors.primary,
          flexDirection: 'row',
          alignItems: 'center',
          width: '100%',
          justifyContent: 'space-between',
          alignContent: 'center',
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            height: 30,
            paddingLeft: 10,
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <Pressable
            onLongPress={async () => {
              props.navigation.navigate('Root');
            }}
            delayLongPress={500}
          >
            <TextTheme style={{ fontSize: 18 }} text="Google" />
          </Pressable>
        </View>
      </View>
      <WebView
        source={{ uri: 'https://www.google.co.in/' }}
        style={styles.webView}
        ref={webViewRef}
        startInLoadingState={true}
        onNavigationStateChange={onNavigationStateChange}
        useWebView2={true}
        onError={error => console.error('WebView error:', error)}
      />
    </View>
  );
};

export default GooglePage;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  webView: {
    flex: 1,
  },
});
