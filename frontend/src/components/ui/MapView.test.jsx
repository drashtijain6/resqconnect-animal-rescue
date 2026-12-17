import React from 'react';
import { render, cleanup } from '@testing-library/react';
import MapView from './MapView';

jest.mock('react-leaflet', () => {
  const React = require('react');
  const MapContainer = ({ children, whenCreated }) => {
    React.useEffect(() => {
      whenCreated && whenCreated({ remove: () => {} });
    }, [whenCreated]);
    return React.createElement('div', { 'data-testid': 'map' }, children);
  };
  const TileLayer = () => React.createElement('div', null, null);
  const Marker = ({ children }) => React.createElement('div', null, children);
  const Popup = ({ children }) => React.createElement('div', null, children);
  const useMap = () => ({ fitBounds: () => {} });
  return { MapContainer, TileLayer, Marker, Popup, useMap };
});

afterEach(() => cleanup());

test('mounts and unmounts MapView multiple times without error', () => {
  const markers = [
    { id: '1', species: 'Cat', location: { coordinates: [77.59, 12.97], address: 'Test' }, status: 'reported' },
  ];

  for (let i = 0; i < 5; i += 1) {
    const { unmount } = render(<MapView markers={markers} />);
    unmount();
  }
});
