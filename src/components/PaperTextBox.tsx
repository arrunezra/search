import { StyleProp, StyleSheet, Text, useColorScheme, View, ViewStyle } from 'react-native'
import React, { useState } from 'react'
 import { TextInput } from 'react-native-paper';
import { darkTheme, lightTheme } from '../services/paperTheme';
   


const PTextBox: React.FC<PTextBoxProps> = ({
  text,
  keys,
  fontSize,
  style,
  onChangeText,
  value,
  placeholder,
  label='',
  keyboardType = "default" ,
  
}) => {
 return <TextInput key={keys}
        label={label}
        mode={'outlined'}
        onChangeText={onChangeText}
        textColor={darkTheme.colors.onSurface}
        keyboardType={keyboardType}
        cursorColor={darkTheme.colors.tertiary}
        selectionColor={darkTheme.colors.primaryContainer}
        placeholder={placeholder}
        value={value}
        style={[
            {
                fontSize,
                backgroundColor:  darkTheme.colors.primary
            },
            styles.defaultStyle,
            style,
        ]}
    >{text}</TextInput>;
}
export default PTextBox
interface PTextBoxProps {
  text?: string;
  keys?: string;
  fontSize?: number;
  style?: StyleProp<ViewStyle>;
  onChangeText?: (text: string) => void;
  value?: string;
  placeholder?: string;
  keyboardType?:keyboardType,
  label?:string
}
  type  keyboardType = "default" | "numeric"
const styles = StyleSheet.create({
    defaultStyle: {

    },
})