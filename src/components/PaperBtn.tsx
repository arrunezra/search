import React from 'react';
import { StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { Button, ButtonProps, useTheme } from 'react-native-paper';
 
type PaperBtnProps = {
  text?: string;
  fontSize?: number;
  btnStyle?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
  icon?: string | ((props: { size: number; color: string }) => React.ReactNode);
  onPress?: () => void;
} & Omit<ButtonProps, 'children' | 'style'>;

const PaperBtn: React.FC<PaperBtnProps> = ({
  text,
  fontSize,
  btnStyle,
  children,
  icon,
  onPress,
  ...buttonProps
}) => {
  const theme = useTheme();
  
  return (
    <Button
      icon={icon}
      style={[
        styles.defaultStyle,
        {
          borderRadius: theme.roundness,
        },
        btnStyle,
        
      ]}
      labelStyle={{
        fontSize: fontSize || 14,
        color: theme.colors.onSurface,
      }}
      contentStyle={{  backgroundColor: theme.colors.primaryContainer }}
       mode="contained"
      onPress={onPress}
      {...buttonProps}
    >
      {children || text}
    </Button>
  );
};

export default PaperBtn;

const styles = StyleSheet.create({
  defaultStyle: {
    //marginVertical: 8,
    //paddingVertical: 2,
  },
});