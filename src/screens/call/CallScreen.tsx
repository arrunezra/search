import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import {
  Call,
  StreamCall,
  useStreamVideoClient,
  CallContent
} from '@stream-io/video-react-native-sdk';

type Props = {
  goToHomeScreen: () => void;
  callId: string;
};

export const CallScreen = ({ goToHomeScreen, callId }: Props) => {
  const [call, setCall] = useState<Call | null>(null);
  const [isJoining, setIsJoining] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const client = useStreamVideoClient();

  useEffect(() => {
    if (!client || !callId) {
      setError('Client or call ID not available');
      setIsJoining(false);
      return;
    }

    let currentCall: Call | null = null;
    let isMounted = true;

    const joinCall = async () => {
      try {
        setIsJoining(true);
        setError(null);
        
        console.log('Attempting to join call:', callId);
        currentCall = client.call('default', callId);
        
        // Join the call with create option
        await currentCall.join({ create: true });

        if (isMounted) {
          console.log('Successfully joined call');
          setCall(currentCall);
          setIsJoining(false);
        }
      } catch (error) {
        console.error('Failed to join call:', error);
        if (isMounted) {
          setCall(null);
          setIsJoining(false);
          setError(error instanceof Error ? error.message : 'Failed to join call');
          
          // Show alert and go back to home screen after a delay
          Alert.alert(
            'Call Error',
            'Failed to join the call. Please try again.',
            [
              {
                text: 'OK',
                onPress: goToHomeScreen
              }
            ]
          );
        }
      }
    };

    joinCall();

    return () => {
      isMounted = false;
      
      if (currentCall) {
        // Use leave() instead of endCall() for better cleanup
        currentCall.leave().catch((error) => {
          console.error('Failed to leave the call:', error);
        });
      }
      
      setCall(null);
      setIsJoining(false);
      setError(null);
    };
  }, [client, callId, goToHomeScreen]);

  // Handle hangup
  const handleHangup = async () => {
    try {
      if (call) {
        await call.leave();
      }
    } catch (error) {
      console.error('Error during hangup:', error);
    } finally {
      goToHomeScreen();
    }
  };

  // Loading state
  if (isJoining) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Joining call...</Text>
      </View>
    );
  }

  // Error state
  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Error: {error}</Text>
        <Text style={styles.retryText}>Redirecting to home...</Text>
      </View>
    );
  }

  // No call available
  if (!call) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Call not available</Text>
      </View>
    );
  }

  return (
    <StreamCall call={call}>
      <View style={styles.container}>
        <CallContent
          onHangupCallHandler={handleHangup}
        />
      </View>
    </StreamCall>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
    padding: 20,
  },
  loadingText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '500',
    marginTop: 16,
    textAlign: 'center',
  },
  callIdText: {
    color: '#aaa',
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
    padding: 20,
  },
  errorText: {
    color: '#ff4444',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  retryText: {
    color: '#fff',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
  },
});