import { Alert, AppState, BackHandler, FlatList, Pressable, StyleSheet, View } from 'react-native'
import React, { useCallback, useEffect, useState } from 'react'
import { get, getDatabase, query, ref, update } from 'firebase/database';
import TextTheme from '../../components/TextTheme';
import { fetchMessagesTempShow } from '../../redux/thunk/chat';
import { setMessages } from '../../redux/reducer/chatSlice';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../../redux/store/store';
import { Avatar, FAB } from 'react-native-paper';
import YStack from '../../components/YStack';
 
const ChatUsers = (props: any) => {
    const { navigation } = props;
    const database = getDatabase();
    const [users, setUsers] = useState<any>([]); // means logindata
    const [adminDetails, setAdminDetails] = useState<any>([]);
    const [appState, setAppState] = useState(AppState.currentState);
    const dispatch = useDispatch<AppDispatch>();

    const handleChange = (nextAppState: any) => {

        if (appState.match(/inactive|background/) && nextAppState === 'active') {
            // You can call a function here to refresh data or perform specific actions  
        } else if (nextAppState.match(/inactive|background/)) {
            navigation.goBack();
        }
        setAppState(nextAppState);
    }
    useEffect(() => {
        const subscription = AppState.addEventListener('change', handleChange);

        return () => {
            // Clean up the event listener on unmount  
            subscription.remove();
        };
    }, []);
    const fetchMessagesData = useCallback(async () => {
        try {
            const snapshot = await get(query(ref(database, 'users/Arun-9786970050'))).catch(e => { return e; })
            //console.log('error fetchMessages')
            //console.log('fetchMessages ', snapshot.val())
            var item = snapshot.val();
            setUsers(item.friends);
            setAdminDetails(item);
            return snapshot.val()
        } catch (error) {
            //console.log('error fetchMessages', error)
        }

    }, []);
    useEffect(() => {
        fetchMessagesData();
    }, [])
    const getUserDetails = async (userID: any) => {
        const database = getDatabase();

        const adminSnapshot = await get(ref(database, 'users/' + userID)).catch(e => {
            return e;
        })
        return adminSnapshot.val();
    }
    const handlePress = () => {
        // Handle the FAB press action here, e.g. navigate to another screen  
        //console.log('FAB pressed!');
        navigation.navigate('SignUp');
    };
    const renderUser = (props: any) => {
        //console.log('props', props)
        const { item } = props;
        let avatarSource;

        if (item.key != 'avatar') {
            avatarSource = require('../../assets/images/defaultavatar.jpeg');
        } else {
            avatarSource = { uri: item.avatar };
        }
        

        return (
            <Pressable key={props.index}
                delayLongPress={500}
                onLongPress={async () => {

                    Alert.alert('Set default chat user', "", [
                        {
                            text: 'Cancel',
                            onPress: () => console.log('Cancel Pressed'),
                            style: 'cancel',
                        },
                        {
                            text: 'OK', onPress: () => {
                                const database = getDatabase();
                                var updatedArray: any;
                                updatedArray = users.map((obj: any) => {
                                    if (obj.userID === item.userID) {
                                        obj.isDefault = true;
                                        return obj;
                                    } else {
                                        obj.isDefault = false;
                                        return obj;
                                    }
                                });
                                var arrayRefs = ref(database, 'users/Arun-9786970050')
                                update(arrayRefs, { friends: [...updatedArray] })
                                    .then(() =>{ console.log('update')
                                        BackHandler.exitApp()
                                    })
                                    .catch(error => console.error('error', error));
                            }
                        },
                    ]);

                }}
                onPress={async () => {
                    //console.log('adminDetails',adminDetails)
                    //console.log('item',item)
                    let loginToken = {
                    name: adminDetails.name,
                    mobileNumber: adminDetails.mobileNumber,
                    code: adminDetails.code,
                    isLogin: adminDetails?.isLogin,
                    role: adminDetails.role,
                    active: adminDetails.active,
                    userID: adminDetails.userID,
                    chatroomId: item.chatroomId,
                }
                 
                navigation.navigate('ChatScreen', {
                    loginUser: loginToken,
                    chatUser: item
                });
    
                   
                }}
                style={styles.row}
            >
                <Avatar.Image style={{marginRight:12}} size={32} source={ require('../../assets/images/defaultavatar.jpeg')} /> 
                
                <TextTheme fontSize={16} keys={props.index + item.name} text={'NoxAd' + item.name + 'MnbCd'} />

            </Pressable>

        );
    };
    return (

        <YStack>
            <FlatList
                data={users}
                renderItem={renderUser}
                keyExtractor={item => item?.userID}
                style={{ position: 'relative' }}
            />
             <FAB
                style={styles.fab}
                icon="plus"
                onPress={handlePress}
            />
        </YStack>
    )
}

export default ChatUsers

const styles = StyleSheet.create({
    avatar: {
        marginRight: 10,
        objectFit: 'fill'
    },
    row: {
        flexDirection: 'row',
        padding: 15,
        alignItems: 'center',
        borderBottomColor: '#cacaca',
        borderBottomWidth: 1,
    },
    addUser: {
        flexDirection: 'row',
        padding: 10,
    },
    fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: '#6200ee',
  },

});
