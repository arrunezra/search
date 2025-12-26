import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { 
  View, 
  Text, 
  ActivityIndicator, 
  Alert, 
  Pressable, 
  TextInput,
  StyleSheet,
  Dimensions,
  StatusBar
} from 'react-native';
import { 
  StreamVideo, 
  StreamCall, 
  useCalls, 
  useStreamVideoClient, 
  Call,
  CallContent,
  RingingCallContent,
  StreamVideoClient,
  User
} from '@stream-io/video-react-native-sdk';
import { SafeAreaView } from 'react-native-safe-area-context';

// Configuration - Replace with your actual values
const API_KEY = 'my662u98h369';
const USER_ID = 'Arun-9786970050'
const TokenForCallerID = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX2lkIjoiQXJ1bi05Nzg2OTcwMDUwIiwiZXhwIjoxNzU3NzEyMDA2fQ.BM1TI6fV-9VU1Li5_gJ40917IGWbO0amOosxv6p9iy4';
const TokenForCalleeID = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX2lkIjoiU2h5YW0tNzM5NzI0Nzc5OSIsImV4cCI6MTc1NzcxMjQ3Nn0.AW_eKaZZAMPg-_0TyL1LteirAZASaOrV1bGofDu3KwQ';

// Types
interface CallState {
  isInitialized: boolean;
  isConnected: boolean;
  connectionError: string | null;
  activeCallId: string | null;
}

interface CallLayoutProps {
  route?: {
    params?: {
      callConfig?: {
        callerID: string;
        callerName?: string;
        calleeID: string;
        calleeName: string;
        token:string
      };
    };
  };
}

// Default user configuration
const createDefaultUser = (userId: string): User => ({
  id: userId,
  //type: 'authenticated',
  name: `Arun`,
  image: `https://getstream.io/random_png/?id=${userId}&name=User+${userId.slice(-4)}`,
});

