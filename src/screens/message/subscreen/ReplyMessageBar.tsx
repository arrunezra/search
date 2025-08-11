import React from 'react';
import { Text, StyleSheet, View, Image, TouchableOpacity } from 'react-native';
import { Icon } from 'react-native-paper';
import TextTheme from '../../../components/TextTheme';
 

type ReplyMessageBarProps = {
    clearReply: () => void;
    message: { text: string };
};

const ReplyMessageBar = ({ clearReply, message }: ReplyMessageBarProps) => {
    //console.log('reply message', message)
    return (
        <View style={styles.container}>
            <View style={styles.replyImageContainer}>
                {/* <Image
                    style={styles.replyImage}
                    source={require('../../../assets/images/logo.png')}
                /> */}
                
                <Icon source="reply" color={'#366A4E'} size={32} />
            </View>

            <View style={styles.messageContainer}>
                <TextTheme text={message.text}/>   
            </View>

            <TouchableOpacity style={styles.crossButton} onPress={clearReply}>
                 <Icon source="close-circle-outline" color={'#366A4E'} size={32} />

            </TouchableOpacity>
        </View>
    );
};

export default ReplyMessageBar;

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: 'lightgrey',
        height: 50,
    },
    replyImage: {
        width: 20,
        height: 20,
    },
    replyImageContainer: {
        paddingLeft: 8,
        paddingRight: 6,
        borderRightWidth: 2,
        //borderRightColor: '#2196F3',
        marginRight: 6,
        height: '100%',
        justifyContent: 'center',
    },
    crossButtonIcon: {
        width: 24,
        height: 24,
    },
    crossButton: {
        padding: 6,
        marginRight: 10
    },
    messageContainer: {
        flex: 1,
    },
});