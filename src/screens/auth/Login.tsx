import {
  Alert,
  Dimensions,
  Image,
  Keyboard,
  ToastAndroid,
  View,
} from 'react-native';
import React, { useState } from 'react';

import _ from 'lodash';
import { setStoreObject } from '../../services/asyncstorge';
import DeviceInfo from 'react-native-device-info';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../../redux/store/store';
import { FBDB } from '../../services/firebase/config';
import { Card, Text } from 'react-native-paper';
import PTextBox from '../../components/PaperTextBox';
import PaperBtn from '../../components/PaperBtn';
import { runTransaction } from '@react-native-firebase/database';
 
const Login = (props: any) => {
  const { navigation } = props;
  const { width, height } = Dimensions.get('window');
  const [code, setCode] = useState('');
  const [status, setStatus] = useState<'off' | 'submitting' | 'submitted'>(
    'off',
  );
  const [name, setName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [ipAddress, setIPAddress] = useState<any>('');
  const dispatch = useDispatch<AppDispatch>();

  //const token = useGetToken()
  DeviceInfo.getIpAddress().then(ip => {
    setIPAddress(ip);
  });
  const getUserDetails = async (userID: any) => {
    try {
      
      var snapshots = await FBDB.ref(`users/${userID}`).once('value');
         if(!snapshots.exists()){
                return null;
             } 
             let userDetails = snapshots.val();
              userDetails.friends = Object.entries(userDetails?.friends).map(([id, friendData]) => ({
                id: id,  
                ...(friendData as any)  
              }));  
            
              
            return userDetails || null; 
      
    } catch (error: any) {
      return null;
    }
  };
  const LoginSubmit = async () => {
    let userID = name.trim() + '-' + mobileNumber.trim();
debugger
    //const loginUser  = await dispatch(fetchUserDetails(userID)).unwrap();
    var loginUser: any = await getUserDetails(userID);
    let loginfriends: any = [];

    if (loginUser != null) {  
      loginfriends = loginUser?.friends || [];
      if (loginfriends?.findIndex((f: any) => f.userID === userID) > 0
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
      if (userID == loginUser?.userID && code == loginUser?.code) {
        loginUser.isLogin = true;

        var adminUser: any = await getUserDetails('Arun-9786970050'); 
        let chatusers: any = {};
       
        var defaultUser = null;
        let adminfriends: any = [];
        adminfriends = adminUser?.friends || [];

        if (loginUser.role == '1' || loginUser.role == 1) {
           var defaultUserIndex = _.findIndex(adminfriends, { isDefault: true, });
          if(defaultUserIndex === -1){
            defaultUser = await getUserDetails('Default User-123456789');
            chatusers = defaultUser;

          }else{
          chatusers = adminfriends[defaultUserIndex];

          }
        } else {
          var defaultUserIndex = _.findIndex(loginfriends, { userID: 'Arun-9786970050', }); 
          chatusers = loginfriends[defaultUserIndex];
        }

        let chatUser: any = loginUser.role == 1 ? chatusers : adminUser;
        if (loginUser.userID == 'Arun-9786970050') {
          chatUser = chatusers;
        }
        let newChatroomId =
          loginUser.role == 1 ? chatusers.name + '-AM' : loginUser.name + '-AM';
        if (loginUser.userID == chatUser.userID) {
          ToastAndroid.showWithGravity(
            'don t let user add himself',
            ToastAndroid.LONG,
            ToastAndroid.CENTER,
          );
          return;
        }
        if (loginfriends?.findIndex( (f: any) => f.userID == chatUser.userID, ) == -1 ) {
           
          FBDB.ref(`chatrooms/${newChatroomId}`).set({
              loginUser: loginUser.userID,
              chatUser: chatUser.userID,
              chat: [],
              chatroomId: newChatroomId,
            })
            .then(() => console.log('Chatroom created successfully'))
            .catch(error => console.error('Error creating chatroom:', error));
            


          //join myself to this user friend list
              await FBDB.ref(`users/${chatUser.userID}/friends`)
                  .push()
                  .set({
                      userID: loginUser.userID,
                      name: loginUser.name,
                      chatroomId: newChatroomId,
                      isDefault: true,
                    }); 


     
           //add this user to my friend list 
          await FBDB.ref(`users/${loginUser.userID}/friends`).push().set({
                      userID: chatUser.userID,
                      name: chatUser.name,
                      //avatar: chatUser.avatar,
                      chatroomId: newChatroomId,
                      isDefault: true,
                      brand:  DeviceInfo.getBrand() + ' model ' + DeviceInfo.getModel(),
                      ipaddress: ipAddress,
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
        };
        setStoreObject('token', loginToken);
        Keyboard.dismiss();
        navigation.replace('ChatScreen', {
          loginUser: loginToken,
          chatUser: {
            userID: chatUser.userID,
            name: chatUser.name,
            chatroomId: newChatroomId,
          },
        });
      } else {
        Alert.alert('Invalid password');
        setStatus('off');
      }
    } else {
      Alert.alert('Please check name and mobile number');
    }

    setStatus('off');
  };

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

          <Text variant="displaySmall"> Meet me </Text>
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

          <View style={{ marginTop: 20, flex: 1, flexDirection: 'row' }}>
            <View></View>
            <View
              style={{ width: '90%', marginTop: 10, alignItems: 'flex-end' }}
            >
              <PaperBtn icon="camera" onPress={() => LoginSubmit()}>
                Chat Me
              </PaperBtn>
            </View>
          </View>
        </View>
      </Card.Content>
    </Card>
    // </YStack>
  );
};

export default Login;
