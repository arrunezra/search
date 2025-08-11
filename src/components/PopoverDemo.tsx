import {
  StyleSheet,
  Text,
  View,
  Modal,
  Animated,
  Dimensions,
  PanResponder,
  TouchableOpacity,
  Keyboard,
} from 'react-native';
import React, {useState, memo, useEffect, useCallback, useRef} from 'react';
import YStack from './YStack';
import XStack from './XStack';
import PaperBtn from './PaperBtn';
import { Icon, IconButton } from 'react-native-paper';
import { darkTheme } from '../services/paperTheme';
  
const PopoverDemo = (prop: any) => {
  const {galleryDetailsPick} = prop;
const [modelOpen,setModelOpen] = useState(true)
  const translateY = useState(new Animated.Value(0))[0];

  const panResponder = PanResponder.create({
    onMoveShouldSetPanResponder: (evt, gestureState) => {
      return Math.abs(gestureState.dy) > 10; // Allow dragging if moved more than 10 pixels
    },
    onPanResponderMove: Animated.event([null, {dy: translateY}], {
      useNativeDriver: false,
    }),
    onPanResponderRelease: (evt, gestureState) => {
      if (gestureState.dy > 100) {
        // If dragged down more than 100 pixels, close the modal
        Animated.timing(translateY, {
          toValue: 500, // Move out of the screen
          duration: 300,
          useNativeDriver: true,
        }).start(() => {
            setModelOpen(false);
        });
      } else {
        // Otherwise, return the modal to its original position
        Animated.spring(translateY, {
          toValue: 0,
          friction: 5,
          tension: 100,
          useNativeDriver: true,
        }).start();
      }
    },
  });

  return (
    <Modal
      transparent={true}
      animationType="slide"
      visible={modelOpen}
      onRequestClose={() => {
         setModelOpen(false);
      }}>
      <YStack style={styles.modalBackground}>
        <Animated.View
          style={[styles.modalContainer, {transform: [{translateY}]}]}
          {...panResponder.panHandlers}>
          <View style={{  flexDirection:'row', alignContent:'center', justifyContent:'center',gap:10, marginTop:20}} >
               <IconButton
                style={{backgroundColor: darkTheme.colors.background  }}
                  icon= {()=>{
                   return <Icon source="image-album" 
                                    size={32}
                                    color={darkTheme.colors.onPrimaryContainer}
                              />
                  }}
                  size={48}
                  onPress={() =>  { 
                      galleryDetailsPick('photo');
                    setModelOpen(false);
                  }}
                  
                />
            <IconButton
                style={{backgroundColor: darkTheme.colors.background  }}
                  icon= {()=>{
                   return <Icon source="video" 
                                    size={32}
                                    color={darkTheme.colors.onPrimaryContainer}
                              />
                  }}
                  size={48}
                  onPress={() =>  { 
                     galleryDetailsPick('video');
                    setModelOpen(false);
                  }}
                  
                />
              <IconButton
                style={{backgroundColor: darkTheme.colors.background  }}
                  icon= {()=>{
                   return <Icon source="close-circle-outline" 
                                    size={32}
                                    color={darkTheme.colors.onPrimaryContainer}
                              />
                  }}
                  size={48}
                  onPress={() =>  { 
                    galleryDetailsPick('');
                setModelOpen(false);
                  }}
                  
                /> 
             
          </View>
        </Animated.View>
      </YStack>
    </Modal>
  );
};

export default memo(PopoverDemo);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBackground: {
    flex: 1,
    //backgroundColor: 'rgba(0, 0, 0, 0.5)', // Slightly darken background
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  modalContainer: {
    width: '100%',
    height: '30%',
    backgroundColor: '#2E6F4D', // Change back to white for better visibility
    //padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    elevation: 5, // Optional: add shadow effect for Android
  },
  modalText: {
    marginBottom: 20,
    fontSize: 18,
  },
  closeButton: {
    backgroundColor: 'blue',
    padding: 10,
    borderRadius: 5,
  },
  closeButtonText: {
    color: 'red',
  },
});
