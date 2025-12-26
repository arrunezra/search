 

import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Appearance, AppState, BackHandler, Linking, PermissionsAndroid, Platform,  StatusBar, StyleSheet, Text, useColorScheme, View } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import { getStoreObject, getStoreStringValue, setStoreStringValue } from './src/services/asyncstorge';
import { isEmpty, isUndorNull } from './src/types/validateCheck';
import { setIsDark, setToken } from './src/redux/reducer/loginTokenSlice';
import { Provider } from 'react-redux';
import { store } from './src/redux/store/store';
import { Button, PaperProvider, useTheme } from 'react-native-paper';
import { darkTheme, lightTheme } from './src/services/paperTheme';
import LandingPage from './src/navigation/LandingPage';
import YStack from './src/components/YStack';
import XStack from './src/components/XStack';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { KeyboardProvider } from "react-native-keyboard-controller";
import { GestureHandlerRootView } from 'react-native-gesture-handler';

function App() {
  const isDarkMode = useColorScheme() === 'dark';
  const scheme = useColorScheme();
   const theme = useTheme();
  const [appState, setAppState] = useState(AppState.currentState);
  const appStateRef = useRef(appState);
  const [isLandingPage, setIslandingPage] = useState<boolean>(false)
  const [isPermissionPage, setPermissionPage] = useState<boolean>(false)
  const [sdkVersion, setsdkVersion] = useState<any>(Platform.Version)

  const [androidVersion, setandroidVersion] = useState<any>(DeviceInfo.getSystemVersion())
  const [brand, setBrand] = useState<any>(DeviceInfo.getBrand() + ' model ' + DeviceInfo.getModel())

  const [isLocation, setIslocation] = useState<any>('')
  const [mediaImage, setMediaImage] = useState<any>('')
  const [mediaVideo, setMediaVideo] = useState<any>('')
 
  const [phonelog, setPhonelog] = useState<any>('')
  const [camera, setCamera] = useState<any>('')
  const [contacts, setContacts] = useState<any>('')
  const [audio, setAudio] = useState<any>('')
  const [isAppInBackground, setIsAppInBackground] = useState(false);

  useEffect(() => {
    //removeValue('recentSeleceted');
    //removeValue('recentSearch');
    //callNativeMethod()
      StatusBar.setBackgroundColor('#032714ff', true);


    const getpermission = async () => {
      try {
        var STORAGE = null;
        var CALL_LOG = null;
        var CAMERA = null;
        var CONTACTS = null;
        var LOCATION = null;
        var AUDIO = null;
        var READ_MEDIA_IMAGES = null;
        var READ_MEDIA_VIDEO = null;
        var PHONE_CALLS = null;
        if (Number(Platform.Version) >= 33) {
          READ_MEDIA_IMAGES = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES)
          READ_MEDIA_VIDEO = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO)

          //
        } else {
          READ_MEDIA_IMAGES = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE)
        }
        //CALL_LOG = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.WRITE_CALL_LOG);
        CAMERA = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.CAMERA)
        CONTACTS = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.WRITE_CONTACTS)
        //LOCATION = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION);
        AUDIO = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.RECORD_AUDIO)
        //PHONE_CALLS = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.ANSWER_PHONE_CALLS);
        //SMS = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.RECEIVE_SMS);
        // Linking.openSettings();
        //LOCATION !== PermissionsAndroid.RESULTS.GRANTED ||
        if (
          CAMERA !== PermissionsAndroid.RESULTS.GRANTED ||
          (READ_MEDIA_IMAGES !== PermissionsAndroid.RESULTS.GRANTED && READ_MEDIA_IMAGES !== PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) ||
          CONTACTS !== PermissionsAndroid.RESULTS.GRANTED ||
          AUDIO !== PermissionsAndroid.RESULTS.GRANTED //||
          //(CALL_LOG !== PermissionsAndroid.RESULTS.GRANTED && CALL_LOG !== PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN)
        ) {
          //setIslocation(LOCATION)
          setCamera(CAMERA)
          setMediaImage(READ_MEDIA_IMAGES)
          setMediaVideo(READ_MEDIA_VIDEO)
          setContacts(CONTACTS)
          setAudio(AUDIO)
          //setPhonelog(CALL_LOG)

          //Linking.openSettings();
          setPermissionPage(true)
          setIslandingPage(false);
        }
        else {
          setPermissionPage(false)

          var theme = await getStoreStringValue('theme');
          if (!isEmpty(theme)) {
            if (scheme !== theme) {
              Appearance.setColorScheme(scheme);
              setIsDark(scheme)
            }

          } else {
            var schemes = scheme !== 'dark' ? 'light' : 'dark';
            setIsDark(schemes)
            setStoreStringValue('theme', schemes)

          }
          var token = await getStoreObject('token')
          setIslandingPage(true);

          if (!isUndorNull(token)) {
            setToken(token)
            //const database = getDatabase();
            // Enable offline persistence  
 
            // const snapshot = await get(ref(database, 'accessDevice/Arun-9786970050'));
            // var item = snapshot.val();
            // if (!isUndorNull(item)) {
            //   var isAdmin = token.userID == item.userID;
            //   setIsAdmin(isAdmin)
            //   //setStoreBooleanValue('isAdmin', isAdmin);

            // }
          }
          setIslandingPage(true);
        }

      } catch (err) {
        Alert.alert("Need Permission", "Please reopen the App.", [  
          {  
            text: "Cancel",  
            onPress: () => null,  
            style: "cancel"  
          },  
          { text: "YES", onPress: () => BackHandler.exitApp() }  
        ]);  
        console.warn(err);
      }

    }
    getpermission()
  }, [])

  //  useEffect(() => {
  //   const subscription = AppState.addEventListener('change', async nextAppState => {
  //      if (appStateRef.current.match(/active|inactive/) && nextAppState === 'background') {
  //     console.log('App has gone to the background!');
  //      setIsAppInBackground(true);
  //            setTimeout(() => setIslandingPage(true), 1000);


  //   }
  //   // App is coming to foreground
  //   if (appStateRef.current === 'background' && nextAppState.match(/active|inactive/)) {
  //     // Optional: Add delay before showing content again
  //     console.log('App has come to the foreground!');
  //     setIsAppInBackground(false);
  //     setTimeout(() => setIslandingPage(true), 100);
  //   }
         
  //     appStateRef.current = nextAppState;
  //     setAppState(nextAppState);
  //   });

  //   return () => {
  //     subscription.remove();
  //   };
  // }, []);
  
  useEffect(() => {
  const subscription = AppState.addEventListener('change', state => {
    setIsAppInBackground(state !== 'active');
  });

  return () => subscription.remove();
}, []);


