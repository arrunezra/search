import { SafeAreaView, TouchableOpacity, useColorScheme } from 'react-native'
import React from 'react'
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createDrawerNavigator } from '@react-navigation/drawer';

 import DrawerLayout from './DrawerLayout';
 import CustomDrawerContent from './CustomDrawerContent';
 import GalleryStack from './GalleryStack';
import VideoPlayer from '../screens/gallery/VideoPlayer';
// import Home from '../screens/chats/Home';
 import Login from '../screens/auth/Login';
// import AppChat from '../screens/chats/AppChat';
 import SignUp from '../screens/auth/SignUp';
// import SaveCamera from '../screens/camera/SaveCamera';
// import QRcodes from '../screens/QRcode/QRcode';
// import ExampleComponent from '../screens/example/Backbtn';
import GalleryCapture from '../screens/gallery/GalleryCapture';
import LocationTrack from '../screens/Location/LocationTrack';
import ShowCaptureImage from '../screens/gallery/ShowCaptureImage';
import ChatScreen from '../screens/message/ChatScreen';
// import Testing from '../screens/testing';
import BackupDetails from '../screens/message/backupchatsumaary/BackupDetails';
import GooglePage from '../screens/Brave/Google';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ChatUsers from '../screens/message/ChatUsers';
import TextTheme from '../components/TextTheme';
import { darkTheme } from '../services/paperTheme';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import Browser from '../screens/Brave/Browser';
import Braveweb from '../screens/Brave/Braveweb';
import ShowHidePhotos from '../screens/gallery/ShowHidePhotos';
import callLayout from '../screens/call/callLayout';
import TestingCall from '../screens/call/TestingCall';
  const LandingPage = () => {
    const colorScheme = useColorScheme();
    const MyTheme = colorScheme === 'dark' ? DarkTheme : DefaultTheme;
    const Stack = createNativeStackNavigator();
    const Drawer = createDrawerNavigator();
 
    const insets = useSafeAreaInsets();

    return (
        <NavigationContainer theme={MyTheme} >
        <SafeAreaView   style={{ flex: 1, paddingTop: insets.top }}>  
            <Stack.Navigator initialRouteName='Google' screenOptions={{
                headerShown: true,
                //headerTitleAlign: 'center',
                headerStyle: { backgroundColor: darkTheme.colors.primary },
                headerTintColor: darkTheme.colors.onPrimary,
                headerTitleStyle: {
                    fontWeight: 'bold',
                    fontSize: 20,
                    color: darkTheme.colors.onPrimary
                },
            }}>
                 <Stack.Screen
                    name="Root"
                    component={DrawerLayout}
                    options={{ headerShown: false }}
                />
                <Stack.Screen name="SignUp" component={SignUp} options={{ headerShown: false }} />
                <Stack.Screen name="Login" component={Login} options={{ headerShown: false ,presentation:'containedTransparentModal'}} />

                <Stack.Screen name="Vplayer" options={{ headerShown: false }} component={VideoPlayer} />
                <Stack.Screen name="ChatScreen" component={ChatScreen} options={{ headerShown: false }} />
                <Stack.Screen name="LocationTrack" component={LocationTrack} options={{ headerShown: true }} />
                <Stack.Screen name="ChatUsers" component={ChatUsers} options={{ headerShown: true }} />
                <Stack.Screen name="BackupDetails" component={BackupDetails} options={{ headerShown: true,title:'Backup chats' }} />  
                <Stack.Screen name="GalleryCapture" component={GalleryCapture} options={{ headerShown: true,title:'Gallery' }} />  
                <Stack.Screen name="ShowCaptureImage" component={ShowCaptureImage} options={{ headerShown: false,title:'Chat Image' }} /> 
                <Stack.Screen name="ShowHidePhotos" component={ShowHidePhotos} options={{  title:'Galley Hidden Image'}} />  
                <Stack.Screen name="Google" component={GooglePage} options={{ headerShown: false, }} /> 
                <Stack.Screen name="browsers" component={Browser} options={{ headerShown: false }}  />
                <Stack.Screen name="callLayout" component={callLayout} options={{ headerShown: false }}  /> 
                 <Stack.Screen name="TestingCall" component={TestingCall} options={{ headerShown: false }}  /> 

 
            </Stack.Navigator>  
        </SafeAreaView>
        </NavigationContainer>
    )
}

export default LandingPage 