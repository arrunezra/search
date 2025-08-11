 

import React from 'react';
import { View, ViewProps, ViewStyle, StyleProp, StyleSheet } from 'react-native';
import { darkTheme } from '../services/paperTheme';
  
 type YStackProps = {
  children: React.ReactNode;
  gap?: number;
  flex?: number;
  style?: StyleProp<ViewStyle>;
} & ViewProps;  

const YStack = ({
  children,
  gap = 0,
  flex = 1,
  style,
  ...rest // Capture all other View props
}: YStackProps) => {
  const baseStyle: ViewStyle = {
    flex,
    flexDirection: 'column',
    gap,
    backgroundColor: darkTheme.colors.background
  };

  return (
    <View style={[baseStyle, style]} {...rest}>
      {children}
    </View>
  );
};

export default YStack;



const styles = StyleSheet.create({})