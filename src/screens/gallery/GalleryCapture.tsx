import {
  ActivityIndicator,
  Alert,
  AppState,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  ToastAndroid,
  View,
} from 'react-native';
import React, { useCallback, useEffect, useState } from 'react';
import {
  get,
  getDatabase, 
  query,
  ref, 
} from 'firebase/database';
import TextTheme from '../../components/TextTheme';
import { getStoreObject } from '../../services/asyncstorge';
import RNFS from 'react-native-fs';
import { RemoveCatchFile } from '../../services/functions/FileUpload';
import YStack from '../../components/YStack';
import { Avatar } from 'react-native-paper';
import { FBDB } from '../../services/firebase/config';
import { getFriendDetails } from '../../services/message/functions';

const GalleryCapture = (props: any) => {
  const { navigation } = props;
  //console.log('Gallery capture=', props)
  const [type, setType] = useState<any>(props?.route?.params?.type);
  const database = getDatabase();
  const [users, setUsers] = useState<any>([]); // means logindata
  const [adminDetails, setAdminDetails] = useState<any>([]);
  const [appState, setAppState] = useState(AppState.currentState);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  useEffect(() => {
    // Set the header title dynamically based on the passed parameter
    let headerName = '';
    if (type === 'gallery') headerName = 'Gallery';
    else if (type === 'chat') headerName = 'Chat';
    else if (type === 'autosave') headerName = 'Auto Pick';
    else if (type === 'backup') headerName = 'Chat Backup';
    else if (type === 'gallerydelete') headerName = 'Gallery Delete';
    else headerName = 'Therilaye';
    navigation.setOptions({ title: headerName });
  }, [type, navigation]);
  const handleChange = (nextAppState: any) => {
    if (appState.match(/inactive|background/) && nextAppState === 'active') {
      // You can call a function here to refresh data or perform specific actions
    } else if (nextAppState.match(/inactive|background/)) {
      props.navigation.navigate('Root');
    }
    setAppState(nextAppState);
  };
  useEffect(() => {
    const subscription = AppState.addEventListener('change', handleChange);

    return () => {
      // Clean up the event listener on unmount
      subscription.remove();
    };
  }, []);
  const fetchMessages = useCallback(async () => {
    try {
    var item =await getFriendDetails('Arun-9786970050');
       
      var datas: any = [];
      datas = item?.friends?.filter((f: any) => f.userID !== 'Test') || [];

      datas.push({
        chatroomId: 'Arun-AM',
        isDefault: true,
        name: 'Arun',
        userID: 'Arun-9786970050',
      });
      setUsers(datas);
      setAdminDetails(item);
      return item;
    } catch (error) {
      //console.log('error fetchMessages', error)
    }
  }, []);
  useEffect(() => {
    fetchMessages();
  }, []);
  const deleteGalleryBackUp = useCallback(async (userID: string) => {
    try {
      // 1. Get reference to your data location
      const ref = FBDB.ref(`galleryBackup/${userID}`).orderByChild('createdAt');

      // 2. Fetch all records once
      const snapshot = await ref.once('value');
      const allRecords = snapshot.val();

      if (!allRecords) {
        return;
      }

      // 3. Convert to array and sort by key (assuming keys are timestamps or sequential)
      const recordsArray = Object.entries(allRecords)
        .map(([key, value]) => ({
          key,
          ...(typeof value === 'object' && value !== null ? value : {}),
        }))
        .sort((a, b) => a.key.localeCompare(b.key)); // Sort by key

      // 4. Determine which records to keep (last 10)
      const recordsToKeep = recordsArray.slice(-10);
      const recordsToDelete = recordsArray.slice(0, -10);

      // 5. Create batch update object
      const updates: { [key: string]: any } = {};

      // 6. Delete all records first
      await FBDB.ref(`galleryBackup/${userID}`).remove();

      // 7. Add back the last 10 records
      recordsToKeep.forEach(record => {
        updates[record.key] = record;
      });

      // 8. Execute the update
      await FBDB.ref(`galleryBackup/${userID}`).update(updates);

      Alert.alert(
        `Kept last 10 records, deleted ${recordsToDelete.length} records`,
      );
      //console.log(`Kept last 10 records, deleted ${recordsToDelete.length} records`);
    } catch (error) {
      console.error('Error in keepLast10Records:', error);
    }
    // ... same imports and initial setup ...
  }, []);

  const moveWithPushKeys = async (chatroomId: string) => { 
    const chatRef =  FBDB.ref(`chatrooms/${chatroomId}/chat`);
    const backupRef = FBDB.ref(`backupchat/${chatroomId}/messages`);
     const snapshot = await chatRef.orderByChild('createdAt').once('value');

    if (snapshot.exists()) {
      const messages = snapshot.val();
      const keys = Object.keys(messages).sort(
        (a, b) => messages[a].createdAt - messages[b].createdAt,
      );

      if (keys.length > 50) {
        const toMove = keys.slice(0, keys.length - 50);

        // Process in batches if many messages
        const batchSize = 50;
        for (let i = 0; i < toMove.length; i += batchSize) {
          const batch = toMove.slice(i, i + batchSize);
          const updates: Record<string, any> = {};

          batch.forEach(key => {
            const newBackupKey = backupRef.push().key;
            updates[`backupchat/${chatroomId}/messages/${newBackupKey}`] = {
              ...messages[key],
              originalKey: key,
            };
            updates[`chatrooms/${chatroomId}/chat/${key}`] = null;
          });

          await FBDB.ref().update(updates);
        }
        setIsLoading(false); 
       Alert.alert('Backup Completed.'); 
      }else{
       setIsLoading(false); 
       Alert.alert('There are no messages to backup.'); 
    }
       

    }else{
       setIsLoading(false); 
       Alert.alert('There are no messages to backup.'); 
    }
    
  };

  const renderUser = (props: any) => {
    const { item } = props;
    let avatarSource;

    if (item.key != 'avatar') {
      avatarSource = require('../../assets/images/defaultavatar.jpeg');
    } else {
      avatarSource = { uri: item.avatar };
    }
    return (
      <Pressable
        key={props.index}
        delayLongPress={500}
        onPress={async () => {
          if (type == 'gallerydelete') {
            await deleteGalleryBackUp(item.userID);
          } else if (type == 'backup') { 
            setIsLoading(true);
            moveWithPushKeys(item.chatroomId);
            
          } else {
            navigation.navigate('ShowCaptureImage', {
              type: type,
              userID: item.userID,
            });
          }
        }}
        style={styles.row}
      >
        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 15,
          }}
        >
          <Avatar.Image
            size={48}
            source={require('../../assets/images/defaultavatar.jpeg')}
          />

          <TextTheme
            fontSize={16}
            keys={props.index + item.name}
            text={item.name}
          />
        </View>
        {/* <Text key={props.index + item.name}   >{item.name}</Text> */}
      </Pressable>
    );
  };
  return (
    <YStack style={{ gap: 10 }}>
      <FlatList
        data={users}
        renderItem={renderUser}
        keyExtractor={item => item?.userID}
      />
      {isLoading && <ActivityIndicator size="large" color="#00ff00" />}
    </YStack>
  );
};

export default GalleryCapture;

const styles = StyleSheet.create({
  avatar: {
    marginRight: 10,
    objectFit: 'fill',
  },
  row: {
    flexDirection: 'row',
    padding: 10,
    alignItems: 'center',
    borderBottomColor: '#cacaca',
    borderBottomWidth: 1,
    height: 60,
  },
  addUser: {
    flexDirection: 'row',
    padding: 10,
  },
});
