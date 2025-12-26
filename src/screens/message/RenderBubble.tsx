import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { Bubble } from 'react-native-gifted-chat';

const RenderBubble = (props: any) => {
    var emoji = props.currentMessage.text;
    const codePoint1 = emoji?.codePointAt(0);
    var isEmojiHeight = (props.currentMessage.text == "❤" || emoji?.length == 2 && codePoint1 >= 10000);
    //console.log('isEmojiHeight before', isEmojiHeight)

    if (props.currentMessage?.image?.includes('data/Animation')) {
        isEmojiHeight = true;

    }
    return (
        <Bubble
            {...props}

            containerStyle={{
                right: {
                    borderRadius: 10,
                    //opacity:0.7
                },
                left: {
                    borderRadius: 10,
                   // opacity:0.7
                },
            }}
            wrapperStyle={{
                left: {
                    backgroundColor: props.currentMessage.isdelete ? '#FE9393' : isEmojiHeight ? "transparent" : '#2B6646',
                },
                right: {
                    backgroundColor: props.currentMessage.isdelete ? '#FE9393' : isEmojiHeight ? "transparent" : '#2B6646',
                },

            }}
            textProps={{
                style: {
                    color:   '#e9e7e7ff'  ,

                },
            }}
            textStyle={{
                left: {
                    color: '#e9e7e7ff',
                    fontWeight: '100',
                    fontFamily: 'Roboto-Regular',
                    fontSize: isEmojiHeight ? 90 : 16,
                    lineHeight: isEmojiHeight ? 100 : 20,
                },
                right: {
                    color:'#e9e7e7ff',
                    
                    fontWeight: '100',
                    fontFamily: 'Roboto-Regular',
                    fontSize: isEmojiHeight ? 90 : 16,
                    lineHeight: isEmojiHeight ? 100 : 20,
                },
            }}
            timeTextStyle={{
                 right: { color: '#838181ff', }
            }}
        />
    );
}

export default RenderBubble

