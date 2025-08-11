import { View, Text } from 'react-native';
import React, { useState } from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import CustomDrawerContent from './CustomDrawerContent';
import GalleryStack from './GalleryStack';
// import SaveCamera from '../screens/camera/SaveCamera';
import Braveweb from '../screens/Brave/Braveweb';
import Browser from '../screens/Brave/Browser';
import { Icon } from 'react-native-paper';
import { darkTheme } from '../services/paperTheme';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

const DrawerLayout = () => {
  const Drawer = createDrawerNavigator();

  return (
    <GestureHandlerRootView>
      <Drawer.Navigator
      
        screenOptions={{ 
           drawerStyle: {
            backgroundColor:darkTheme.colors.background, // Or any green shade you prefer
            },
          drawerActiveBackgroundColor: darkTheme.colors.inversePrimary, 
          drawerActiveTintColor: darkTheme.colors.onSurface,
          drawerInactiveTintColor: darkTheme.colors.onSurface,
        }}
         drawerContent={(props: any) => <CustomDrawerContent {...props} />}
      >
        <Drawer.Screen
          options={{
            headerShown: false,
            drawerIcon: () => <Icon source="image-album" size={32} />,
          }}
          name="Gallery"
          component={GalleryStack}
        /> 
        <Drawer.Screen
          name="YouTube"
          options={{
            headerShown: false,
            drawerIcon: () => <Icon source="youtube" size={32} />,
          }}
          component={Braveweb}
        />
        <Drawer.Screen
          name="Browser"
          options={{
            headerShown: false,
            drawerIcon: () => <Icon source="earth" size={32} />,
          }}
          component={Browser}
        />
      </Drawer.Navigator>
    </GestureHandlerRootView>
  );
};

export default DrawerLayout;
