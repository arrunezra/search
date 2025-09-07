import React, {useEffect, useState, useCallback, useMemo, useRef} from 'react';
import {SafeAreaView, StyleSheet, Text, ActivityIndicator} from 'react-native'; 
import {
  StreamVideo,
  StreamVideoClient,
  User,
} from '@stream-io/video-react-native-sdk';
import { CallScreen } from './CallScreen';
import { HomeScreen } from './HomeScreen';
import { getStoreObject } from '../../services/asyncstorge';

const apiKey = 'my662u98h369'; // the API key can be found in the "Credentials" section
const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX2lkIjoiSUdfODgiLCJleHAiOjE3NTcxMDIxMzh9.eDCrogzV2BA_N7TPN0nTDkLc4qoUazoxjstBi4CcVPA';
const userId = 'IG_88';

// Default user object
const defaultUser: User = {
  id: userId,
  type: "guest", // Changed from "guest" to "authenticated"
  name: 'John Malkovich',
  image: `https://getstream.io/random_png/?id=${userId}&name=John+Malkovich`,
};

export default function CallLayout(props:any) {
  //console.log('CallLayout props', props);
  const [activeScreen, setActiveScreen] = useState('home');
  const [callId, setCallId] = useState('');
  const [user, setUser] = useState<User>(defaultUser);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const clientRef = useRef<StreamVideoClient | null>(null);

  // Create client without connecting user initially
  const client = useMemo(() => {
    if (!isInitialized) return null;
    
    if (!clientRef.current) {
      try {
        clientRef.current = StreamVideoClient.getOrCreateInstance({
          apiKey,
          user: user
        });
      } catch (error) {
        console.error('Error creating client:', error);
        setConnectionError('Failed to create video client');
        return null;
      }
    }
    
    return clientRef.current;
  }, [isInitialized]);

  // Initialize user data
  useEffect(() => {
    const initializeUser = async () => {
      try {
        //const chatUser:any = await getStoreObject('chatUser');
        
        if (props?.route?.params?.chatUser?.userID) {
          const updatedUser: User = {
            ...defaultUser,
            id: props?.route?.params?.chatUser?.userID
          };
          console.log('Initialized user:', updatedUser);
          setUser(updatedUser);
        }
        
        setIsInitialized(true);
      } catch (error) {
        console.error('Error initializing user:', error);
        setConnectionError('Failed to initialize user');
        setIsInitialized(true);
      }
    };

    initializeUser();
  }, []);

  // Connect user when client is ready
  useEffect(() => {
    const connectUser = async () => {
      if (client && isInitialized && !isConnected && !connectionError) {
        try {
          console.log('Connecting user:', user.id);
          setConnectionError(null);
          
          //await client.connectUser(user, token);
          await client.connectUser(user);

          setIsConnected(true);
          console.log('User connected successfully');
        } catch (error) {
          console.error('Failed to connect user:', error);
          setConnectionError(error instanceof Error ? error.message : 'Connection failed');
          setIsConnected(false);
        }
      }
    };

    connectUser();
  }, [client, user, isInitialized, isConnected, connectionError]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (clientRef.current) {
        try {
          console.log('Disconnecting client...');
          clientRef.current.disconnectUser();
          console.log('Disconnected...');

        } catch (error) {
          console.error('Error disconnecting client:', error);
        }
        clientRef.current = null;
      }
      setIsConnected(false);
      setConnectionError(null);
    };
  }, []);

  // Generate call ID when going to call screen
  const goToCallScreen = useCallback((existingCallId?: string) => {
    //const callIdToUse = existingCallId || `call-${Math.random().toString(36).substr(2, 9)}`;
    const callIdToUse = `call-${Math.random().toString(36).substr(2, 9)}`;

    console.log('Going to call screen with ID:', callIdToUse);
    setCallId(callIdToUse);
    setActiveScreen('call-screen');
  }, []);

  const goToHomeScreen = useCallback(() => {
    console.log('Going to home screen');
    setCallId('');
    setActiveScreen('home');
  }, []);

  // Show loading while initializing
  if (!isInitialized) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Initializing...</Text>
      </SafeAreaView>
    );
  }

  // Show error if connection failed
  if (connectionError) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <Text style={styles.errorText}>Connection Error</Text>
        <Text style={styles.errorMessage}>{connectionError}</Text>
        <Text style={styles.retryText}>Please restart the app</Text>
      </SafeAreaView>
    );
  }

  // Show loading while connecting
  if (!client || !isConnected) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>
          {!client ? 'Creating client...' : 'Connecting user...'}
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <StreamVideo client={client}>
      <SafeAreaView style={styles.container}>
        {activeScreen === 'call-screen' ? (
          <CallScreen goToHomeScreen={goToHomeScreen} callId={callId} />
        ) : (
          <HomeScreen goToCallScreen={goToCallScreen} />
        )}
      </SafeAreaView>
    </StreamVideo>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#d32f2f',
    marginBottom: 8,
    textAlign: 'center',
  },
  errorMessage: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryText: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
  },
});