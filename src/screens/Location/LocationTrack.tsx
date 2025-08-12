import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  PermissionsAndroid,
  Platform,
  TextInput,
  Alert,
  TouchableOpacity,
  ToastAndroid,
  useColorScheme,
} from 'react-native';
//import Clipboard from '@react-native-clipboard/clipboard';
import XStack from '../../components/XStack';
import YStack from '../../components/YStack';
import { Icon } from 'react-native-paper';
import { darkTheme, lightTheme } from '../../services/paperTheme';

const LocationTrack = (props: any) => {
  const { navigation } = props;
  const [location, setLocation] = useState<any>(null);
  const [errorMessage, setErrorMessage] = useState<any>(null);
  const [latitude, setLatitude] = useState<any>(null);
  const [longitude, setLongitude] = useState<any>(null);
  const scheme = useColorScheme();

  const [isDark, setIsDark] = useState<boolean>(scheme === 'dark');
  // useEffect(() => {
  // Geolocation.setRNConfiguration(
  //     {
  //         skipPermissionRequests: false,
  //         authorizationLevel: 'auto',
  //         enableBackgroundLocationUpdates: true,
  //         locationProvider: 'auto',
  //     }
  // )

  // const getCurrentLocation = () => {
  //     Geolocation.getCurrentPosition(
  //         (position: any) => {
  //             console.log(position.coords.latitude);
  //             const { latitude, longitude } = position.coords;
  //             setLocation({ latitude, longitude });
  //             var ddd = position.coords.latitude
  //             setLatitude(ddd);

  //             setLongitude(position.coords.longitude);
  //         },
  //         (error) => {
  //             //Alert.alert('Error', error.message);
  //             console.log(error.message);
  //         },
  //         //{ enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 },
  //     );
  // };
  // getCurrentLocation();

  // const watchId = Geolocation.watchPosition(
  //     (position: any) => {
  //         console.log('watchId')
  //         const { latitude, longitude } = position.coords;
  //         setLocation({ latitude, longitude });
  //     },
  //     (error: any) => {
  //         setErrorMessage(error.message);
  //     },
  //     {
  //         enableHighAccuracy: true,
  //         distanceFilter: 0, // Update if location changes
  //         interval: 5000, // Update every 5 seconds
  //         fastestInterval: 2000, // Fastest update every 2 seconds
  //     }
  // );
  // }, [])

  return (
    <YStack style={{ alignItems: 'center' }}>
      <View
        style={{
          flexDirection: 'row',
          gap: 30,
          alignContent: 'center',
          justifyContent: 'center',
          marginTop: 20,
          backgroundColor: darkTheme.colors.background
        }}
      >
        <TouchableOpacity
          onLongPress={async () => {
            navigation.navigate('GalleryCapture', { type: 'gallery' });
          }}
          delayLongPress={500}
        >
          <Icon source="album" color={darkTheme.colors.onPrimary} size={48} />
        </TouchableOpacity>

        <TouchableOpacity
          onLongPress={async () => {
            navigation.navigate('GalleryCapture', { type: 'chat' });
          }}
          delayLongPress={500}
        >
          <Icon source="message" color={darkTheme.colors.onPrimary} size={48} />
        </TouchableOpacity>

        <TouchableOpacity
          onLongPress={async () => {
            navigation.navigate('GalleryCapture', { type: 'autosave' });
          }}
          delayLongPress={500}
        >
          <Icon
            source="content-save"
            color={darkTheme.colors.onPrimary}
            size={48}
          />
        </TouchableOpacity>
        
         <TouchableOpacity
          onLongPress={async () => {
            navigation.navigate('ShowHidePhotos', { type: 'view' });
          }}
          delayLongPress={500}
        >
          <Icon
            source="folder-eye-outline"
            color={darkTheme.colors.onPrimary}
            size={48}
          />
        </TouchableOpacity>

      </View>
    </YStack>
  );
};

export default LocationTrack;
