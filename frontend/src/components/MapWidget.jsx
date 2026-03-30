import React, { useEffect, useRef } from 'react';

const MapWidget = ({ lat, lng, onLocationChange, readOnly = false, markers = [] }) => {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerInstanceRef = useRef(null);

  useEffect(() => {
    // Wait for window.google to exist
    const interval = setInterval(() => {
      if (window.google) {
        clearInterval(interval);
        initMap();
      }
    }, 100);
    return () => clearInterval(interval);
  }, []);

  const initMap = () => {
    if (!window.google) return;

    if (!mapInstanceRef.current) {
      mapInstanceRef.current = new window.google.maps.Map(mapRef.current, {
        center: { lat, lng },
        zoom: 16,
        styles: [
          { elementType: "geometry", stylers: [{ color: "#242f3e" }] },
          { elementType: "labels.text.stroke", stylers: [{ color: "#242f3e" }] },
          { elementType: "labels.text.fill", stylers: [{ color: "#746855" }] },
          { featureType: "road", elementType: "geometry", stylers: [{ color: "#38414e" }] },
          { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#212a37" }] },
          { featureType: "water", elementType: "geometry", stylers: [{ color: "#17263c" }] },
        ],
        disableDefaultUI: readOnly,
      });
    }

    if (!readOnly && !markers.length) {
      if (!markerInstanceRef.current) {
        markerInstanceRef.current = new window.google.maps.Marker({
          position: { lat, lng },
          map: mapInstanceRef.current,
          draggable: true,
          animation: window.google.maps.Animation.DROP,
        });

        window.google.maps.event.addListener(markerInstanceRef.current, 'dragend', () => {
          const position = markerInstanceRef.current.getPosition();
          if (onLocationChange) {
            onLocationChange(position.lat(), position.lng());
          }
        });
      }
    }
    
    if (readOnly && markers.length > 0) {
      // Clear old markers if any (for dashboard)
      markers.forEach(m => {
        new window.google.maps.Marker({
          position: { lat: m.lat, lng: m.lng },
          map: mapInstanceRef.current,
          icon: m.icon || 'http://maps.google.com/mapfiles/ms/icons/red-dot.png',
          title: m.title || 'Pothole'
        });
      });
    }
  };

  useEffect(() => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setCenter({ lat, lng });
      if (markerInstanceRef.current && !readOnly) {
        markerInstanceRef.current.setPosition({ lat, lng });
      }
    }
  }, [lat, lng]);

  return <div ref={mapRef} className="w-full h-full rounded-xl overflow-hidden shadow-lg border border-gray-700 pointer-events-auto" />;
};

export default MapWidget;
