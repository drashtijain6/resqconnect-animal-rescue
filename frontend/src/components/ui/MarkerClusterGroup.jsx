import React, { useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import L from '../../utils/leafletPlugins';

const MarkerClusterGroup = ({ markers = [], onMarkerClick, selectedMarkerId }) => {
  const map = useMap();
  const clusterRef = useRef(null);
  const markersRef = useRef({});

  useEffect(() => {
    if (!map) return;

    // initialize cluster group
    const cluster = L.markerClusterGroup();
    clusterRef.current = cluster;

    // Add markers (use divIcon so we can style & animate them)
    const layerMarkers = [];
    markers.forEach((m) => {
      const lat = m.location.coordinates[1];
      const lng = m.location.coordinates[0];
      const icon = L.divIcon({
        className: 'rescue-marker',
        html: `<div class="marker-dot"></div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });
      const marker = L.marker([lat, lng], { icon });
      marker._rescueId = m.id;
      marker.bindPopup(`\n<div style=\"font-size:12px;\">\n  <div style=\"font-weight:700;\">${m.species}</div>\n  <div style=\"color:#6b7280; font-size:12px;\">${m.location.address}</div>\n</div>`);
      marker.on('click', () => onMarkerClick && onMarkerClick(m.id));
      // hover animations
      marker.on('mouseover', () => {
        if (marker._icon) marker._icon.classList.add('rescue-marker--hover');
      });
      marker.on('mouseout', () => {
        if (marker._icon) marker._icon.classList.remove('rescue-marker--hover');
      });
      markersRef.current[m.id] = marker;
      layerMarkers.push(marker);
    });

    layerMarkers.forEach((lm) => cluster.addLayer(lm));
    map.addLayer(cluster);

    return () => {
      try {
        map.removeLayer(cluster);
      } catch (e) {
        // ignore
      }
      clusterRef.current = null;
      markersRef.current = {};
    };
  }, [map, markers, onMarkerClick]);

  // open selected marker popup and add selected styling
  useEffect(() => {
    if (!map) return;
    // clear previous selection
    Object.values(markersRef.current).forEach((m) => {
      if (m && m._icon) m._icon.classList.remove('rescue-marker--selected');
    });
    if (!selectedMarkerId) return;
    const marker = markersRef.current[selectedMarkerId];
    if (marker && map) {
      map.setView(marker.getLatLng(), map.getZoom(), { animate: true });
      marker.openPopup();
      // add selected class once the icon exists in DOM
      setTimeout(() => {
        if (marker._icon) marker._icon.classList.add('rescue-marker--selected');
      }, 50);
    }
  }, [selectedMarkerId, map]);

  return null;
};

export default MarkerClusterGroup;
