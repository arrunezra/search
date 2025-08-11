import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Pressable,
} from 'react-native';
import React, { useState } from 'react';
import EmojiIconView from './keybord/EmojiIconView';
import GifView from './keybord/Gif/GifView';
import CustomStickers from './keybord/Animation/CustomStickers';
import { Icon } from 'react-native-paper';
import { darkTheme } from '../../services/paperTheme';
import { KeyboardAvoidingView } from "react-native-keyboard-controller";

const EmojiViewKeyboard = (props: any) => {
  const { onEmojiSet, openGifSearch } = props;
  const [selected, setSelected] = useState<string | null>('smile'); // State to track selected toggle
  const handleToggle = (key: string) => {
    if (selected === key) return;
    setSelected(key); 
  };

  return (
    <KeyboardAvoidingView
      behavior={"padding"}
      keyboardVerticalOffset={100}
      style={{flex:1,maxHeight:300}}
    >
    <View style={{ flex: 1,  marginTop: 5,backgroundColor: darkTheme.colors.background  }}>
      <View
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          display: 'flex',
          flexDirection: 'column',
          height: 40,
          //backgroundColor:'red',
        }}
      >
        <View
          style={{
            borderRadius: 25,
            borderWidth: 2,
            height: '100%',
            width: '60%',
            gap: 20,
            flexDirection: 'row',
            justifyContent: 'space-evenly',
            marginTop:5
          }}
        >
          
            <View style={{ display: 'flex', flexDirection: 'row', gap: 20 }}>
               {selected == 'gif' &&  <Pressable onPress={() => { openGifSearch(); }} >
                <Icon source="card-search" color={'white'} size={32} />
            </Pressable>}
                <TouchableOpacity
                style={{
                    backgroundColor: selected === 'smile' ? 'green' : 'transparent',
                    borderRadius: 20,
                    width: 32,
                    height: 32,
                    justifyContent: 'center',
                    alignItems: 'center',
                }}
                onPress={() => handleToggle('smile')}
                >
                <Icon source="emoticon-happy-outline" color={'white'} size={32} />
                </TouchableOpacity>
                <TouchableOpacity
                style={{
                    backgroundColor: selected === 'gif' ? 'green' : 'transparent',
                    borderRadius: 10,
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                }}
                onPress={() => handleToggle('gif')}
                >
                <Text style={{ fontSize: 18, color: 'white', fontWeight: 700 }}>
                    GIF
                </Text>
                </TouchableOpacity>
                <TouchableOpacity
                style={{
                    backgroundColor: selected === 'a' ? 'green' : 'transparent',
                    borderRadius: 10,
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                }}
                onPress={() => handleToggle('a')}
                >
                <Text style={{ fontSize: 18, color: 'white', fontWeight: 700 }}>
                    A
                </Text>
                </TouchableOpacity>
            </View>
            {/* <Icon source="delete" color={'white'} size={32} /> */}
        </View>
      </View>
       
      {selected == 'smile' && <EmojiIconView onEmojiSet={onEmojiSet} />}
      {selected == 'gif' && <GifView /> }
      {selected == 'a' && <CustomStickers />}
    </View>
    </KeyboardAvoidingView>
  );
};

export default EmojiViewKeyboard;

const styles = StyleSheet.create({});
