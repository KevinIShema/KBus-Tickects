"use client";

import { useEffect, useMemo, useRef, useState } from "react";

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
  disabled?: boolean;
  helperText?: string;
  onFocus?: () => void; // Keeps TypeScript solved
  onChange: (value: string, stop: StopOption | null) => void;
  onRequestStop?: (typedValue: string) => void;
};

function getStopSubtitle(stop: StopOption) {
  return [stop.district, stop.province, stop.type]
    .filter(Boolean)
    .join(" · ");
}

function normalize(value: string) {
  return value.trim().toLowerCase();
}

export function StopSearchField({
  label,
  value,
  selectedStopId,
  onFocus,
  apiBaseUrl,
  placeholder = "Search stop, town, terminal, alias...",
  disabled = false,
  helperText,
  onChange,
  onRequestStop
}: StopSearchFieldProps) {
  const [query, setQuery] = useState(value || "");
  const [stops, setStops] = useState<StopOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const wrapperRef = useRef<HTMLDivElement | null>(null);

  const cleanQuery = useMemo(() => query.trim(), [query]);

  useEffect(() => {
    setQuery(value || "");
  }, [value]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (!wrapperRef.current) return;

      if (!wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setHighlightedIndex(-1);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadStops() {
      setError("");

      if (disabled) {
        setStops([]);
        return;
      }

      const shouldSearch = cleanQuery.length >= 1;

      if (!shouldSearch) {
        setStops([]);
        return;
      }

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
          throw new Error(data?.message);
        }

        if (!cancelled) {
          setStops(Array.isArray(data?.stops) ? data.stops : []);
          setIsOpen(true);
          setHighlightedIndex(-1);
        }
      } catch (err) {
        if (!cancelled) {
          setStops([]);
          setError(err instanceof Error ? err.message : "Could not search stops.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    const timeout = window.setTimeout(loadStops, 250);

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, [apiBaseUrl, cleanQuery, disabled]);

  function selectStop(stop: StopOption) {
    setQuery(stop.displayName);
    setIsOpen(false);
    setHighlightedIndex(-1);
    onChange(stop.displayName, stop);
  }

  function handleTextChange(nextValue: string) {
    setQuery(nextValue);
    setIsOpen(true);
    onChange(nextValue, null);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (!isOpen || stops.length === 0) {
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlightedIndex((current) =>
        current >= stops.length - 1 ? 0 : current + 1
      );
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlightedIndex((current) =>
        current <= 0 ? stops.length - 1 : current - 1
      );
    }

    if (event.key === "Enter" && highlightedIndex >= 0) {
      event.preventDefault();
      selectStop(stops[highlightedIndex]);
    }

    if (event.key === "Escape") {
      setIsOpen(false);
      setHighlightedIndex(-1);
    }
  }

  const exactMatch = stops.some((stop) => {
    const target = normalize(cleanQuery);

    return [
      stop.canonicalName,
      stop.displayName,
      stop.shortCode || "",
      ...(stop.aliases || [])
    ].some((item) => normalize(item) === target);
  });

  const showRequestButton =
    Boolean(onRequestStop) &&
    cleanQuery.length >= 2 &&
    !loading &&
    isOpen &&
    stops.length === 0 &&
    !exactMatch;

  return (
    <div ref={wrapperRef} className="relative">
      <label className="block">
        <span className="text-sm font-bold text-slate-300">{label}</span>

        <div className="relative mt-2">
          <input
            value={query}
            disabled={disabled}
            onChange={(event) => handleTextChange(event.target.value)}
            // FIX: This triggers the automatic search reset and clears old selections smoothly
            onFocus={() => {
              setIsOpen(true); 
              if (onFocus) onFocus(); 
            }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 pr-24 text-white outline-none focus:border-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
          />

          <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-black text-slate-500">
            {loading ? "Searching..." : selectedStopId ? "Selected" : "Stop"}
          </div>
        </div>
      </label>

      {helperText && (
        <p className="mt-1 text-xs font-semibold text-slate-500">
          {helperText}
        </p>
      )}

      {error && (
        <p className="mt-1 text-xs font-bold text-red-300">{error}</p>
      )}

      {isOpen && cleanQuery.length >= 1 && (
        <div className="absolute z-50 mt-2 max-h-80 w-full overflow-auto rounded-2xl border border-slate-700 bg-slate-950 shadow-2xl">
          {stops.length > 0 ? (
            stops.map((stop, index) => (
              <button
                key={stop.id}
                type="button"
                onMouseDown={(event) => {
                  event.preventDefault();
                  selectStop(stop);
                }}
                onMouseEnter={() => setHighlightedIndex(index)}
                className={`block w-full px-4 py-3 text-left hover:bg-slate-800 ${
                  highlightedIndex === index ? "bg-slate-800" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-black text-slate-100">
                      {stop.displayName}
                    </p>

                    <p className="mt-1 text-xs font-semibold text-slate-400">
                      {getStopSubtitle(stop)}
                    </p>
                  </div>

                  {stop.shortCode && (
                    <span className="rounded-full bg-blue-950 px-2 py-1 text-[10px] font-black text-blue-200">
                      {stop.shortCode}
                    </span>
                  )}
                </div>
              </button>
            ))
          ) : (
            <div className="p-4">
              {loading ? (
                <p className="text-sm font-semibold text-slate-400">
                  Searching stops...
                </p>
              ) : (
                <>
                  <p className="text-sm font-bold text-slate-300">
                    No stop found for “{cleanQuery}”.
                  </p>

                  <p className="mt-1 text-xs font-semibold text-slate-500">
                    Check spelling or request this stop for admin approval.
                  </p>

                  {showRequestButton && (
                    <button
                      type="button"
                      onMouseDown={(event) => {
                        event.preventDefault();
                        onRequestStop?.(cleanQuery);
                        setIsOpen(false);
                      }}
                      className="mt-3 rounded-xl bg-blue-600 px-4 py-2 text-xs font-black text-white hover:bg-blue-500"
                    >
                      + Request this stop
                    </button>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}