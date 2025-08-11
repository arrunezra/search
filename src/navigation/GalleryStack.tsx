import { View, Text, useColorScheme } from 'react-native';
import React, { useState } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { darkTheme, lightTheme } from '../services/paperTheme';
import { Icon } from 'react-native-paper';
import Albums from '../screens/gallery/Albums';
import Videos from '../screens/gallery/Videos';

const GalleryStack = () => {
  const Tab = createBottomTabNavigator();
  const colorScheme = useColorScheme();
  const [isDark, setIsDark] = useState<boolean>(colorScheme === 'dark');
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveBackgroundColor:  darkTheme.colors.inversePrimary ,
        tabBarInactiveBackgroundColor:  darkTheme.colors.primary ,
        tabBarActiveTintColor:   darkTheme.colors.onSurface,
        tabBarInactiveTintColor:  darkTheme.colors.onSurface , 
      }}
    >
      <Tab.Screen
        name="Albums"
        component={Albums}
        options={{
          tabBarLabel: 'Albums',
          tabBarIcon: ({ color, size }) => (
            <Icon
              source="view-gallery"
              color={ darkTheme.colors.onSurface
                  
              }
              size={32}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Video"
        component={Videos}
        options={{
          tabBarLabel: 'Videos',
          tabBarIcon: ({ color, size }) => (
            <Icon
              source="video"
              color={
                isDark
                  ? darkTheme.colors.surface
                  : lightTheme.colors.surface
              }
              size={32}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export default GalleryStack;
