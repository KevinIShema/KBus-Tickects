import React from "react";
import { Picker } from "@react-native-picker/picker";
import { StyleSheet, Text, View } from "react-native";
import { RWANDA_DISTRICTS } from "../../constants/rwandaDistricts";

export function DistrictPicker({
  label,
  value,
  onChange
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.pickerBox}>
        <Picker
          selectedValue={value}
          onValueChange={(selectedValue) => onChange(String(selectedValue))}
          style={styles.picker}
        >
          {RWANDA_DISTRICTS.map((district) => (
            <Picker.Item key={district} label={district} value={district} />
          ))}
        </Picker>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginTop: 12
  },
  label: {
    fontSize: 14,
    fontWeight: "800",
    color: "#334155",
    marginBottom: 6
  },
  pickerBox: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: "#ffffff"
  },
  picker: {
    color: "#0f172a"
  }
});
