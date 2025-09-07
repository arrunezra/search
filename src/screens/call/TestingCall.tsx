import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import {
  StreamVideo,
  StreamVideoClient,
  StreamCall,
  CallContent,
  useStreamVideoClient,
  useCall,
  useCallStateHooks, 
  HangUpCallButton,
  CallControls,
  User,
} from '@stream-io/video-react-native-sdk';

// Initialize Stream Video Client
// const user = {
//   id: 'IG_88',
//   name: 'John Malkovich',
//   image: 'https://example.com/avatar.jpg',
// };
const user: User = { id: "IG_88", type: "guest" };

const client = new StreamVideoClient({
  apiKey: 'my662u98h369',
  user,
 });

// Custom Call Controls Component
const CustomCallControls = () => {
  const call = useCall();

  const handleEndCall = () => {
    call?.leave();
    Alert.alert('Call Ended', 'You have left the call');
  };

  return (
    <View style={styles.controlsContainer}>
      <View style={styles.controlsRow}> 
        <TouchableOpacity
          style={styles.endCallButton}
          onPress={handleEndCall}
        >
          <Text style={styles.endCallText}>End Call</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

// Call Information Component
const CallInfo = () => {
  const { useCallCallingState, useParticipants } = useCallStateHooks();
  const callingState = useCallCallingState();
  const participants = useParticipants();

  return (
    <View style={styles.infoContainer}>
      <Text style={styles.infoText}>
        Status: {callingState}
      </Text>
      <Text style={styles.infoText}>
        Participants: {participants.length}
      </Text>
    </View>
  );
};

// Main Video Call Screen
const VideoCallScreen = ({ callId, onCallEnd }:any) => {
  const [call, setCall] = useState<any>(null);
  const [isJoining, setIsJoining] = useState(false);
  const client = useStreamVideoClient();

  useEffect(() => {
    if (!client || !callId) return;

    const joinCall = async () => {
      try {
        setIsJoining(true);
        const myCall = client.call('default', callId);
        
        // Join the call
        await myCall.join({ create: true });
        setCall(myCall);
        
        // Handle call end
        myCall.on('call.ended', () => {
          onCallEnd?.();
        });
        
      } catch (error:any) {
        Alert.alert('Error', 'Failed to join call: ' + error.message);
      } finally {
        setIsJoining(false);
      }
    };

    joinCall();

    return () => {
      if (call) {
        call.leave();
      }
    };
  }, [client, callId]);

  if (isJoining) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Joining call...</Text>
      </View>
    );
  }

  if (!call) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Initializing...</Text>
      </View>
    );
  }

  return (
    <StreamCall call={call}>
      <View style={styles.callContainer}>
        <CallInfo />
        <View style={styles.videoContainer}>
          <CallContent />
        </View>
        <CustomCallControls />
      </View>
    </StreamCall>
  );
};

// Main App Component
const TestingCall = () => {
  const [inCall, setInCall] = useState(false);
  const [callId, setCallId] = useState('');

  const startCall = () => {
    const randomCallId = `call-${Math.random().toString(36).substr(2, 9)}`;
    setCallId(randomCallId);
    setInCall(true);
  };

  const endCall = () => {
    setInCall(false);
    setCallId('');
  };

  if (inCall) {
    return (
      <StreamVideo client={client}>
        <VideoCallScreen
          callId={callId}
          onCallEnd={endCall}
        />
      </StreamVideo>
    );
  }

  return (
    <View style={styles.homeContainer}>
      <Text style={styles.title}>Stream Video Demo</Text>
      <TouchableOpacity
        style={styles.startCallButton}
        onPress={startCall}
      >
        <Text style={styles.startCallText}>Start Video Call</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  homeContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 30,
    color: '#333',
  },
  startCallButton: {
    backgroundColor: '#007bff',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 8,
  },
  startCallText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  callContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  videoContainer: {
    flex: 1,
  },
  infoContainer: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    zIndex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 10,
    borderRadius: 8,
  },
  infoText: {
    color: 'white',
    fontSize: 14,
    marginBottom: 5,
  },
  controlsContainer: {
    position: 'absolute',
    bottom: 50,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 25,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  endCallButton: {
    backgroundColor: '#dc3545',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    marginLeft: 15,
  },
  endCallText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
});

export default TestingCall;