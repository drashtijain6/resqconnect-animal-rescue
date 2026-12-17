import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Icon, LatLngBounds } from 'leaflet';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { MapPin, Navigation, ExternalLink } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet default icon issue
delete Icon.Default.prototype._getIconUrl;
Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const createCustomIcon = (severity) => {
  const colors = {
    'Critical': '#ef4444',
    'High': '#f97316',
    'Medium': '#eab308',
    'Low': '#22c55e'
  };
  
  return new Icon({
    iconUrl: `data:image/svg+xml;base64,${btoa(`
      <svg width="25" height="41" viewBox="0 0 25 41" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12.5 0C5.6 0 0 5.6 0 12.5C0 20.6 12.5 41 12.5 41S25 20.6 25 12.5C25 5.6 19.4 0 12.5 0Z" fill="${colors[severity] || '#3b82f6'}"/>
        <circle cx="12.5" cy="12.5" r="6" fill="white"/>
      </svg>
    `)}`,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
  });
};

const volunteerIcon = new Icon({
  iconUrl: `data:image/svg+xml;base64,${btoa(`
    <svg width="30" height="30" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="15" cy="15" r="12" fill="#3b82f6" stroke="white" stroke-width="3"/>
      <path d="M15 8C17.2 8 19 9.8 19 12C19 14.2 17.2 16 15 16C12.8 16 11 14.2 11 12C11 9.8 12.8 8 15 8Z" fill="white"/>
      <path d="M15 18C18 18 22 19.5 22 22V24H8V22C8 19.5 12 18 15 18Z" fill="white"/>
    </svg>
  `)}`,
  iconSize: [30, 30],
  iconAnchor: [15, 15],
});

