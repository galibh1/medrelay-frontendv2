"use client";
import "leaflet/dist/leaflet.css";
import type { Map as LeafletMap, Marker } from "leaflet";
import { Crosshair, LocateFixed, MapPin } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "./ui/button";

type Props = { latitude: string; longitude: string; onChange: (lat: string, lng: string) => void };
const dhaka: [number, number] = [23.8103, 90.4125];

export default function LocationPicker({ latitude, longitude, onChange }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const current = useRef(onChange);
  const generation = useRef(0);
  const [waiting, setWaiting] = useState(false);
  const [notice, setNotice] = useState("");
  const [failed, setFailed] = useState(false);
  const [layer, setLayer] = useState<{ map: LeafletMap; pin: Marker }>();
  const lat = Number(latitude),
    lng = Number(longitude);
  const valid = Boolean(
    latitude.trim() && longitude.trim() && Math.abs(lat) <= 90 && Math.abs(lng) <= 180,
  );

  useEffect(() => {
    current.current = onChange;
  }, [onChange]);
  useEffect(() => {
    const node = container.current;
    if (!node) return;
    let disposed = false,
      started = false;
    let map: LeafletMap | undefined;
    const resize = new ResizeObserver(() => {
      if (!node.clientWidth || !node.clientHeight) return;
      if (started) {
        map?.invalidateSize();
        return;
      }
      started = true;
      import("leaflet")
        .then((L) => {
          if (disposed) return;
          map = L.map(node, { scrollWheelZoom: false, worldCopyJump: true }).setView(dhaka, 12);
          const pin = L.marker(dhaka, {
            draggable: true,
            title: "Selected location",
            icon: L.divIcon({
              className: "",
              iconSize: [32, 40],
              iconAnchor: [16, 39],
              html: '<svg width="32" height="40" viewBox="0 0 32 40" aria-hidden="true"><path fill="#cf1638" stroke="white" stroke-width="2" d="M16 39C12 34 1 23 1 16a15 15 0 1 1 30 0c0 7-11 18-15 23Z"/><circle cx="16" cy="16" r="6" fill="white"/></svg>',
            }),
          });
          function select(point: import("leaflet").LatLng) {
            generation.current++;
            setWaiting(false);
            setNotice("");
            current.current(point.lat.toFixed(6), point.wrap().lng.toFixed(6));
          }
          map.on("click", (e) => select(e.latlng));
          pin.on("dragend", () => select(pin.getLatLng()));
          L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 19,
            attribution:
              '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
          })
            .on("tileerror", () => setFailed(true))
            .addTo(map);
          setLayer({ map, pin });
        })
        .catch(() => {
          if (!disposed) setFailed(true);
        });
    });
    resize.observe(node);
    return () => {
      disposed = true;
      generation.current++;
      resize.disconnect();
      map?.remove();
    };
  }, []);
  useEffect(() => {
    if (!layer) return;
    const { map, pin } = layer;
    if (!valid) {
      pin.remove();
      return;
    }
    pin.setLatLng([lat, lng]).addTo(map);
    map.setView([lat, lng], Math.max(map.getZoom(), 15), { animate: false });
  }, [layer, lat, lng, valid]);

  function locate() {
    const ticket = ++generation.current;
    function unavailable() {
      if (ticket !== generation.current) return;
      setWaiting(false);
      setNotice("Location unavailable. Tap the map or enter coordinates manually.");
    }
    if (!navigator.geolocation) return unavailable();
    setWaiting(true);
    setNotice("");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (ticket !== generation.current) return;
        setWaiting(false);
        current.current(coords.latitude.toFixed(6), coords.longitude.toFixed(6));
        setNotice(`Estimated accuracy ±${Math.round(coords.accuracy)} m. Check the pin.`);
      },
      unavailable,
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    );
  }
  return (
    <div className="geo-picker my-5 grid min-w-0 gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button secondary disabled={waiting} onClick={locate}>
          <LocateFixed size={17} />
          {waiting ? "Locating…" : "Use my current location"}
        </Button>
        {valid && layer && (
          <button
            type="button"
            className="flex min-h-11 items-center gap-2 text-sm font-semibold"
            onClick={() => layer.map.setView([lat, lng], 16)}
          >
            <Crosshair size={16} /> Recenter
          </button>
        )}
      </div>
      <section
        ref={container}
        aria-label="Select a location on the map"
        className="relative isolate z-0 h-64 w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 sm:h-72"
      />
      <div aria-live="polite" className="text-sm text-slate-600">
        <div className="flex items-center gap-2 font-semibold text-slate-800">
          <MapPin size={17} className="shrink-0 text-rose-700" />
          {valid ? "Location selected · Drag the pin to adjust" : "Tap the map to place a pin"}
        </div>
        {notice && <div>{notice}</div>}
        {failed && <div>Map tiles unavailable. GPS and manual entry still work.</div>}
      </div>
      <details style={{ padding: 0, margin: 0, border: 0, boxShadow: "none" }}>
        <summary className="cursor-pointer py-2 text-sm font-semibold">
          Enter coordinates manually
        </summary>
        <div className="grid gap-3 sm:grid-cols-2">
          {(["Latitude", "Longitude"] as const).map((label, i) => (
            <label key={label}>
              {label}
              <input
                type="number"
                step="any"
                min={i ? -180 : -90}
                max={i ? 180 : 90}
                value={i ? longitude : latitude}
                onChange={(e) => {
                  generation.current++;
                  setWaiting(false);
                  setNotice("");
                  const next = e.target.value;
                  onChange(i ? latitude : next, i ? next : longitude);
                }}
              />
            </label>
          ))}
        </div>
      </details>
    </div>
  );
}
