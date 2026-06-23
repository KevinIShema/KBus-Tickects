import React, { useEffect, useState } from "react";
import {
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  type KeyboardTypeOptions,
  type ViewStyle,
} from "react-native";

// ─── TextField ────────────────────────────────────────────────────────────
// Same public API as before. The main stability fixes are:
// - fixed input height instead of minHeight
// - no Android elevation on focus
// - stable controlled value fallback
// - reserved right-side space only when a badge/toggle exists
// These stop the input row from re-measuring while typing.

type AutoFillType = "name" | "phone" | "email" | "password" | "none";

interface Props {
  label: string;
  value?: string;
  onChangeText?: (value: string) => void;
  placeholder?: string;
  keyboardType?: KeyboardTypeOptions;
  secureTextEntry?: boolean;
  leftIcon?: string;
  verified?: boolean;
  hint?: string;
  autoFill?: AutoFillType;
  showSecureToggle?: boolean;
  style?: ViewStyle;
  editable?: boolean;
}

const autoFillMap: Record<AutoFillType, string> = {
  name: "name",
  phone: "telephoneNumber",
  email: "emailAddress",
  password: "password",
  none: "none",
};

export function TextField({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = "default",
  secureTextEntry = false,
  leftIcon,
  verified,
  hint,
  autoFill = "none",
  showSecureToggle = false,
  style,
  editable = true,
}: Props) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(secureTextEntry);

  useEffect(() => {
    setHidden(secureTextEntry);
  }, [secureTextEntry]);

  const hasRightElement = Boolean(verified || showSecureToggle);

  return (
    <View style={[styles.wrapper, style]}>
      <Text style={styles.label}>{label}</Text>

      <View
        style={[
          styles.inputRow,
          focused && styles.inputRowFocused,
          !editable && styles.inputRowDisabled,
        ]}
      >
        {leftIcon ? <Text style={styles.leftIcon}>{leftIcon}</Text> : null}

        <TextInput
          value={value ?? ""}
          onChangeText={onChangeText}
          placeholder={placeholder}
          keyboardType={keyboardType}
          secureTextEntry={hidden}
          placeholderTextColor="#94A3B8"
          selectionColor="#2563EB"
          cursorColor="#2563EB"
          textContentType={autoFillMap[autoFill] as any}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          editable={editable}
          style={[
            styles.input,
            leftIcon ? styles.inputWithLeftIcon : null,
            hasRightElement ? styles.inputWithRightEl : null,
          ]}
        />

        {hasRightElement ? (
          <View style={styles.rightSlot}>
            {verified ? (
              <View style={styles.verifiedBadge}>
                <Text style={styles.verifiedText}>✓</Text>
              </View>
            ) : showSecureToggle ? (
              <TouchableOpacity
                onPress={() => setHidden((current) => !current)}
                style={styles.eyeBtn}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={styles.eyeIcon}>{hidden ? "👁" : "🙈"}</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        ) : null}
      </View>

      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginTop: 12,
  },

  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#334155",
    marginBottom: 6,
    letterSpacing: 0.2,
  },

  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#CBD5E1",
    borderRadius: 14,
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 14,
    height: 52,
  },

  inputRowFocused: {
    borderColor: "#2563EB",
    backgroundColor: "#FFFFFF",
    ...Platform.select({
      ios: {
        shadowColor: "#2563EB",
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.18,
        shadowRadius: 6,
      },
      android: {
        elevation: 0,
      },
    }),
  },

  inputRowDisabled: {
    backgroundColor: "#F1F5F9",
    borderColor: "#E2E8F0",
    opacity: 0.7,
  },

  input: {
    flex: 1,
    height: "100%",
    paddingVertical: 0,
    color: "#0F172A",
    fontSize: 15,
    fontWeight: "700",
    includeFontPadding: false,
    textAlignVertical: "center",
  },

  inputWithLeftIcon: {
    marginLeft: 8,
  },

  inputWithRightEl: {
    marginRight: 8,
  },

  leftIcon: {
    fontSize: 17,
    marginRight: 2,
  },

  rightSlot: {
    width: 28,
    alignItems: "center",
    justifyContent: "center",
  },

  verifiedBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
  },

  verifiedText: {
    fontSize: 13,
    color: "#15803D",
    fontWeight: "900",
  },

  eyeBtn: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
  },

  eyeIcon: {
    fontSize: 16,
  },

  hint: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 5,
    marginLeft: 4,
  },
});
