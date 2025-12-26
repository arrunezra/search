import {
  Alert,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  useColorScheme,
  View,
} from 'react-native';
import React, { useEffect, useMemo, useState } from 'react';
import logo from '../../assets/images/logomain.png';
import { get, getDatabase, ref, set } from 'firebase/database';
import _, { ceil } from 'lodash';
import { Button, Card, Text, TextInput } from 'react-native-paper';
import YStack from '../../components/YStack';
import { Dropdown } from 'react-native-element-dropdown';
import {
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { darkTheme, lightTheme } from '../../services/paperTheme';
import PTextBox from '../../components/PaperTextBox';
import PaperBtn from '../../components/PaperBtn';
import { getFriendDetails } from '../../services/message/functions';
import { FBDB } from '../../services/firebase/config';

const SignUp = (props: any) => {
  const { navigation } = props;
  const [orientation, setOrientation] = useState(
    Dimensions.get('window').height > Dimensions.get('window').width
      ? 'portrait'
      : 'landscape',
  );
  const { width, height } = Dimensions.get('window');
  const [status, setStatus] = useState<'off' | 'submitting' | 'submitted'>(
    'off',
  );
  const [name, setName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [code, setCode] = useState('');
  const [role, setRole] = React.useState('Friends');
  //const allUsers = useFindAllUsers().users;
  const items = [
    { role: '1', name: 'Admin' },
    { role: '2', name: 'Friends' },
    { role: '3', name: 'Guest' },
  ];
  useEffect(() => {
    const onChange = ({ window }: any) => {
      const newOrientation =
        window.height > window.width ? 'portrait' : 'landscape';
      setOrientation(newOrientation);
    };
    //list.current?.render();
    const orientationEventListener = Dimensions.addEventListener(
      'change',
      onChange,
    );
    return () => orientationEventListener.remove();
  }, [width, height]);

  const submit = async () => { 
    const randomNumbers = [];
    let count = 6,
      min = 1,
      max = 9;
    for (let i = 0; i < count; i++) {
      const randomNumber = Math.floor(Math.random() * (max - min + 1)) + min;
      randomNumbers.push(randomNumber);
    }
    //role
    // 1 = admin
    // 2. chat
    // 3 guest

    //1. Active
    //2. Deactive
    let userID = name.trim() + '-' + mobileNumber.trim();
    const database = getDatabase();
    const mySnapshot = await get(ref(database, `users/${userID}`));
    let findUser = mySnapshot.val();
    if (findUser) {
      // if (findUser.friends && findUser.friends.findIndex((f: any) => f.userID === userID) > 0) {
      //     // don't let user add a user twice
      //     return;
      // }

      navigation.navigate('Login');
      setStatus('off');
    } else {
      try {
      var randomNum = randomNumbers.join('');
        var loginUser: any  = {};
       const testFriendKey = FBDB.ref().push().key ??'';

      var userData = {
        name: name.trim(),
        mobileNumber: mobileNumber.trim(),
        code: randomNum,
        isLogin: false,
        role: role,
        active: 1,
        userID: userID,
        friends:{ 
            [testFriendKey]: {
                    userID:  'Test', 
                    isDefault:false
                  }
        }
      };
      setCode(randomNum);
      await FBDB.ref(`users/${userID}`).set(userData);
      setStatus('off');
      navigation.navigate('Login');
      
       } catch (error) {
        console.error('Error saving token:', error);
        setStatus('off');
       }
    }
  };
  const insets = useSafeAreaInsets();
const colorScheme = useColorScheme();
    const [isDark, setIsDark] = useState<boolean>(colorScheme === 'dark');
  return ( 
        <View style={{flex:1, padding:10,backgroundColor:  darkTheme.colors.background }}>
        <Card
          elevation={10}
          {...props}
          style={{
            height: height,
            backgroundColor: lightTheme.colors.onPrimaryContainer, 
            padding:10,
            gap:10,
            rowGap:20 
          }}
        >
            <Card.Content>

            <View  style={{ alignItems:'center',gap:10}}>
              <Image
                source={require('../../assets/images/logomain.png')}
                style={{
                  width: 100,
                  height: 100,
                }}
              />

              <Text variant="displayMedium">Sign In</Text>
            </View>
           
            <View style={{ minHeight:650 ,gap:10,marginTop:10, alignContent:'center'}}>
              <PTextBox
                placeholder="Name"
                value={name}
                onChangeText={(Name: any) => {
                  return setName(Name);
                }}
              />
              <PTextBox
                 style={{ marginTop: 3 }} 
                placeholder="Mobile Number"
                keyboardType="numeric"
                value={mobileNumber}
                onChangeText={(mobile: any) => setMobileNumber(mobile)}
              />
              <Dropdown
              style={[styles.dropdown,{ backgroundColor: isDark ? darkTheme.colors.secondary : lightTheme.colors.secondary,
}]}             containerStyle={{ backgroundColor: darkTheme.colors.secondary, }}
                placeholderStyle={styles.placeholderStyle}
                selectedTextStyle={styles.selectedTextStyle}
                itemTextStyle={{fontSize: 18, color: darkTheme.colors.surface}}
                data={items}
                placeholder={'Choose Role'}
                maxHeight={300}
                labelField="name"
                valueField="role"
                value={role}
                onChange={item => {
                  console.log('item',item)
                  setRole(item.role);
                }}
              />

              <Pressable
                onPress={() => {
                  navigation.navigate('GalleryCapture', { type: 'camera' });
                }}
              >
                <Text>Code: {code}</Text>
              </Pressable>
              <PaperBtn icon="camera" mode="contained" onPress={() => submit()}>
                Login
              </PaperBtn>
            </View>
            </Card.Content>
         </Card>
         </View>
  
  );
};

export default SignUp;
 const styles = StyleSheet.create({
    container: {
      padding: 16,
    },
    dropdown: {
      height: 50,
       borderWidth: 0.5,
      borderRadius: 8,
      paddingHorizontal: 8,
    },
    icon: {
      marginRight: 5,
    },
    label: {
      position: 'absolute',
       left: 22,
      top: 8,
      zIndex: 999,
      paddingHorizontal: 8,
      fontSize: 14,
    },
    placeholderStyle: {
      fontSize: 16,
    },
    selectedTextStyle: {
      fontSize: 16,
    },
    iconStyle: {
      width: 20,
      height: 20,
    },
    inputSearchStyle: {
      height: 40,
      fontSize: 16,
    },
  });
