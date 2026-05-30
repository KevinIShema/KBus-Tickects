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
          onValueChange={onChange}
          style={styles.picker}
          dropdownIconColor="#020617"
          itemStyle={styles.pickerItem}
        >
          {RWANDA_DISTRICTS.map((district) => (
            <Picker.Item
              key={district}
              label={district}
              value={district}
              color="#020617"
            />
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
    height: 66,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
    justifyContent: "center"
  },

  picker: {
    color: "#020617",
    backgroundColor: "#FFFFFF",
    fontSize: 18,
    height: 66
  },

  pickerItem: {
    color: "#020617",
    fontSize: 18
  }
});