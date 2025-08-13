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
  limitToLast,
  onValue,
  orderByChild,
  push,
  query,
  ref,
  remove,
  update,
} from 'firebase/database';
import TextTheme from '../../components/TextTheme';
import { getStoreObject } from '../../services/asyncstorge';
import RNFS from 'react-native-fs';
import { RemoveCatchFile } from '../../services/functions/FileUpload';
import YStack from '../../components/YStack';
import { Avatar } from 'react-native-paper';
import { FBDB } from '../../services/firebase/config';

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
      const snapshot = await get(
        query(ref(database, 'users/Arun-9786970050')),
      ).catch(e => {
        return e;
      });
      //console.log('error fetchMessages')
      //console.log('fetchMessages ', snapshot.val())
      var item = snapshot.val();
      var datas: any = [];
      datas = item.friends;

      datas.push({
        chatroomId: 'Arun-AM',
        isDefault: true,
        name: 'Arun',
        userID: 'Arun-9786970050',
      });
      setUsers(datas);
      setAdminDetails(item);
      return snapshot.val();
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
      }
      

    }
     setIsLoading(false); 
       Alert.alert('Backup Completed.'); 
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
            //#region Chat backup to firebase

            setIsLoading(true);
            moveWithPushKeys(item.chatroomId);
            // try {
            //   const getChatURL = ref(
            //     database,
            //     `chatrooms/${item.chatroomId}/chat`,
            //   );
            //   // Get all messages
            //   const snapshot = await get(
            //     query(getChatURL, orderByChild('createdAt')),
            //   );

            //   if (snapshot.exists()) {
            //     const messages = snapshot.val();
            //     const messageKeys = Object.keys(messages);
            //     // If more than 20 messages exist, delete the oldest ones
            //     if (messageKeys.length > 20) {
            //       const sortedKeys = messageKeys.sort(
            //         (a, b) => messages[a].createdAt - messages[b].createdAt,
            //       );
            //       const messagesToDelete = sortedKeys.slice(
            //         0,
            //         messageKeys.length - 20,
            //       );
            //       const backupURL = ref(
            //         database,
            //         'backupchat/' + item.chatroomId,
            //       );
            //       var loginUser = await getStoreObject('token');
            //       for (const key of messagesToDelete) {
            //         if (
            //           !messages[key].isbackup &&
            //           (messages[key].image.includes('jeasuns.com/app') ||
            //             messages[key].video.includes('jeasuns.com/app'))
            //         ) {
            //           var url = `chatrooms/${item.chatroomId}/chat/${key}`;
            //           const chatroomRef = ref(
            //             database,
            //             `chatrooms/${item.chatroomId}/chat/${key}`,
            //           );
            //           await update(chatroomRef, { isbackup: true })
            //             .then(() => console.log('update isbackup'))
            //             .catch(error => console.error('error', error));
            //           var fileName = messages[key].image.replace(
            //             'jeasuns.com/app/',
            //             '',
            //           );
            //           let imageurl = `file://${RNFS.CachesDirectoryPath}/${loginUser.userID}/${fileName}`; // Use the local image if found
            //           await RemoveCatchFile(imageurl);
            //         } else if (
            //           messages[key].isbackup &&
            //           (messages[key].image.includes('jeasuns.com/app') ||
            //             messages[key].video.includes('jeasuns.com/app'))
            //         ) {
            //         } else {
            //           await remove(
            //             ref(
            //               database,
            //               `chatrooms/${item.chatroomId}/chat/${key}`,
            //             ),
            //           );
            //           await push(backupURL, messages[key]);
            //         }
            //       }
            //       setIsLoading(false);

            //       Alert.alert('Backup Completed.');
            //     } else {
            //       ToastAndroid.showWithGravity(
            //         'Upto date backuped.',
            //         ToastAndroid.LONG,
            //         ToastAndroid.CENTER,
            //       );
            //       setIsLoading(false);
            //     }
            //   }
            // } catch (error) {
            //   setIsLoading(false);

            //   console.error('Error deleting old messages:', error);
            // }
            //#endregion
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
