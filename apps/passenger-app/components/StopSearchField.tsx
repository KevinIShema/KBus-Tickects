import { View, Text } from 'react-native';

interface StopSearchFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

export default function StopSearchField({ label, value, onChange }: StopSearchFieldProps) {
  return (
    <View>
      <Text>{label}</Text>
    </View>
  );
}