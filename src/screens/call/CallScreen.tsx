// CallScreen.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, Button, ActivityIndicator, StyleSheet, Alert } from 'react-native';
import { CallContent, StreamCall, useStreamVideoClient } from '@stream-io/video-react-native-sdk';

type Props = {
  callId: string;
  goToHomeScreen: () => void;
};

export default function CallScreen({ callId, goToHomeScreen }: Props) {
  const client = useStreamVideoClient();
  const [call, setCall] = useState<any | null>(null);
  const [isJoining, setIsJoining] = useState(true);

  useEffect(() => {
    if (!client || !callId) {
      setIsJoining(false);
      return;
    }

    const callObj = client.call('default', callId);
    setCall(callObj);

    let mounted = true;
    (async () => {
      try {
        setIsJoining(true);
        // create the call if needed and join
        await callObj.join({ create: true });
      } catch (err) {
        console.error('Failed to join call in CallScreen', err);
        Alert.alert('Call error', String(err));
        goToHomeScreen();
      } finally {
        if (mounted) setIsJoining(false);
      }
    })();

    return () => {
      mounted = false;
      (async () => {
        try {
          await callObj.leave();
        } catch (err) {
          // ignore
        }
      })();
      setCall(null);
    };
  }, [client, callId, goToHomeScreen]);

  const handleHangup = async () => {
    try {
      if (call) await call.leave();
    } catch (err) {
      console.warn('Hangup error', err);
    } finally {
      goToHomeScreen();
    }
  };

  if (isJoining) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator />
        <Text style={{ marginTop: 10 }}>Joining call...</Text>
      </View>
    );
  }

  if (!call) {
    return (
      <View style={styles.center}>
        <Text>No call available</Text>
        <Button title="Back" onPress={goToHomeScreen} />
      </View>
    );
  }

  return (
    <StreamCall call={call}>
      <View style={styles.container}>
        <Text style={{ marginBottom: 12 }}>In Call — {callId}</Text>
        {/* <Button title="Hang Up" onPress={handleHangup} /> */}
         <CallContent
          onHangupCallHandler={handleHangup}
        />
      </View>
    </StreamCall>
  );
}

const styles = StyleSheet.create({
   container: {
    flex: 1,
    backgroundColor: '#000',
  },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});