// Main wrapper component that handles client creation and connection
export default function CallLayout(props: CallLayoutProps) {
  const [callState, setCallState] = useState<CallState>({
    isInitialized: false,
    isConnected: false,
    connectionError: null,
    activeCallId: null,
  });
  
  const [user, setUser] = useState<User>(() => createDefaultUser(USER_ID));
  const clientRef = useRef<StreamVideoClient | null>(null);
  const isUnmountedRef = useRef(false);

  // Memoized client creation
  const client = useMemo(() => {
    if (!callState.isInitialized || callState.connectionError) return null;
         console.log('client=====================:');

    if (!clientRef.current) {
      try {
        clientRef.current = StreamVideoClient.getOrCreateInstance({
          apiKey: API_KEY,
          user,
          //token:props?.route?.params?.callConfig?.callerID == user.id ? TokenForCallerID : TokenForCalleeID, 
          token:props?.route?.params?.callConfig?.token, 

          options: {
            logLevel: 'warn',
          },
        });
      } catch (error) {
        console.error('Error creating StreamVideo client:', error);
        setCallState(prev => ({
          ...prev,
          connectionError: 'Failed to create video client'
        }));
        return null;
      }
    }

    return clientRef.current;
  }, [callState.isInitialized, callState.connectionError, user]);

  // Initialize user and app state
  const initializeApp = useCallback(async () => {
    try {
      // Get user from props if available
      if (props.route?.params?.callConfig?.callerID) {
        const updatedUser = createDefaultUser(props.route.params.callConfig.callerID);
        if (props.route.params.callConfig.callerName) {
          updatedUser.id = props.route.params.callConfig.callerID;
          updatedUser.name = props.route.params.callConfig.callerName;
          updatedUser.custom = { calleeID: props.route.params.callConfig.calleeID, calleeName: props.route.params.callConfig.calleeName };
          updatedUser.image = `https://getstream.io/random_png/?id=${updatedUser.id}&name=${updatedUser.name}`;
        }
        console.log('Initializing app with user:', updatedUser);
        setUser(updatedUser);
      }

      setCallState(prev => ({ ...prev, isInitialized: true }));
    } catch (error) {
      console.error('App initialization failed:', error);
      setCallState(prev => ({
        ...prev,
        connectionError: 'Failed to initialize app',
        isInitialized: true
      }));
    }
  }, [props.route?.params]);

  // Connect user to Stream
 // Connect user to Stream
const connectUser = useCallback(async () => {
  if (!client || callState.isConnected || callState.connectionError || isUnmountedRef.current) {
    return;
  }

  try {
    // Since StreamVideoClient does not expose the connected user,
    // we assume that if 'isConnected' is true, the user is already connected.
    if (callState.isConnected) {
      console.log('Already connected as this user:', user.id);
      return;
    }

    // Always disconnect before connecting a new user, for safety.
    try {
      await client.disconnectUser();
    } catch (e) {
      // Ignore errors if not connected
    }

    console.log('Connecting user to====:', user.id);
 
    // In production, use a server-generated token
      // await client.connectUser(user, props?.route?.params?.callConfig?.callerID == 'Shyam-7397247799' ?  TokenForCalleeID :  TokenForCallerID).catch((error) => {
    //   Alert.alert('Connection Error', 'Failed to connect user: ' + (error instanceof Error ? error.message : 'Unknown error'));
    // });
 await client.connectUser(user, props?.route?.params?.callConfig?.token).catch((error) => {
      Alert.alert('Connection Error', 'Failed to connect user: ' + (error instanceof Error ? error.message : 'Unknown error'));
    });
    if (!isUnmountedRef.current) {
      setCallState(prev => ({ 
        ...prev, 
        isConnected: true,
        connectionError: null 
      }));
      console.log('Successfully connected to Stream Video');
    }
  } catch (error) {
    console.error('Failed to connect user to Stream:', error);
    if (!isUnmountedRef.current) {
      setCallState(prev => ({
        ...prev,
        connectionError: error instanceof Error ? error.message : 'Connection failed',
        isConnected: false
      }));
    }
  }
}, [client, user, callState.isConnected, callState.connectionError]);

  // Retry connection
  const retryConnection = useCallback(() => {
    setCallState(prev => ({
      ...prev,
      connectionError: null,
      isConnected: false
    }));
  }, []);

  // Effects
  useEffect(() => {
    initializeApp();
  }, [initializeApp]);

  useEffect(() => {
    if (callState.isInitialized && !callState.connectionError) {
      connectUser();
    }
  }, [callState.isInitialized, callState.connectionError, connectUser]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isUnmountedRef.current = true;
      if (clientRef.current) {
        try {
          console.log('Cleaning up StreamVideo client...');
          clientRef.current.disconnectUser();
        } catch (error) {
          console.error('Error during cleanup:', error);
        }
        clientRef.current = null;
      }
    };
  }, []);

  // Render loading state
  if (!callState.isInitialized) {
    return <LoadingScreen message="Initializing app..." />;
  }

  // Render error state
  if (callState.connectionError) {
    return (
      <ErrorScreen 
        error={callState.connectionError}
        onRetry={retryConnection}
      />
    );
  }

  // Render connecting state
  if (!client || !callState.isConnected) {
    return <LoadingScreen message="Connecting to video service..." />;
  }

  // Now render the main app wrapped in StreamVideo context
  return (
    <StreamVideo client={client}>
      <CallApp 
        user={user}
        callState={callState}
        setCallState={setCallState}
        calleeID={props.route?.params?.callConfig?.calleeID}
      />
    </StreamVideo>
  );
}

// Main app component that uses Stream hooks (inside StreamVideo context)
interface CallAppProps {
  user: User;
  callState: CallState;
  setCallState: React.Dispatch<React.SetStateAction<CallState>>;
  calleeID?: string;
}

