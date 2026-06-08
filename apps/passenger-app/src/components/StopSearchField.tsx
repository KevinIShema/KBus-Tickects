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
  const selectedValueRef = useRef(value || "");

  const cleanQuery = useMemo(() => query.trim(), [query]);

  useEffect(() => {
    setQuery(value || "");
    selectedValueRef.current = value || "";
  }, [value]);

  useEffect(() => {
    let cancelled = false;

    async function loadStops() {
      setError("");

      const selectedValue = selectedValueRef.current.trim();

      if (
        disabled ||
        !isFocused ||
        cleanQuery.length < 1 ||
        (selectedStopId && cleanQuery === selectedValue)
      ) {
        setStops([]);
        setLoading(false);
        return;
      }

      const requestId = requestIdRef.current + 1;
      requestIdRef.current = requestId;

      setLoading(true);

      try {
        const url = `${apiBaseUrl}/api/stops/search?q=${encodeURIComponent(
          cleanQuery
        )}&limit=8`;

        console.log("STOP SEARCH URL:", url);

        const response = await fetch(url);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data?.message);
          // throw new Error(data?.message || "Could not search stops.");
        }

        if (!cancelled && requestIdRef.current === requestId) {
          setStops(Array.isArray(data?.stops) ? data.stops : []);
        }
      } catch (err) {
        const message =
          err instanceof Error ? err.message : JSON.stringify(err);

        console.log("STOP SEARCH FAILED", {
          apiBaseUrl,
          cleanQuery,
          message,
          error: err
        });

        if (!cancelled) {
          setStops([]);
          setError(`Could not search stops: ${message}`);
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
  }, [apiBaseUrl, cleanQuery, disabled, isFocused, selectedStopId]);

  function handleTextChange(nextValue: string) {
    setQuery(nextValue);
    setStops([]);
    setError("");
    setLoading(false);
    onChange(nextValue, null);
  }

  function selectStop(stop: StopOption) {
    selectedValueRef.current = stop.displayName;
    setQuery(stop.displayName);
    setStops([]);
    setError("");
    setLoading(false);
    setIsFocused(false);
    Keyboard.dismiss();
    onChange(stop.displayName, stop);
  }

  const showSuggestions =
    isFocused &&
    cleanQuery.length >= 1 &&
    !(selectedStopId && cleanQuery === selectedValueRef.current.trim());

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>

      <View
        style={[styles.inputBox, selectedStopId ? styles.inputBoxSelected : null]}
      >
        <TextInput
          value={query}
          editable={!disabled}
          onChangeText={handleTextChange}
          onFocus={() => {
            if (!selectedStopId) {
              setIsFocused(true);
            } else {
              setIsFocused(false);
            }
          }}
          placeholder={placeholder}
          placeholderTextColor="#94a3b8"
          style={styles.input}
          autoCorrect={false}
          autoCapitalize="words"
        />

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="small" />
          </View>
        ) : null}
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
                    <Text style={styles.optionSubtitle}>
                      {getStopSubtitle(item)}
                    </Text>
                  </View>

                  {item.shortCode ? (
                    <Text style={styles.shortCode}>{item.shortCode}</Text>
                  ) : null}
                </Pressable>
              )}
            />
          ) : !loading && !error && cleanQuery.length >= 2 ? (
            <View style={styles.noResultBox}>
              <Text style={styles.noResultTitle}>
                No stop found for “{cleanQuery}”.
              </Text>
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
  loadingBox: {
    paddingHorizontal: 12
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