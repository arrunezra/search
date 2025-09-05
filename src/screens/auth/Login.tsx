import { Alert, Dimensions, Image,  Keyboard,  ToastAndroid, View, } from 'react-native'
import React, { useEffect, useState } from 'react'

import logo from '../../assets/images/logomain.png'
import { get, getDatabase, onValue, push, ref, set, update } from 'firebase/database';
import _ from 'lodash';
import { setStoreObject } from '../../services/asyncstorge';
import DeviceInfo from 'react-native-device-info';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../redux/store/store';
import { fetchUserDetails } from '../../redux/reducer/userSlice';
import { FBDB } from '../../services/firebase/config';
import {  Card, Text, TextInput } from 'react-native-paper';
import YStack from '../../components/YStack';
import PTextBox from '../../components/PaperTextBox';
import TextTheme from '../../components/TextTheme';
import PaperBtn from '../../components/PaperBtn';
import XStack from '../../components/XStack';

const Login = (props: any) => {
    const { navigation } = props;
    const { width, height } = Dimensions.get('window');
    const [code, setCode] = useState('');
    const [status, setStatus] = useState<'off' | 'submitting' | 'submitted'>('off')
    const [name, setName] = useState('');
    const [mobileNumber, setMobileNumber] = useState('');
    const [ipAddress, setIPAddress] = useState<any>('')
    const dispatch = useDispatch<AppDispatch>();


    //const token = useGetToken()
    DeviceInfo.getIpAddress().then((ip) => {
        setIPAddress(ip)
    });
    const getUserDetails = async (userID: any) => { 
        try {
                     var snapshots = await FBDB.ref(`users/${userID}`).once('value')  ;                   
                    return snapshots.val() || null; // Return user details 
                    // const database = getDatabase(); 
                    // const userRef = ref(database, `users/${userID}`);
                    //  const snapshot = await get(userRef);
                     // if (!snapshot.exists()) { 
                    //     throw new Error('User not found');
                    // } 
                    // return snapshot.val(); // Return user details
                } catch (error: any) {
                    return null;
                 }

    }
    const getData = async () => {
        

            let userID = name.trim() + '-' + mobileNumber.trim();

            const database = getDatabase();
            //const loginUser  = await dispatch(fetchUserDetails(userID)).unwrap();
            var loginUser: any = await getUserDetails(userID);

            if ( loginUser != null) {
                if (
                    loginUser.friends &&
                    loginUser.friends.findIndex((f: any) => f.userID === userID) > 0
                ) {
                    // don't let user add a user twice
                    ToastAndroid.showWithGravity(
                        'Access denied...',
                        ToastAndroid.LONG,
                        ToastAndroid.CENTER,
                    );
                    setStatus('off');
                    return;
                    // Goes to login
                }
                if (userID == loginUser.userID && code == loginUser.code) {
                    loginUser.isLogin = true;

                    var adminUser: any = await getUserDetails('Arun-9786970050');
                    let chatusers: any = {};
                    var defaultUserIndex = _.findIndex(adminUser.friends, { 'isDefault': true });
                                            if (loginUser.role == 1) { 
                                                chatusers = adminUser.friends[defaultUserIndex];
                                        } else {
                                            chatusers = adminUser.friends[0];
                                        } 

                    let chatUser: any = loginUser.role == 1 ? chatusers : adminUser;
                    if(loginUser.userID == 'Arun-9786970050'){
                        chatUser = chatusers;
                    }
                    let newChatroomId = loginUser.role == 1 ? chatusers.name + "-AM" : loginUser.name + "-AM";
                    if (loginUser.userID == chatUser.userID) {
                        ToastAndroid.showWithGravity(
                            'don t let user add himself',
                            ToastAndroid.LONG,
                            ToastAndroid.CENTER,
                        ); return;
                    }
                    if (loginUser.friends == undefined || loginUser.friends.findIndex((f: any) => f.userID == chatUser.userID) == -1) {
                        // friend yarachum irukangalanu check pannuthu 
                        // create a chatroom and store the chatroom id

                        set(ref(database, 'chatrooms/' + newChatroomId), {
                            loginUser: loginUser.userID,
                            chatUser: chatUser.userID,
                            chat: [],
                            chatroomId: newChatroomId
                        });
                        const userFriends = chatUser.friends || [];
                        //join myself to this user friend list
                        update(ref(database, `users/${chatUser.userID}`), {
                            friends: [
                                ...userFriends,
                                {
                                    userID: loginUser.userID,
                                    name: loginUser.name,
                                    // avatar: myData.avatar,
                                    chatroomId: newChatroomId,
                                    isDefault: true
                                },
                            ],
                        });
                        const loginFriends = loginUser.friends || [];
                        //add this user to my friend list
                        update(ref(database, `users/${loginUser.userID}`), {
                            friends: [
                                ...loginFriends,
                                {
                                    userID: chatUser.userID,
                                    name: chatUser.name,
                                    //avatar: chatUser.avatar,
                                    chatroomId: newChatroomId,
                                    isDefault: true,
                                    brand: DeviceInfo.getBrand() + ' model ' + DeviceInfo.getModel(),
                                    ipaddress: ipAddress
                                },
                            ],
                        });
                    }
                    let loginToken = {
                        name: loginUser.name,
                        mobileNumber: loginUser.mobileNumber,
                        code: loginUser.code,
                        isLogin: loginUser.isLogin,
                        role: loginUser.role,
                        active: loginUser.active,
                        userID: userID,
                        chatroomId: newChatroomId,
                    }
                    setStoreObject('token', loginToken);
                    Keyboard.dismiss();
                    navigation.replace('ChatScreen', {
                        loginUser: loginToken,
                        chatUser: {
                            userID: chatUser.userID,
                            name: chatUser.name,
                            chatroomId: newChatroomId,
                        }
                    });

                } else {
                    Alert.alert('Invalid password')
                    setStatus('off');

                }
            } else {
                
                Alert.alert('Please check name and mobile number')
                }

            setStatus('off'); 


    }
     
    return (
 
      <Card elevation={4} {...props} style={{ height: height }}>
        <Card.Content>
          <View style={{ alignItems: 'center', gap: 10 }}>
            <Image
              source={require('../../assets/images/logomain.png')}
              style={{
                width: 100,
                height: 100,
              }}
            />

            <Text variant="displaySmall"> Meet me  </Text>
          </View>
          <View
            style={{
              minHeight: 650,
              gap: 12,
              marginTop: 10,
              alignContent: 'center',
              rowGap: 10,
            }}
          >
            <PTextBox
              label="Name"
              value={name}
              onChangeText={(Name: any) => {
                return setName(Name);
              }}
            />
            <PTextBox
              label="Mobile Number"
              keyboardType="numeric"
              value={mobileNumber}
              onChangeText={(mobile: any) => setMobileNumber(mobile)}
            />

            <PTextBox
              label="Code"
              keyboardType="numeric"
              value={code}
              onChangeText={(code: any) => setCode(code)}
            />

            <View style={{ marginTop: 20,flex: 1,flexDirection: 'row',   }}>
              <View></View>
              <View
                style={{ width: '90%', marginTop: 10, alignItems: 'flex-end' }}
              >
                <PaperBtn icon="camera" onPress={() => getData()}>
                  Chat Me
                </PaperBtn>
              </View>
            </View>
          </View>
        </Card.Content>
      </Card>
      // </YStack>
    );
}

export default Login