function CallApp({ user, callState, setCallState, calleeID }: CallAppProps) {
  const [currentScreen, setCurrentScreen] = useState<'home' | 'call'>('home');
  const client = useStreamVideoClient(); // Now this hook is inside StreamVideo context
  
  // Get calls using Stream's hook (now inside context)
  const calls = useCalls();
  const ringingCall = useMemo(() => calls?.find(c => c.ringing), [calls]);
  const activeCall = useMemo(() => calls?.find((c:any) => c.isJoined), [calls]);

  // Monitor call state changes to navigate back to home
  useEffect(() => {
    // If we were showing a ringing call but now there's no ringing call and no active call
    if (currentScreen === 'home' && !ringingCall && !activeCall && callState.activeCallId) {
      // Reset the active call ID when call ends
      setCallState(prev => ({ ...prev, activeCallId: null }));
    }
    
    // If there's no ringing call and no active call, go back to home
    if (currentScreen === 'call' && !ringingCall && !activeCall) {
      setCurrentScreen('home');
      setCallState(prev => ({ ...prev, activeCallId: null }));
    }
  }, [ringingCall, activeCall, currentScreen, callState.activeCallId, setCallState]);

  // Additional monitoring for call state changes with timeout fallback
  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;
    
    // If we're not on home screen and there are no calls, navigate home
    if (currentScreen !== 'home' && !ringingCall && !activeCall) {
      timeoutId = setTimeout(() => {
        console.log('No active or ringing calls detected, navigating to home');
        setCurrentScreen('home');
        setCallState(prev => ({ ...prev, activeCallId: null }));
      }, 1000); // 1 second delay to allow for call state updates
    }

    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [ringingCall, activeCall, currentScreen, setCallState]);

  // Create and start a new call
  const startCall = useCallback(async (targetUserId: string) => {
    if (!client) {
      Alert.alert('Error', 'Video client not ready. Please try again.');
      return;
    }

    if (!targetUserId.trim()) {
      Alert.alert('Error', 'Please enter a valid user ID');
      return;
    }

    const newCallId = `call-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;

    try {
      const call = client.call('default', newCallId);
      console.log('calleeID:', calleeID  );
        console.log('targetUserId:',  targetUserId);

      // Create call with proper configuration
      await call.getOrCreate({
        ring: true,
       // notify: true,
        data: {
          members: [
            // { user_id: user.id ?? ""},
            // { user_id: targetUserId.trim() },
            { user_id: user.id || "" },
            { user_id: calleeID || targetUserId},
          ],
           custom: {
              caller_name: user.name || user.id,
              call_type: 'video',
            },
          settings_override: {
            ring: {
              auto_cancel_timeout_ms: 30000,
              incoming_call_timeout_ms: 30000,
            },
            audio: {
              mic_default_on: true,
              default_device: 'earpiece', // 'earpiece' | 'speaker' | 'bluetooth'
              
            },
            video: {
              camera_default_on: true,
              camera_facing: 'front', // 'front' | 'back'
              enabled: true,
              // Video resolution settings
               target_resolution: {
                width: 640,   // >= 240
                height: 480,  // >= 240
              },
            },
          },
        },
      });

      // Join the call as the caller
      //await call.join();

      setCallState(prev => ({ ...prev, activeCallId: newCallId }));
      setCurrentScreen('call');

    } catch (error) {
      console.error('Failed to start call:', error);
      Alert.alert(
        'Call Failed', 
        error instanceof Error ? error.message : 'Failed to start call'
      );
    }
  }, [client, user, setCallState]);

  // Create a manual call without ringing
  const createManualCall = useCallback(() => {
    const newCallId = `manual-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
    setCallState(prev => ({ ...prev, activeCallId: newCallId }));
    setCurrentScreen('call');
  }, [setCallState]);

  // Navigate back to home
  const goHome = useCallback(() => {
    setCallState(prev => ({ ...prev, activeCallId: null }));
    setCurrentScreen('home');
  }, [setCallState]);

  // Handle call end from ringing screen
  const handleCallEnd = useCallback(() => {
    console.log('Call ended, navigating to home');
    setCurrentScreen('home');
    setCallState(prev => ({ ...prev, activeCallId: null }));
  }, [setCallState]);

  // Auto-navigate to call screen when actively in a call
  useEffect(() => {
    if (activeCall && currentScreen === 'home') {
      setCurrentScreen('call');
      setCallState(prev => ({ ...prev, activeCallId: activeCall.id }));
    }
  }, [activeCall, currentScreen, setCallState]);

  // Render ringing call screen
  if (ringingCall) {
    return (
      <SafeAreaView style={styles.container}>
        <IncomingCallScreen 
          call={ringingCall} 
          onCallEnd={handleCallEnd}
        />
      </SafeAreaView>
    );
  }

  // Main app content
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      
      {currentScreen === 'call' ? (
        <ActiveCallScreen 
          callId={callState.activeCallId}
          onEndCall={goHome}
        />
      ) : (
        <HomeScreen 
          onStartCall={startCall}
          onCreateManualCall={createManualCall}
          userInfo={user}
        />
      )}
    </SafeAreaView>
  );
}

