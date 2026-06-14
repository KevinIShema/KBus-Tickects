import { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View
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
  placeholder = "Search town, terminal, stop...",
  helperText,
  disabled = false,
  onChange
}: StopSearchFieldProps) {
  const [query, setQuery] = useState(value || "");
  const [stops, setStops] = useState<StopOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [error, setError] = useState("");

  const requestIdRef = useRef(0);

  const cleanQuery = useMemo(() => query.trim(), [query]);

  useEffect(() => {
    setQuery(value || "");
  }, [value]);

  useEffect(() => {
    let cancelled = false;

    async function loadStops() {
      setError("");

      if (disabled || cleanQuery.length < 1 || !isFocused) {
        setStops([]);
        return;
      }

      const requestId = requestIdRef.current + 1;
      requestIdRef.current = requestId;

      setLoading(true);

      try {
        const params = new URLSearchParams({
          q: cleanQuery,
          limit: "8"
        });

        const response = await fetch(
          `${apiBaseUrl}/api/stops/search?${params.toString()}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data?.message || "Could not search stops.");
        }

        if (!cancelled && requestIdRef.current === requestId) {
          setStops(Array.isArray(data?.stops) ? data.stops : []);
        }
      } catch (err) {
        if (!cancelled) {
          setStops([]);
          setError(err instanceof Error ? err.message : "Could not search stops.");
        }
      } finally {
        if (!cancelled && requestIdRef.current === requestId) {
          setLoading(false);
        }
      }
    }

    const timeout = setTimeout(loadStops, 250);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [apiBaseUrl, cleanQuery, disabled, isFocused]);

  function handleTextChange(nextValue: string) {
    setQuery(nextValue);
    onChange(nextValue, null);
  }

  function selectStop(stop: StopOption) {
    setQuery(stop.displayName);
    setStops([]);
    setIsFocused(false);
    Keyboard.dismiss();
    onChange(stop.displayName, stop);
  }

  const showSuggestions = isFocused && cleanQuery.length >= 1;

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>

      <View style={[styles.inputBox, selectedStopId ? styles.inputBoxSelected : null]}>
        <TextInput
          value={query}
          editable={!disabled}
          onChangeText={handleTextChange}
          onFocus={() => setIsFocused(true)}
          placeholder={placeholder}
          placeholderTextColor="#94a3b8"
          style={styles.input}
          autoCorrect={false}
          autoCapitalize="words"
        />

        <View style={styles.statusBox}>
          {loading ? (
            <ActivityIndicator size="small" />
          ) : (
            <Text style={styles.statusText}>{selectedStopId ? "Selected" : "Stop"}</Text>
          )}
        </View>
      </View>

      {helperText ? <Text style={styles.helperText}>{helperText}</Text> : null}

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      {showSuggestions ? (
        <View style={styles.dropdown}>
          {stops.length > 0 ? (
            <FlatList
              keyboardShouldPersistTaps="handled"
              data={stops}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <Pressable style={styles.option} onPress={() => selectStop(item)}>
                  <View style={styles.optionMain}>
                    <Text style={styles.optionTitle}>{item.displayName}</Text>
                    <Text style={styles.optionSubtitle}>{getStopSubtitle(item)}</Text>
                  </View>

                  {item.shortCode ? (
                    <Text style={styles.shortCode}>{item.shortCode}</Text>
                  ) : null}
                </Pressable>
              )}
            />
          ) : !loading && cleanQuery.length >= 2 ? (
            <View style={styles.noResultBox}>
              <Text style={styles.noResultTitle}>No stop found for “{cleanQuery}”.</Text>
              <Text style={styles.noResultText}>
                Try another nearby town or terminal.
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginTop: 10,
    zIndex: 20
  },
  label: {
    color: "#0f172a",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 6
  },
  inputBox: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 12,
    backgroundColor: "#ffffff",
    flexDirection: "row",
    alignItems: "center"
  },
  inputBoxSelected: {
    borderColor: "#2563eb"
  },
  input: {
    flex: 1,
    padding: 14,
    fontSize: 16,
    color: "#0f172a"
  },
  statusBox: {
    paddingHorizontal: 12
  },
  statusText: {
    color: "#64748b",
    fontSize: 12,
    fontWeight: "900"
  },
  helperText: {
    color: "#64748b",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 5
  },
  errorText: {
    color: "#b91c1c",
    fontSize: 12,
    fontWeight: "800",
    marginTop: 5
  },
  dropdown: {
    marginTop: 6,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 14,
    backgroundColor: "#ffffff",
    overflow: "hidden",
    maxHeight: 280
  },
  option: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10
  },
  optionMain: {
    flex: 1
  },
  optionTitle: {
    color: "#0f172a",
    fontSize: 15,
    fontWeight: "900"
  },
  optionSubtitle: {
    color: "#64748b",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 3
  },
  shortCode: {
    alignSelf: "flex-start",
    backgroundColor: "#dbeafe",
    color: "#1d4ed8",
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
    fontSize: 11,
    fontWeight: "900"
  },
  noResultBox: {
    padding: 14
  },
  noResultTitle: {
    color: "#0f172a",
    fontSize: 14,
    fontWeight: "900"
  },
  noResultText: {
    color: "#64748b",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 4
  }
});