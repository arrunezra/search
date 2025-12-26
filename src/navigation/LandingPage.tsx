import {  AppState, useColorScheme, View } from 'react-native'
import React, { useEffect, useState } from 'react'
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

 import DrawerLayout from './DrawerLayout';
import VideoPlayer from '../screens/gallery/VideoPlayer';
 import Login from '../screens/auth/Login';
 import SignUp from '../screens/auth/SignUp';
// import QRcodes from '../screens/QRcode/QRcode';
import GalleryCapture from '../screens/gallery/GalleryCapture';
import LocationTrack from '../screens/Location/LocationTrack';
import ShowCaptureImage from '../screens/gallery/ShowCaptureImage';
import ChatScreen from '../screens/message/ChatScreen';
import BackupDetails from '../screens/message/backupchatsumaary/BackupDetails';
import GooglePage from '../screens/Brave/Google';
import { SafeAreaView } from 'react-native-safe-area-context';
import ChatUsers from '../screens/message/ChatUsers';
import { darkTheme } from '../services/paperTheme';
import Browser from '../screens/Brave/Browser';
import ShowHidePhotos from '../screens/gallery/ShowHidePhotos';
import callLayout from '../screens/call/callLayout';
import { Text } from 'react-native-paper';
  const LandingPage = () => {
    const colorScheme = useColorScheme();
        const Stack = createNativeStackNavigator();

    const MyTheme = colorScheme === 'dark' ? DarkTheme : DefaultTheme;
       

    return (
        <NavigationContainer theme={MyTheme} >
                    {/* <SafeAreaView   style={{ flex: 1, paddingTop: insets.top }}>   */}
 
        <SafeAreaView   style={{ flex: 1  }}>  
             <Stack.Navigator  initialRouteName='Google' screenOptions={{
                headerShown: true,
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
                <Stack.Screen name="ChatUsers" component={ChatUsers} options={{ headerShown: false }} />
                <Stack.Screen name="BackupDetails" component={BackupDetails} options={{ headerShown: true,title:'Backup chats' }} />  
                <Stack.Screen name="GalleryCapture" component={GalleryCapture} options={{ headerShown: true,title:'Gallery' }} />  
                <Stack.Screen name="ShowCaptureImage" component={ShowCaptureImage} options={{ headerShown: false,title:'Chat Image' }} /> 
                <Stack.Screen name="ShowHidePhotos" component={ShowHidePhotos} options={{  title:'Galley Hidden Image'}} />  
                <Stack.Screen name="Google" component={GooglePage} options={{ headerShown: false, }} /> 
                <Stack.Screen name="browsers" component={Browser} options={{ headerShown: false }}  />
                <Stack.Screen name="callLayout" component={callLayout} options={{ headerShown: false }}  /> 
                 {/* <Stack.Screen name="TestingCall" component={TestingCall} options={{ headerShown: false }}  />  */}
  
            </Stack.Navigator>  
                
          </SafeAreaView>
        </NavigationContainer>
    )
}

export default LandingPage 