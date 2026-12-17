import React, { useEffect, useRef, useLayoutEffect, useState } from "react";
import { MapContainer, TileLayer, useMap, Polyline } from "react-leaflet";
import MarkerClusterGroup from './MarkerClusterGroup';
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix default marker icons for CRA
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require("leaflet/dist/images/marker-icon-2x.png"),
  iconUrl: require("leaflet/dist/images/marker-icon.png"),
  shadowUrl: require("leaflet/dist/images/marker-shadow.png"),
});

const FitBounds = ({ markers }) => {
  const map = useMap();
  useEffect(() => {
    if (markers && markers.length) {
      const bounds = L.latLngBounds(
        markers.map((m) => [
          m.location.coordinates[1],
          m.location.coordinates[0],
        ])
      );
      map.fitBounds(bounds, { padding: [40, 40] });
    }
  }, [markers, map]);
  return null;
};

class MapErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(err, info) {
    // console.warn('Map render error', err, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-64 rounded-lg overflow-hidden flex flex-col items-center justify-center bg-gray-100 text-gray-600 gap-3">
          <div>Map unavailable</div>
          {this.props.onReset && (
            <button
              onClick={this.props.onReset}
              className="px-3 py-1 rounded bg-blue-600 text-white text-sm"
            >
              Retry
            </button>
          )}
        </div>
      );
    }
    return this.props.children;
  }
}

const UserMarker = ({ userLocation }) => {
  const map = useMap();
  const markerRef = useRef(null);

  useEffect(() => {
    if (!map || !userLocation) return;
    const lat = userLocation.lat;
    const lng = userLocation.lng;

    // Pulse dot icon using pure Tailwind classes
    const icon = L.divIcon({
      className: 'user-location-marker',
      html: `
        <div class="relative flex items-center justify-center w-8 h-8">
          <div class="absolute w-6 h-6 rounded-full bg-blue-500 opacity-40 animate-ping"></div>
          <div class="relative w-4 h-4 rounded-full bg-blue-600 border-2 border-white shadow-md"></div>
        </div>
      `,
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    });

    const marker = L.marker([lat, lng], { icon });
    marker.bindPopup("You are here");
    marker.addTo(map);
    markerRef.current = marker;

    return () => {
      if (markerRef.current) {
        try {
          map.removeLayer(markerRef.current);
        } catch (e) {
          // ignore
        }
      }
    };
  }, [map, userLocation]);

  return null;
};

// Routing layer drawing road paths between user location and rescue
const RoutingLayer = ({ userLocation, routeDestination }) => {
  const map = useMap();
  const [routeCoords, setRouteCoords] = useState([]);

  useEffect(() => {
    if (!map || !userLocation || !routeDestination) {
      setRouteCoords([]);
      return;
    }

    const fetchRoute = async () => {
      try {
        const url = `https://router.project-osrm.org/route/v1/driving/${userLocation.lng},${userLocation.lat};${routeDestination.lng},${routeDestination.lat}?overview=full&geometries=geojson`;
        const res = await fetch(url);
        const data = await res.json();
        
        if (data && data.routes && data.routes[0]) {
          const geojsonCoords = data.routes[0].geometry.coordinates;
          const latLngs = geojsonCoords.map((coord) => [coord[1], coord[0]]);
          setRouteCoords(latLngs);
          
          // Fit bounds to show user, rescue, and route path perfectly centered
          const bounds = L.latLngBounds([
            [userLocation.lat, userLocation.lng],
            [routeDestination.lat, routeDestination.lng]
          ]);
          map.fitBounds(bounds, { padding: [50, 50] });
        }
      } catch (error) {
        console.error("Error fetching OSRM routing details:", error);
      }
    };

    fetchRoute();
  }, [map, userLocation, routeDestination]);

  if (!routeCoords.length) return null;

  return (
    <Polyline
      positions={routeCoords}
      color="#2563eb"
      weight={5}
      opacity={0.8}
      lineCap="round"
      lineJoin="round"
    />
  );
};

const MapView = ({ markers = [], className = "", onMarkerClick, selectedMarkerId, userLocation, routeDestination }) => {
  const centre = markers.length
    ? [markers[0].location.coordinates[1], markers[0].location.coordinates[0]]
    : (userLocation ? [userLocation.lat, userLocation.lng] : [12.9716, 77.5946]);

  const mapRef = useRef(null);
  const idRef = useRef(`map-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`);
  const [shouldRender, setShouldRender] = useState(false);
  const id = idRef.current;

  useLayoutEffect(() => {
    // If an element with the generated id already has a leaflet map, regenerate a unique id
    const el = document.getElementById(idRef.current);
    if (el && el._leaflet_id) {
      idRef.current = `map-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
    }
    // allow rendering the MapContainer after ensuring a unique id
    setShouldRender(true);
  }, []);

  useEffect(() => {
    return () => {
      if (mapRef.current) {
        try {
          if (process.env.NODE_ENV !== 'production') {
            console.debug('[MapView] removing map', { id: idRef.current, leafletId: mapRef.current._leaflet_id });
          }
          mapRef.current.remove();
        } catch (e) {
          // ignore removal errors
        }
        mapRef.current = null;
      }
    };
  }, []);

  const handleRetry = () => {
    idRef.current = `map-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
    setShouldRender(false);
    setTimeout(() => setShouldRender(true), 50);
  };

  const defaultHeightClass = className.includes("h-") ? "" : "h-64";

  if (!shouldRender) return <div className={`w-full rounded-lg overflow-hidden ${defaultHeightClass} ${className}`} />;

  return (
    <div className={`w-full rounded-lg overflow-hidden ${defaultHeightClass} ${className}`}>
      <MapErrorBoundary onReset={handleRetry}>
      <MapContainer id={id}
        center={centre}
        zoom={13}
        style={{ height: "100%", width: "100%" }}
        scrollWheelZoom={false}
        whenCreated={(map) => {
          if (process.env.NODE_ENV !== 'production') {
            console.debug('[MapView] map created', { id: idRef.current, leafletId: map._leaflet_id });
          }
          mapRef.current = map;
        }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds markers={markers} />
        {userLocation && <UserMarker userLocation={userLocation} />}
        {userLocation && routeDestination && (
          <RoutingLayer userLocation={userLocation} routeDestination={routeDestination} />
        )}
        <MarkerClusterGroup
          markers={markers}
          onMarkerClick={onMarkerClick}
          selectedMarkerId={selectedMarkerId}
        />
      </MapContainer>
      </MapErrorBoundary>
    </div>
  );
};

export default MapView;
