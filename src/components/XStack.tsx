 

import React from 'react';
import { View, ViewProps, ViewStyle, StyleProp, StyleSheet } from 'react-native';
import { darkTheme } from '../services/paperTheme';
  
 type XStackProps = {
  children: React.ReactNode;
  gap?: number;
  flex?: number;
  style?: StyleProp<ViewStyle>;
} & ViewProps;  

const XStack = ({
  children,
  gap = 0,
  flex = 1,
  style,
  ...rest // Capture all other View props
}: XStackProps) => {
  const baseStyle: ViewStyle = {
    flex,
    flexDirection: 'row',
    gap,
    backgroundColor: darkTheme.colors.background
  };

  return (
    <View style={[baseStyle, style]} {...rest}>
      {children}
    </View>
  );
};

export default XStack;



const styles = StyleSheet.create({})