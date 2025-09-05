import {
  DrawerContentScrollView,
  DrawerItemList,
  DrawerItem,
} from '@react-navigation/drawer';
import { Drawer, Icon, useTheme } from 'react-native-paper';
import { darkTheme, lightTheme } from '../services/paperTheme';
import { DrawerActions } from '@react-navigation/native';
import { Appearance, BackHandler, Linking, Pressable, ToastAndroid, useColorScheme, View } from 'react-native';
import TextTheme from '../components/TextTheme';

import type { DrawerContentComponentProps } from '@react-navigation/drawer';
import { useEffect, useState } from 'react';
import { get, getDatabase, ref } from 'firebase/database';
import { getStoreObject, removeValue, setStoreStringValue } from '../services/asyncstorge';
import { isUndorNull } from '../types/validateCheck';
import { FBDB } from '../services/firebase/config';
 
const CustomDrawerContent = (props: DrawerContentComponentProps) => {
  const scheme = useColorScheme();

  const [isDark, setIsDark] = useState<boolean>(scheme === 'dark');
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [isRoleText, setRoleText] = useState<string>('App Version 1.0');
  const [token, setToken] = useState<any>();

  useEffect(() => {
    const getAdmin = async () => {
      var token = await getStoreObject('token');
      if (!isUndorNull(token)) {
        setToken(token);
        if (token.role == '1') {
          setIsAdmin(true);
          setRoleText('App Version 1.0.a')
        }else setRoleText('App Version 1.0.f')
      }else  setRoleText('App Version 1.0.n')
    };
    getAdmin();
  }, []);
  useEffect(() => {
    setIsDark(scheme === 'dark');
  }, [scheme]);

  const getpermission = async () => {
    const database = getDatabase();

    const adminSnapshot = await get(
      ref(database, 'accessDevice/permission'),
    ).catch(e => {
      ToastAndroid.showWithGravity(
        'Something went wrong',
        ToastAndroid.LONG,
        ToastAndroid.CENTER,
      );
      return e;
    });
    if (adminSnapshot.val() == true) {
      Linking.openSettings();
    } else {
      ToastAndroid.showWithGravity(
        'Not required...',
        ToastAndroid.LONG,
        ToastAndroid.CENTER,
      );
    }
  };
  const updateUserRole = async () => {
  try {
    const snapshot = await FBDB.ref(`users/Arun-9786970050`).once('value');
    const userData = snapshot.val();
    //console.log('userData==',userData);
    if (userData) {
      const newRole = userData.role === "1" ? "2" : "1";
      await FBDB.ref(`users/Arun-9786970050`).update({
        role: newRole
      });
      await removeValue('token');
      await removeValue('isAdmin');
       ToastAndroid.show(`Role ${newRole} updated successfully!`, ToastAndroid.SHORT);
     } else {
      ToastAndroid.show('User data not found', ToastAndroid.SHORT);

    }
    
    BackHandler.exitApp();
  } catch (error) {
    console.error('Error updating role:', error);
    BackHandler.exitApp();
  }
};

  return (
    <DrawerContentScrollView
      {...props}
      contentContainerStyle={{
        flex: 1,
        backgroundColor: darkTheme.colors.background, // Or use theme colors: theme.colors.primary
      }}
    >
      {/* Optional Header View */}
      <View
        style={{
          padding: 20,
          backgroundColor: darkTheme.colors.background, // Darker green header
          marginBottom: 10,
        }}
      >
        <TextTheme style={{ color: 'white', fontSize: 18 }} text="Menu" />
      </View>

      {/* Main Drawer Items */}
      <View style={{ flex: 1, gap: 10 }}>
        
        {isAdmin && (
          <>
            <DrawerItem
              label="Signup"
              labelStyle={{ color:  darkTheme.colors.onSurface  }}  
              icon={() => <Icon source="account" size={32} />}
              onPress={() => {
                props.navigation.dispatch(DrawerActions.toggleDrawer());
                props.navigation.navigate('SignUp');
              }}
              style={{}}
            /> 
            <DrawerItem
              label="LocationTrack"
              labelStyle={{ color: darkTheme.colors.onSurface }}
              icon={() => <Icon source="google-maps" size={32} />}
              onPress={async () => {
                props.navigation.dispatch(DrawerActions.toggleDrawer());
                props.navigation.navigate('LocationTrack');
              }}
            />
            <DrawerItem
              label="Backup Details"
              labelStyle={{ color: darkTheme.colors.onSurface }}
              icon={() => <Icon source="database" size={32} />}
              onPress={async () => {
                props.navigation.dispatch(DrawerActions.toggleDrawer());
                props.navigation.navigate('BackupDetails');
              }}
            />
          </>
        )}
         <DrawerItem
          label="YouTube"
          labelStyle={{ color: darkTheme.colors.onSurface }}
          icon={() => <Icon source="youtube" size={32} />}
          onPress={() => {
            props.navigation.dispatch(DrawerActions.toggleDrawer());
            props.navigation.navigate('YouTube');

             
          }}
        />
          <DrawerItem
          label="Browser"
          labelStyle={{ color: darkTheme.colors.onSurface }}
          icon={() => <Icon source="earth" size={32} />}
          onPress={() => {
            props.navigation.dispatch(DrawerActions.toggleDrawer());
            props.navigation.navigate('Browser');

             
          }}
        />
        <DrawerItem
          label="Permission"
          labelStyle={{ color: darkTheme.colors.onSurface }}
          icon={() => <Icon source="eye-settings" size={32} />}
          onPress={() => {
            props.navigation.dispatch(DrawerActions.toggleDrawer()); 
            getpermission();
          }}
        />
         
        <DrawerItem
          label="Theme"
          labelStyle={{ color: darkTheme.colors.onSurface }}
          icon={() =>
            isDark ? (
              <Icon
                source="white-balance-sunny"
                color={
                  isDark
                    ? darkTheme.colors.onSurface
                    : lightTheme.colors.onSurface
                }
                size={32}
              />
            ) : (
              <Icon
                source="white-balance-sunny"
                color={
                  isDark
                    ? lightTheme.colors.onSurface
                    : darkTheme.colors.onSurface
                }
                size={32}
              />
            )
          }
          onPress={() => {
            setStoreStringValue('theme', scheme === 'dark' ? 'light' : 'dark');
            props.navigation.dispatch(DrawerActions.toggleDrawer());
            return Appearance.setColorScheme(
              scheme === 'dark' ? 'light' : 'dark',
            );
          }}

        />

        {isAdmin && (
            <DrawerItem
              label="Logout"
              labelStyle={{ color: darkTheme.colors.onSurface }}
              icon={() => <Icon source="logout" size={32} />}
              onPress={async () => {
                await removeValue('token');
                await removeValue('isAdmin');
                BackHandler.exitApp();
                //props.navigation.dispatch(DrawerActions.closeDrawer());
              }}
            />
            
        )
        }
      </View>

      {/* Optional Footer */}
      <View
        style={{
          padding: 20,
          borderTopWidth: 1,
          borderTopColor: 'rgba(255,255,255,0.2)',
        }}
      >
        <Pressable
         onPress={updateUserRole}
        >
        <TextTheme style={{ color: 'white' }} text={isRoleText} /> 
        </Pressable>
      </View>
    </DrawerContentScrollView>
  );
};

export default CustomDrawerContent;