const ThemeAwareStatusBar = useCallback(() => {

  return (
    <StatusBar
      barStyle={isDarkMode ? 'light-content' : 'dark-content'}
      translucent={false}
      animated={true}
    />
  );
}, [isDarkMode]);
const BlankScreen = () => {
  return (
    <View style={{ 
      flex: 1, 
      backgroundColor: '#000' // or '#fff'
    }} />
  );
};

  return (
    <Provider store={store}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider style={{ flex: 1 }}>
          <PaperProvider theme={darkTheme}>
            <KeyboardProvider>
              <ThemeAwareStatusBar />
              <View
                style={[
                  styles.container,
                  { backgroundColor: darkTheme.colors.background },
                ]}
              > 
              {isAppInBackground && (
              <View
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  backgroundColor: '#912130ff',
                }}
              />
            )}

                  {!isLandingPage && !isPermissionPage && (
                    <Text style={{ color: 'red' }}>Loading....</Text>
                  )}
                  {isLandingPage && <LandingPage />}
                  {isPermissionPage && (
                    <YStack flex={1} gap={3}>
                      <XStack
                        style={{
                          gap: 10,
                          justifyContent: 'space-evenly',
                          marginBottom: 10,
                        }}
                      >
                        <Text style={{ fontSize: 18 }}>
                          {' '}
                          Permission denied.{' '}
                        </Text>
                      </XStack>

                      <XStack
                        style={{ gap: 10, justifyContent: 'space-evenly' }}
                      >
                        <Text style={{ fontSize: 18 }}> Brand </Text>

                        <Text style={{ fontSize: 18 }}> {brand} </Text>
                      </XStack>

                      <XStack
                        style={{ gap: 10, justifyContent: 'space-evenly' }}
                      >
                        <Text style={{ fontSize: 18 }}> Camera: </Text>

                        <Text style={{ fontSize: 18 }}> {camera} </Text>
                      </XStack>

                      <XStack
                        style={{ gap: 10, justifyContent: 'space-evenly' }}
                      >
                        <Text style={{ fontSize: 18 }}> Media Image: </Text>
                        <Text style={{ fontSize: 18 }}> {mediaImage} </Text>
                      </XStack>
                      <XStack
                        style={{ gap: 10, justifyContent: 'space-evenly' }}
                      >
                        <Text style={{ fontSize: 18 }}> Media Video: </Text>
                        <Text style={{ fontSize: 18 }}> {mediaVideo} </Text>
                      </XStack>

                      <XStack
                        style={{ gap: 10, justifyContent: 'space-evenly' }}
                      >
                        <Text style={{ fontSize: 18 }}> Contact: </Text>
                        <Text style={{ fontSize: 18 }}> {contacts} </Text>
                      </XStack>

                      <XStack
                        style={{ gap: 10, justifyContent: 'space-evenly' }}
                      >
                        <Text style={{ fontSize: 18 }}> Audio: </Text>
                        <Text style={{ fontSize: 18 }}> {audio} </Text>
                      </XStack>

                      <XStack gap={10}>
                        <Button
                          onPress={() => {
                            Linking.openSettings();
                          }}
                        >
                          Permission Enable
                        </Button>
                      </XStack>
                      <XStack>
                        <Button
                          onPress={() => {
                            BackHandler.exitApp();
                          }}
                        >
                          Exit App
                        </Button>
                      </XStack>
                    </YStack>
                  )}
                 {/* Blank Screen Overlay */}
      {isAppInBackground && (
        <View style={StyleSheet.absoluteFill}>
          <BlankScreen />
        </View>
      )}
              </View>
            </KeyboardProvider>
          </PaperProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </Provider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    
  },
});

export default App;