const MapBounds = ({ bounds }) => {
  const map = useMap();
  
  useEffect(() => {
    if (bounds && bounds.isValid()) {
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [map, bounds]);
  
  return null;
};

const VolunteerMap = ({ volunteer, nearbyAlerts, assignedCases, onAcceptCase, onCaseClick }) => {
  const [mapCenter, setMapCenter] = useState([12.9716, 77.5946]); // Default to Bangalore
  
  useEffect(() => {
    if (volunteer?.location_lat && volunteer?.location_lng) {
      setMapCenter([volunteer.location_lat, volunteer.location_lng]);
    }
  }, [volunteer]);

  // Combine all cases for map bounds
  const allCases = [...(nearbyAlerts || []), ...(assignedCases || [])];
  
  // Create bounds for auto-fitting
  const bounds = allCases.length > 0 || volunteer?.location_lat ? 
    new LatLngBounds([
      ...(volunteer?.location_lat ? [[volunteer.location_lat, volunteer.location_lng]] : []),
      ...allCases.filter(c => c.location_lat && c.location_lng).map(c => [c.location_lat, c.location_lng])
    ]) : null;

  const handleGetDirections = (lat, lng) => {
    let url;
    if (volunteer?.location_lat && volunteer?.location_lng) {
      url = `https://www.google.com/maps/dir/?api=1&origin=${volunteer.location_lat},${volunteer.location_lng}&destination=${lat},${lng}&travelmode=driving`;
    } else {
      url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=driving`;
    }
    window.open(url, '_blank');
  };

  const getStatusColor = (status) => {
    const colors = {
      'New': 'bg-red-100 text-red-800',
      'Assigned': 'bg-blue-100 text-blue-800',
      'In Progress': 'bg-yellow-100 text-yellow-800',
      'Reached': 'bg-purple-100 text-purple-800',
      'Secured': 'bg-indigo-100 text-indigo-800',
      'Resolved': 'bg-green-100 text-green-800',
      'Closed': 'bg-gray-100 text-gray-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <Card className="h-[600px]">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <MapPin className="h-5 w-5" />
          <span>Rescue Map</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0 h-[500px]">
        <MapContainer
          center={mapCenter}
          zoom={13}
          style={{ height: '100%', width: '100%' }}
          className="rounded-b-lg"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          {/* Auto-fit bounds */}
          {bounds && <MapBounds bounds={bounds} />}
          
          {/* Volunteer Location */}
          {volunteer?.location_lat && volunteer?.location_lng && (
            <Marker
              position={[volunteer.location_lat, volunteer.location_lng]}
              icon={volunteerIcon}
            >
              <Popup>
                <div className="text-center">
                  <h3 className="font-semibold">Your Location</h3>
                  <p className="text-sm text-gray-600">Service Radius: {volunteer.service_radius_km || 10} km</p>
                  <p className="text-sm text-gray-600">
                    Status: {volunteer.availability ? 'Available' : 'Unavailable'}
                  </p>
                </div>
              </Popup>
            </Marker>
          )}
          
          {/* Nearby Alerts */}
          {nearbyAlerts?.map((alert) => (
            alert.location_lat && alert.location_lng && (
              <Marker
                key={`alert-${alert.id}`}
                position={[alert.location_lat, alert.location_lng]}
                icon={createCustomIcon(alert.severity)}
              >
                <Popup maxWidth={300}>
                  <div className="space-y-3">
                    {/* Image */}
                    {alert.image_url && (
                      <img
                        src={alert.image_url}
                        alt="Rescue"
                        className="w-full h-32 object-cover rounded"
                      />
                    )}
                    
                    <div>
                      <h3 className="font-semibold text-sm">
                        {alert.category} - {alert.species}
                      </h3>
                      <Badge className={`${getStatusColor(alert.status)} text-xs mt-1`}>
                        {alert.severity}
                      </Badge>
                    </div>
                    
                    <p className="text-xs text-gray-600 line-clamp-2">
                      {alert.description}
                    </p>
                    
                    <div className="text-xs text-gray-500">
                      <div className="flex items-center">
                        <MapPin className="h-3 w-3 mr-1" />
                        {alert.distance ? `${alert.distance} km` : 'Unknown distance'}
                      </div>
                      <div className="flex items-center mt-1">
                        <span className="font-medium">Reporter:</span> {alert.reporter?.full_name}
                      </div>
                    </div>
                    
                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onCaseClick && onCaseClick(alert)}
                        className="flex-1 text-xs"
                      >
                        View Details
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => onAcceptCase && onAcceptCase(alert.id)}
                        className="flex-1 text-xs"
                      >
                        Accept
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleGetDirections(alert.location_lat, alert.location_lng)}
                        className="p-2"
                      >
                        <Navigation className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </Popup>
              </Marker>
            )
          ))}
          
          {/* Assigned Cases */}
          {assignedCases?.map((case_item) => (
            case_item.location_lat && case_item.location_lng && (
              <Marker
                key={`case-${case_item.id}`}
                position={[case_item.location_lat, case_item.location_lng]}
                icon={createCustomIcon('Medium')} // Default color for assigned cases
              >
                <Popup maxWidth={300}>
                  <div className="space-y-3">
                    {/* Image */}
                    {case_item.image_url && (
                      <img
                        src={case_item.image_url}
                        alt="Rescue"
                        className="w-full h-32 object-cover rounded cursor-pointer"
                        onClick={() => onCaseClick && onCaseClick(case_item)}
                      />
                    )}
                    
                    <div>
                      <h3 className="font-semibold text-sm">
                        {case_item.category} Rescue
                      </h3>
                      <Badge className={`${getStatusColor(case_item.status)} text-xs mt-1`}>
                        {case_item.status}
                      </Badge>
                    </div>
                    
                    <p className="text-xs text-gray-600 line-clamp-2">
                      {case_item.description}
                    </p>
                    
                    <div className="text-xs text-gray-500">
                      <div className="flex items-center">
                        <MapPin className="h-3 w-3 mr-1" />
                        {case_item.distance ? `${case_item.distance} km` : 'Unknown distance'}
                      </div>
                      <div className="flex items-center mt-1">
                        <span className="font-medium">Reporter:</span> {case_item.reporter?.full_name}
                      </div>
                    </div>
                    
                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onCaseClick && onCaseClick(case_item)}
                        className="flex-1 text-xs"
                      >
                        View Details
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleGetDirections(case_item.location_lat, case_item.location_lng)}
                        className="p-2"
                      >
                        <Navigation className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </Popup>
              </Marker>
            )
          ))}
        </MapContainer>
      </CardContent>
    </Card>
  );
};

export default VolunteerMap;
