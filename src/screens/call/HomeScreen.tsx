// HomeScreen.tsx
import React, { useState } from 'react';
import { View, Text, Button, TextInput, StyleSheet, Alert } from 'react-native';

type Props = {
  onStartCall: (calleeId: string) => void;
  goToCallScreen: () => void;
};

export default function HomeScreen({ onStartCall, goToCallScreen }: Props) {
  const [calleeId, setCalleeId] = useState<string>('shyam-1234567890');

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome to Video Calling</Text>

      <TextInput
        placeholder="Enter callee user id (e.g. TARGET_USER_ID)"
        value={calleeId}
        onChangeText={setCalleeId}
        style={styles.input}
        autoCapitalize="none"
      />

      <Button
        title="Start Call (ring)"
        onPress={() => {
          if (!calleeId) return Alert.alert('Enter callee id');
          onStartCall(calleeId);
        }}
      />

      <View style={{ height: 12 }} />

      <Button title="Create/Join manual call screen" onPress={goToCallScreen} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20 },
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 18, textAlign: 'center' },
  input: {
    height: 44,
    borderWidth: 1,
    borderColor: '#ccc',
    paddingHorizontal: 12,
    marginBottom: 12,
    borderRadius: 6,
  },
});
