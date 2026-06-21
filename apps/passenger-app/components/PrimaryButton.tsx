import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';

// 1. Define the button props
interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
}

// 2. Pass them into the component
export default function PrimaryButton({ label, onPress }: PrimaryButtonProps) {
  return (
    <TouchableOpacity style={styles.button} onPress={onPress}>
      <Text style={styles.text}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: { backgroundColor: '#007AFF', padding: 14, borderRadius: 8, alignItems: 'center', marginVertical: 8 },
  text: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});