// Loading Screen Component
function LoadingScreen({ message }: { message: string }) {
  return (
    <SafeAreaView style={styles.centerContainer}>
      <ActivityIndicator size="large" color="#007AFF" />
      <Text style={styles.loadingText}>{message}</Text>
    </SafeAreaView>
  );
}

// Error Screen Component
function ErrorScreen({ error, onRetry }: { error: string; onRetry: () => void }) {
  return (
    <SafeAreaView style={styles.centerContainer}>
      <Text style={styles.errorTitle}>Connection Error</Text>
      <Text style={styles.errorMessage}>{error}</Text>
      <Pressable style={styles.retryButton} onPress={onRetry}>
        <Text style={styles.retryButtonText}>Retry Connection</Text>
      </Pressable>
    </SafeAreaView>
  );
}

// Home Screen Component
interface HomeScreenProps {
  onStartCall: (userId: string) => void;
  onCreateManualCall: () => void;
  userInfo: User;
}

function HomeScreen({ onStartCall, onCreateManualCall, userInfo }: HomeScreenProps) {
  //console.log('HomeScreen=',userInfo);
  const [targetUserId, setTargetUserId] = useState(userInfo?.custom?.calleeID || '');
  const [isLoading, setIsLoading] = useState(false);

  const handleStartCall = useCallback(async () => {
    setIsLoading(true);
    try {
      await onStartCall(targetUserId);
    } finally {
      setIsLoading(false);
    }
  }, [onStartCall, targetUserId]);

  return (
    <View style={styles.homeContainer}>
      <Text style={styles.welcomeTitle}>Video Calling</Text>
      <Text style={styles.userInfo}>Welcome, {userInfo.name}</Text>

      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Number</Text>
        <TextInput
          style={styles.textInput}
          value={targetUserId}
          onChangeText={setTargetUserId}
          placeholder="Enter user ID to call"
          autoCapitalize="none"
          autoCorrect={false}
          //editable={!isLoading}
          editable={false}

        />
      </View>

      <Pressable 
        style={[styles.primaryButton, isLoading && styles.buttonDisabled]}
        onPress={handleStartCall}
        disabled={isLoading || !targetUserId.trim()}
      >
        <Text style={styles.primaryButtonText}>
          {isLoading ? 'Starting Call...' : 'Start Video Call'}
        </Text>
      </Pressable>

      {/* <Pressable 
        style={[styles.secondaryButton, isLoading && styles.buttonDisabled]}
        onPress={onCreateManualCall}
        disabled={isLoading}
      >
        <Text style={styles.secondaryButtonText}>Create Manual Call</Text>
      </Pressable> */}
    </View>
  );
}

