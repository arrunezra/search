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
import MyGif from './keybord/OwnGif/MyGif';

const EmojiViewKeyboard = (props: any) => {
  const { onEmojiSet, openGifSearch,loginUser } = props;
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
          height: 45,
          alignContent:'center'

         }}
      >
        <View
          style={{
            borderRadius: 25,
            borderWidth: 2,
            height: '100%',
            width: '70%',
            gap: 10,
            flexDirection: 'row',
            justifyContent: 'space-evenly',
            marginTop:5
          }}
        >
           
               {/* {selected == 'gif' &&  <Pressable onPress={() => { openGifSearch(); }} >
                <Icon source="card-search" color={'white'} size={32} />
            </Pressable>} */}

             {selected == 'gif' && <TouchableOpacity
                style={{
                     borderRadius: 10,
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                }}
                onPress={() => openGifSearch()}
                >
                <Icon source="card-search" color={'white'} size={32} />
                </TouchableOpacity>}

                <TouchableOpacity
                style={{
                    backgroundColor: selected === 'smile' ? 'green' : 'transparent',
                    borderRadius: 10,
                    paddingHorizontal: 10,
                    paddingVertical: 5,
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
                 <Icon source="file-gif-box" color={'white'} size={32} /> 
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

                { loginUser?.userID == "Arun-9786970050" && <TouchableOpacity
                style={{
                    backgroundColor: selected === 'cg' ? 'green' : 'transparent',
                   borderRadius: 10,
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                }}
                onPress={() => handleToggle('cg')}
                >
                <Icon source="image-album" color={'white'} size={32} />
                </TouchableOpacity> }
         </View>
      </View>
       
      {selected == 'smile' && <EmojiIconView onEmojiSet={onEmojiSet} />}
      {selected == 'gif' && <GifView /> }
      {selected == 'a' && <CustomStickers />}
      { selected == 'cg' && <MyGif />}
    </View>
    </KeyboardAvoidingView>
  );
};

export default EmojiViewKeyboard;

const styles = StyleSheet.create({});
