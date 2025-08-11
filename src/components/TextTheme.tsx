import { StyleProp, StyleSheet, TextStyle, View } from 'react-native';
import React from 'react';
 import { ThemeProp } from 'react-native-paper/lib/typescript/types';
import { darkTheme } from '../services/paperTheme';
import { Text } from 'react-native-paper';
 
type TextThemeProps = {
  text: string;
  fontSize?: number;
  bold?: boolean;
  italic?: boolean;
  color?: string; 
   theme?: ThemeProp;
  style?: StyleProp<TextStyle>
  keys?: string;
}  ;

const TextTheme: React.FC<TextThemeProps> = ({
  text,
  fontSize = 14,
  bold = false,
  italic = false,
  color,
  style, 
  keys,
  ...props
  
}) => {
   return (
    <Text
      style={[
        styles.defaultStyle,
        {
          fontSize,
          color: color || darkTheme.colors.onPrimary,
          fontWeight: bold ? 'bold' : 'normal',
          fontStyle: italic ? 'italic' : 'normal',
        },
        style,
      ]}
      {...props}
    >
     {  text}
    </Text>
  );
};

export default TextTheme;

const styles = StyleSheet.create({
  defaultStyle: {
    // Add any default styles you want applied to all text
    lineHeight: 20, // Better readability
  },
});