// Updated Incoming Call Screen Component with call end handling
function IncomingCallScreen({ call, onCallEnd }: { call: Call; onCallEnd?: () => void }) {
  const callerName = call.state.createdBy?.name || 
                    call.state.createdBy?.id || 
                    'Unknown Caller';

  // Monitor call state to detect when call is rejected/ended
  useEffect(() => {
    const handleCallEnded = () => {
      console.log('Call ended event received, navigating to home');
      onCallEnd?.();
    };

    const handleCallRejected = () => {
      console.log('Call rejected event received, navigating to home');
      onCallEnd?.();
    };

    // Listen to various call end events
    const unsubscribeEnded = call.on('call.ended', handleCallEnded);
    const unsubscribeRejected = call.on('call.rejected', handleCallRejected);

    // Also monitor call state changes
    const checkCallState = () => {
      // If call is no longer ringing and not joined, it was likely rejected
      // if (!call.ringing && !call.isJoined as any) {
      //   console.log('Call state indicates call ended, navigating to home');
      //   onCallEnd?.();
      // }
    };

    // Check call state periodically
   // const intervalId = setInterval(checkCallState, 1000);

    return () => {
      unsubscribeEnded();
      unsubscribeRejected();
      //clearInterval(intervalId);
    };
  }, [call, onCallEnd]);

  return (
    <StreamCall call={call}>
      <View style={styles.incomingCallContainer}>
        <RingingCallContent />
        
        <View style={styles.incomingCallInfo}>
          <Text style={styles.incomingCallTitle}>Incoming Video Call</Text>
          <Text style={styles.callerName}>{callerName}</Text>
        </View>
      </View>
    </StreamCall>
  );
}

// Active Call Screen Component
interface ActiveCallScreenProps {
  callId: string | null;
  onEndCall: () => void;
}

function ActiveCallScreen({ callId, onEndCall }: ActiveCallScreenProps) {
  const client = useStreamVideoClient();
  const [call, setCall] = useState<Call | null>(null);
  const [isJoining, setIsJoining] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!client || !callId) {
      setError('Invalid call configuration');
      setIsJoining(false);
      return;
    }

    let isMounted = true;
    const callInstance = client.call('default', callId);

    const joinCall = async () => {
      try {
        setIsJoining(true);
        setError(null);

        await callInstance.join({ create: true });

        if (isMounted) {
          setCall(callInstance);
          setIsJoining(false);
        }
      } catch (err) {
        console.error('Failed to join call:', err);
        if (isMounted) {
          setError('Failed to join the call');
          setIsJoining(false);
        }
      }
    };

    //joinCall();

    return () => {
      isMounted = false;
      if (call) {
        call.leave().catch(console.warn);
      }
    };
  }, [client, callId]);

  const handleEndCall = useCallback(async () => {
    try {
      if (call) {
        await call.leave();
      }
    } catch (error) {
      console.warn('Error ending call:', error);
    } finally {
      onEndCall();
    }
  }, [call, onEndCall]);

  if (isJoining) {
    return <LoadingScreen message="Joining call..." />;
  }

  if (error || !call) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorMessage}>{error || 'Call not available'}</Text>
        <Pressable style={styles.primaryButton} onPress={onEndCall}>
          <Text style={styles.primaryButtonText}>Back to Home</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <StreamCall call={call}>
      <View style={styles.callContainer}>
        <CallContent onHangupCallHandler={handleEndCall} />
      </View>
    </StreamCall>
  );
}

// Styles
const { width, height } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#ffffff',
  },
  homeContainer: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  callContainer: {
    flex: 1,
  },
  incomingCallContainer: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: 40,
  },
  incomingCallInfo: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  incomingCallButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 40,
    paddingBottom: 40,
  },
  welcomeTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
    color: '#1a1a1a',
  },
  userInfo: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 40,
    color: '#666666',
  },
  inputContainer: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#1a1a1a',
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    backgroundColor: '#f8f9fa',
  },
  primaryButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginBottom: 16,
    alignItems: 'center',
  },
  secondaryButton: {
    backgroundColor: '#f0f0f0',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
  },
  callButton: {
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 50,
    minWidth: 120,
    alignItems: 'center',
  },
  acceptButton: {
    backgroundColor: '#34C759',
  },
  declineButton: {
    backgroundColor: '#FF3B30',
  },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    marginTop: 20,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
  },
  secondaryButtonText: {
    color: '#1a1a1a',
    fontSize: 18,
    fontWeight: '600',
  },
  callButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
  },
  retryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666666',
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF3B30',
    marginBottom: 12,
    textAlign: 'center',
  },
  errorMessage: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
    marginBottom: 8,
  },
  incomingCallTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  callerName: {
    fontSize: 18,
    color: '#666666',
  },
});