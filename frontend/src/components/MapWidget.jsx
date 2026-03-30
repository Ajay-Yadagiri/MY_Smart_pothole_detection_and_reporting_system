import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';

import iconUrl from 'leaflet/dist/images/marker-icon.png';
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
  iconUrl,
  iconRetinaUrl,
  shadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

const LocationUpdater = ({ lat, lng }) => {
  const map = useMap();
  useEffect(() => {
    map.flyTo([lat, lng], map.getZoom());
  }, [lat, lng, map]);
  return null;
};

const BoundsUpdater = ({ markers }) => {
  const map = useMap();
  useEffect(() => {
    if (markers && markers.length > 0) {
      const bounds = L.latLngBounds(markers.map(m => [m.lat, m.lng]));
      if (markers.length === 1) {
        map.flyTo([markers[0].lat, markers[0].lng], 15);
      } else {
        map.fitBounds(bounds, { padding: [50, 50] });
      }
    }
  }, [markers, map]);
  return null;
};

const DraggableMarker = ({ lat, lng, onLocationChange }) => {
  useMapEvents({
    click(e) {
      if (onLocationChange) onLocationChange(e.latlng.lat, e.latlng.lng);
    },
  });

  return (
    <Marker
      position={[lat, lng]}
      draggable={true}
      eventHandlers={{
        dragend: (e) => {
          const marker = e.target;
          const position = marker.getLatLng();
          if (onLocationChange) onLocationChange(position.lat, position.lng);
        },
      }}
    />
  );
};

const MapWidget = ({ lat, lng, onLocationChange, readOnly = false, markers = [] }) => {
  const center = [lat || 20.5937, lng || 78.9629];

  return (
    <div className="w-full h-full rounded-xl overflow-hidden shadow-lg border border-gray-700 pointer-events-auto">
      <MapContainer
        center={center}
        zoom={15}
        style={{ height: '100%', width: '100%', background: '#242f3e' }}
        zoomControl={!readOnly}
        dragging={!readOnly}
        scrollWheelZoom={!readOnly}
        doubleClickZoom={!readOnly}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        
        {(!readOnly || markers.length === 0) && <LocationUpdater lat={center[0]} lng={center[1]} />}
        {readOnly && markers.length > 0 && <BoundsUpdater markers={markers} />}

        {!readOnly && (
          <DraggableMarker lat={center[0]} lng={center[1]} onLocationChange={onLocationChange} />
        )}

        {readOnly && markers.length > 0 && markers.map((m, idx) => {
          const customIcon = m.icon ? L.icon({
            iconUrl: m.icon,
            iconSize: [32, 32],
            iconAnchor: [16, 32],
            popupAnchor: [0, -32],
          }) : DefaultIcon;

          return (
            <Marker key={idx} position={[m.lat, m.lng]} icon={customIcon} title={m.title} />
          );
        })}
      </MapContainer>
    </div>
  );
};

export default MapWidget;
