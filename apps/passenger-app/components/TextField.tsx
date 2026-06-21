import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';

// 1. Define what props this component accepts
interface TextFieldProps {
  label: string;
  value: string;
  editable?: boolean;
  onChangeText?: (text: string) => void;
  placeholder?: string; // Optional prop
}

// 2. Use the props in the component
export default function TextField({ label, value, onChangeText, placeholder }: TextFieldProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        
        onChangeText={onChangeText}
        placeholder={placeholder}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginVertical: 8 },
  label: { fontSize: 16, marginBottom: 4, fontWeight: '600' },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 10, borderRadius: 4 }
});