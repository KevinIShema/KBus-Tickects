import { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

export type StopOption = {
  id: string;
  canonicalName: string;
  displayName: string;
  shortCode?: string | null;
  province: string;
  district?: string | null;
  type: string;
  aliases?: string[];
  popularityScore?: number;
};

type StopSearchFieldProps = {
  label: string;
  value: string;
  selectedStopId?: string;
  apiBaseUrl: string;
  placeholder?: string;
  helperText?: string;
  disabled?: boolean;
  lightMode?: boolean;
  onChange: (value: string, stop: StopOption | null) => void;
  onFocus?: () => void;
};

function getStopSubtitle(stop: StopOption) {
  return [stop.district, stop.province, stop.type].filter(Boolean).join(" · ");
}

export function StopSearchField({
  label,
  value,
  selectedStopId,
  apiBaseUrl,
  placeholder = "Search stop or town…",
  helperText,
  disabled = false,
  lightMode = false,
  onChange,
  onFocus: onFocusProp,
}: StopSearchFieldProps) {
  const [query, setQuery] = useState(value || "");
  const [stops, setStops] = useState<StopOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [isFocused, setFocused] = useState(false);
  const [error, setError] = useState("");

  const requestIdRef = useRef(0);
  const cleanQuery = useMemo(() => query.trim(), [query]);

  useEffect(() => {
    const nextValue = value || "";
    setQuery((current) => (current === nextValue ? current : nextValue));
  }, [value]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setError("");

      if (disabled || cleanQuery.length < 1 || !isFocused) {
        setStops([]);
        setLoading(false);
        return;
      }

      const reqId = ++requestIdRef.current;
      setLoading(true);

      try {
        const params = new URLSearchParams({ q: cleanQuery, limit: "8" });
        const res = await fetch(`${apiBaseUrl}/api/stops/search?${params}`);
        const data = await res.json();

        if (!res.ok) throw new Error(data?.message || "Could not search stops.");

        if (!cancelled && requestIdRef.current === reqId) {
          setStops(Array.isArray(data?.stops) ? data.stops : []);
        }
      } catch (err) {
        if (!cancelled && requestIdRef.current === reqId) {
          setStops([]);
          setError(err instanceof Error ? err.message : "Could not search stops.");
        }
      } finally {
        if (!cancelled && requestIdRef.current === reqId) {
          setLoading(false);
        }
      }
    }

    const timeout = setTimeout(load, 250);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [apiBaseUrl, cleanQuery, disabled, isFocused]);

  function handleChange(next: string) {
    setQuery(next);
    onChange(next, null);
  }

  function pick(stop: StopOption) {
    setQuery(stop.displayName);
    setStops([]);
    setFocused(false);
    Keyboard.dismiss();
    onChange(stop.displayName, stop);
  }

  const showDropdown = isFocused && cleanQuery.length >= 1;
  const isSelected = !!selectedStopId;
  const theme = lightMode ? light : dark;

  return (
    <View style={s.wrapper}>
      {label ? <Text style={[s.label, theme.label]}>{label}</Text> : null}

      <View
        style={[
          s.inputBox,
          theme.inputBox,
          isSelected && theme.inputBoxSelected,
          isFocused && theme.inputBoxFocused,
        ]}
      >
        <TextInput
          value={query}
          editable={!disabled}
          onChangeText={handleChange}
          onFocus={() => {
            setFocused(true);
            onFocusProp?.();
          }}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          placeholderTextColor={lightMode ? "#94a3b8" : "rgba(255,255,255,0.3)"}
          style={[s.input, theme.input]}
          autoCorrect={false}
          autoCapitalize="words"
          returnKeyType="search"
          onSubmitEditing={() => Keyboard.dismiss()}
        />

        <View style={s.statusBox}>
          {loading ? (
            <ActivityIndicator size="small" color={lightMode ? "#2563EB" : "#3EB97A"} />
          ) : isSelected ? (
            <View style={[s.checkBadge, lightMode ? s.checkBadgeLight : s.checkBadgeDark]}>
              <Text style={[s.checkText, lightMode ? s.checkTextLight : s.checkTextDark]}>✓</Text>
            </View>
          ) : null}
        </View>
      </View>

      {helperText && !isSelected ? <Text style={[s.helperText, theme.helperText]}>{helperText}</Text> : null}
      {error ? <Text style={s.errorText}>{error}</Text> : null}

      {showDropdown ? (
        <View style={s.dropdown}>
          {stops.length > 0 ? (
            <FlatList
              keyboardShouldPersistTaps="always"
              nestedScrollEnabled
              data={stops}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <Pressable style={s.option} onPress={() => pick(item)}>
                  <View style={{ flex: 1 }}>
                    <Text style={s.optionTitle}>{item.displayName}</Text>
                    <Text style={s.optionSub}>{getStopSubtitle(item)}</Text>
                  </View>

                  {item.shortCode ? (
                    <View style={s.codeBadge}>
                      <Text style={s.codeText}>{item.shortCode}</Text>
                    </View>
                  ) : null}
                </Pressable>
              )}
            />
          ) : !loading && cleanQuery.length >= 2 ? (
            <View style={s.noResult}>
              <Text style={s.noResultTitle}>No stop found for "{cleanQuery}"</Text>
              <Text style={s.noResultSub}>Try another nearby town or terminal.</Text>
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  wrapper: { marginTop: 0, zIndex: 20 },

  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 48,
  },

  input: {
    flex: 1,
    height: "100%",
    paddingVertical: 0,
    fontSize: 15,
    fontWeight: "700",
    includeFontPadding: false,
    textAlignVertical: "center",
  },

  statusBox: {
    width: 28,
    alignItems: "flex-end",
    justifyContent: "center",
    paddingLeft: 6,
  },

  checkBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  checkBadgeLight: { backgroundColor: "#DCFCE7" },
  checkBadgeDark: { backgroundColor: "rgba(62,185,122,0.2)" },
  checkText: { fontSize: 12, fontWeight: "900" },
  checkTextLight: { color: "#15803D" },
  checkTextDark: { color: "#3EB97A" },

  label: { fontSize: 13, fontWeight: "700", marginBottom: 5 },
  helperText: { fontSize: 11, marginTop: 4, marginLeft: 2 },
  errorText: { color: "#b91c1c", fontSize: 12, fontWeight: "800", marginTop: 4, marginLeft: 2 },

  dropdown: {
    position: "absolute",
    top: "100%",
    left: 0,
    right: 0,
    marginTop: 4,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 16,
    backgroundColor: "#ffffff",
    overflow: "hidden",
    maxHeight: 280,
    zIndex: 50,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 8,
  },

  option: {
    padding: 13,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  optionTitle: { fontSize: 14, fontWeight: "800", color: "#0f172a" },
  optionSub: { fontSize: 12, color: "#64748B", marginTop: 2 },
  codeBadge: { backgroundColor: "#DBEAFE", borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 },
  codeText: { fontSize: 11, fontWeight: "900", color: "#1D4ED8" },
  noResult: { padding: 14 },
  noResultTitle: { fontSize: 14, fontWeight: "800", color: "#0f172a" },
  noResultSub: { fontSize: 12, color: "#64748B", marginTop: 3 },
});

const dark = StyleSheet.create({
  label: { color: "rgba(255,255,255,0.6)" },
  inputBox: { backgroundColor: "#1e2d3f", borderColor: "rgba(255,255,255,0.12)" },
  inputBoxFocused: { borderColor: "#3EB97A" },
  inputBoxSelected: { borderColor: "#3EB97A" },
  input: { color: "#ffffff" },
  helperText: { color: "rgba(255,255,255,0.35)" },
});

const light = StyleSheet.create({
  label: { color: "#334155" },
  inputBox: { backgroundColor: "#F8FAFC", borderColor: "#CBD5E1" },
  inputBoxFocused: { borderColor: "#2563EB" },
  inputBoxSelected: { borderColor: "#2563EB" },
  input: { color: "#0f172a" },
  helperText: { color: "#64748B" },
});
