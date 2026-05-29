import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Picker } from "@react-native-picker/picker";
import { RWANDA_DISTRICTS } from "../../constants/rwandaDistricts";

type PickerOption = {
  label: string;
  value: string;
};

export function DistrictPicker({
  label,
  value,
  onChange,
  extraOptions = []
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  extraOptions?: PickerOption[];
}) {
  const options: PickerOption[] = [
    {
      label: "Select location",
      value: "KIGALI"
    },
    ...extraOptions,
    ...RWANDA_DISTRICTS.map((district) => ({
      label: district,
      value: district
    })),
    
  ];

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>

      <View style={styles.pickerBox}>
        <Picker
          selectedValue={value}
          onValueChange={(selectedValue) => onChange(String(selectedValue))}
        >
          {options.map((option) => (
            <Picker.Item
              key={option.value || option.label}
              label={option.label}
              value={option.value}
            />
          ))}
        </Picker>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginTop: 14
  },
  label: {
    color: "#334155",
    fontSize: 14,
    fontWeight: "900",
    marginBottom: 8
  },
  pickerBox: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: "#ffffff"
  }
});