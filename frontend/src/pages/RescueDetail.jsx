import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import {
  MapPin,
  Phone,
  MessageCircle,
  Calendar,
  User,
  AlertCircle,
  Heart,
  ArrowLeft,
  CheckCircle,
  XCircle,
  Clock,
  Truck,
  Trash2,
  Navigation,
} from "lucide-react";
import { toast } from "sonner";
import { rescueStatuses, severityLevels } from "../mock";
import { apiRequest, API_BASE_URL } from "../lib/api";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import StatusBadge from "../components/ui/status-badge";
import { getVeterinaryFirstAid } from "../utils/firstAidHelper";
import socketService from "../services/socket.service";

// High-Fidelity Severity color-matched gradient fallbacks
const SeverityFallbackImage = ({ category, severity }) => {
  const getGradient = () => {
    switch (severity?.toLowerCase()) {
      case "critical":
      case "high":
        return "from-red-500 via-rose-600 to-red-700 text-red-100";
      case "medium":
        return "from-amber-400 via-orange-500 to-amber-600 text-amber-100";
      default:
        return "from-emerald-400 via-teal-500 to-emerald-600 text-emerald-100";
    }
  };

  const getEmoji = () => {
    const cat = category?.toLowerCase();
    if (cat === "bird") return "🐦";
    if (cat === "cat") return "🐱";
    if (cat === "dog") return "🐶";
    if (cat === "cow") return "🐮";
    return "🐾";
  };

  return (
    <div className={`w-full h-full bg-gradient-to-br ${getGradient()} flex flex-col items-center justify-center p-8 text-center relative overflow-hidden rounded-lg`}>
      <div className="absolute inset-0 bg-white/5 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px] opacity-20" />
      <div className="text-6xl mb-3 animate-bounce">{getEmoji()}</div>
      <div className="font-bold text-lg uppercase tracking-wider opacity-90">{category || "Animal"}</div>
      <div className="text-xs font-semibold tracking-wide bg-black/20 px-3 py-1 rounded-full mt-2 border border-white/10 uppercase">
        {severity || "reported"}
      </div>
    </div>
  );
};

// Leaflet map size invalidator & auto-centering helper
const RecenterMap = ({ lat, lng }) => {
  const map = useMap();
  useEffect(() => {
    if (map && lat && lng) {
      const timer = setTimeout(() => {
        map.invalidateSize();
        map.setView([lat, lng], 17); // street-level zoom
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [map, lat, lng]);
  return null;
};

// Pulsing User Dot marker on Leaflet map
const UserMarker = ({ userLocation }) => {
  const map = useMap();
  const markerRef = useRef(null);

  useEffect(() => {
    if (!map || !userLocation) return;
    const lat = userLocation.lat;
    const lng = userLocation.lng;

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
        const url = `https://router.project-osrm.org/route/v1/driving/${userLocation.lng},${userLocation.lat};${routeDestination.coordinates[0]},${routeDestination.coordinates[1]}?overview=full&geometries=geojson`;
        const res = await fetch(url);
        const data = await res.json();
        
        if (data && data.routes && data.routes[0]) {
          const geojsonCoords = data.routes[0].geometry.coordinates;
          const latLngs = geojsonCoords.map((coord) => [coord[1], coord[0]]);
          setRouteCoords(latLngs);
          
          // Fit bounds to show user, rescue, and route path perfectly centered
          const bounds = L.latLngBounds([
            [userLocation.lat, userLocation.lng],
            [routeDestination.coordinates[1], routeDestination.coordinates[0]]
          ]);
          map.fitBounds(bounds, { padding: [50, 50] });
        }
      } catch (error) {
        console.error("Error fetching OSRM routing details in detail page:", error);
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

const RescueDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [rescue, setRescue] = useState(null);
  const [user, setUser] = useState(null);
  const [newStatus, setNewStatus] = useState("");
  const [imgFailed, setImgFailed] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [showRoute, setShowRoute] = useState(false);
  // Live tracking: position of the volunteer as seen by the citizen
  const [volunteerLiveLocation, setVolunteerLiveLocation] = useState(null);
  const [isVolunteerTracking, setIsVolunteerTracking] = useState(false);
  const locationBroadcastRef = useRef(null); // interval ref for cleanup

  useEffect(() => {
    // Fetch logged-in user from localStorage
    const userData = localStorage.getItem("resq_user");
    if (userData) {
      try {
        setUser(JSON.parse(userData));
      } catch (e) {
        console.error("Failed to parse user data:", e);
      }
    }

    // Retrieve Browser Geolocation for routing
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.warn("Geolocation blocked/failed in RescueDetail.", error);
        }
      );
    }

    // ── Join rescue socket room for live tracking ──
    const token = localStorage.getItem('resq_token');
    if (token && id) {
      socketService.connect(token).then(() => {
        socketService.joinRescueRoom(id);

        // Citizen listens for volunteer's live position
        const unsubLoc = socketService.on('volunteer_location', ({ lat, lng }) => {
          setVolunteerLiveLocation({ lat, lng });
          setIsVolunteerTracking(true);
        });

        // Volunteer went offline
        const unsubOff = socketService.on('volunteer_offline', () => {
          setIsVolunteerTracking(false);
          toast.info('Volunteer went offline. Last known location shown.');
        });

        // Cleanup
        return () => {
          unsubLoc();
          unsubOff();
        };
      }).catch(() => { /* socket optional */ });
    }

    return () => {
      if (id) socketService.leaveRescueRoom(id);
      if (locationBroadcastRef.current) clearInterval(locationBroadcastRef.current);
    };
  }, [id]);

  // ── Volunteer live GPS broadcasting ──
  useEffect(() => {
    const isAssignedVolunteer = user && 
                               user.role === 'volunteer' && 
                               rescue && 
                               (String(rescue.assignedTo) === String(user.id)) &&
                               ['accepted', 'assigned', 'in_transit', 'in progress'].includes((rescue.status || '').toLowerCase());

    if (isAssignedVolunteer && navigator.geolocation) {
      console.log("Starting live location broadcast for assigned volunteer...");
      
      const sendLocation = () => {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            setUserLocation({ lat: latitude, lng: longitude });
            if (socketService.isConnected()) {
              socketService.broadcastVolunteerLocation(id, latitude, longitude);
            }
          },
          (err) => {
            console.warn("Failed to get volunteer GPS for broadcast:", err);
          },
          { enableHighAccuracy: true }
        );
      };

      // Broadcast immediately
      sendLocation();

      // And set interval every 4 seconds
      locationBroadcastRef.current = setInterval(sendLocation, 4000);
    }

    return () => {
      if (locationBroadcastRef.current) {
        clearInterval(locationBroadcastRef.current);
        locationBroadcastRef.current = null;
      }
    };
  }, [user, rescue, id]);

  useEffect(() => {
    const fetchRescue = async () => {
      try {
        const data = await apiRequest(`/rescues/${id}`, {
          method: "GET",
        });

        // Map API response to component structure
        const baseUrl = API_BASE_URL ? API_BASE_URL.replace('/api/v1', '') : 'http://localhost:5000';
        
        let imageUrl = "/placeholder.jpg";
        if (data.image_url) {
          if (data.image_url.startsWith('http')) {
            imageUrl = data.image_url;
          } else {
            const encodedPath = data.image_url
              .split('/')
              .map(segment => encodeURIComponent(segment))
              .join('/');
            imageUrl = `${baseUrl}${encodedPath}`;
          }
        }

        const mapped = {
          id: data.id,
          reportedBy: data.reported_by,
          reporterName: data.reporter ? data.reporter.full_name : "Unknown Reporter",
          reporterEmail: data.reporter ? data.reporter.email : "Not available",
          reporterPhone: data.reporter ? data.reporter.phone : "Not available",
          category: data.category,
          species: data.species,
          severity: data.severity,
          description: data.description,
          imageUrl: imageUrl,
          location: {
            type: "Point",
            coordinates: [
              parseFloat(data.location_lng) || 0, 
              parseFloat(data.location_lat) || 0
            ],
            address: data.location_address || "Unknown location",
          },
          status: data.status,
          tags: data.tags || [],
          createdAt: data.created_at,
          updatedAt: data.updated_at,
          rescuedAt: data.rescued_at,
          assignedTo: data.ngo_id || data.assigned_volunteer_id,
          assignedNgo: data.ngo ? data.ngo.organization_name : null,
        };

        setRescue(mapped);
        setNewStatus(mapped.status);
      } catch (err) {
        console.error("Error loading rescue detail:", err);
      }
    };

    fetchRescue();
  }, [id]);

  const handleStatusUpdate = async () => {
    try {
      if (newStatus !== rescue.status) {
        await apiRequest(`/rescues/${id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: newStatus,
          }),
        });

        setRescue(prev => ({ ...prev, status: newStatus }));
        toast.success("Status updated successfully!");
      }
    } catch (err) {
      console.error("Failed to update status:", err);
      toast.error(`Failed to update status: ${err.message}`);
    }
  };

  const getStatusIcon = (val) => {
    switch ((val || "").toLowerCase()) {
      case "reported":
      case "new":
        return <AlertCircle className="h-4 w-4 mr-2" />;
      case "accepted":
      case "assigned":
        return <CheckCircle className="h-4 w-4 mr-2" />;
      case "in_transit":
      case "in progress":
        return <Clock className="h-4 w-4 mr-2" />;
      case "rescued":
      case "resolved":
        return <Heart className="h-4 w-4 mr-2" />;
      case "rejected":
      case "closed":
        return <XCircle className="h-4 w-4 mr-2" />;
      default:
        return null;
    }
  };

  const handleAcceptRescue = async () => {
    try {
      if (user?.role === "volunteer") {
        await apiRequest(`/volunteer/cases/${id}/accept`, {
          method: "POST",
        });
      } else if (user?.role === "ngo") {
        await apiRequest(`/rescues/${id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ngo_id: user.id,
            status: "accepted",
          }),
        });
      }

      toast.success("Rescue accepted! You have been assigned to this case.");
      setRescue(prev => ({
        ...prev,
        status: "accepted",
        assignedTo: user.id,
        assignedNgo: user.organization_name || user.name || "Me",
      }));
    } catch (err) {
      console.error("Error accepting case:", err);
      toast.error(`Failed to accept rescue: ${err.message}`);
    }
  };

  const handleDeleteRescue = async () => {
    if (window.confirm("Are you sure you want to delete this rescue report? This will permanently remove it from the database.")) {
      try {
        await apiRequest(`/rescues/${id}`, {
          method: "DELETE",
        });
        toast.success("Rescue report successfully deleted.");
        navigate("/rescues");
      } catch (err) {
        console.error("Failed to delete rescue:", err);
        toast.error(`Failed to delete rescue: ${err.message}`);
      }
    }
  };

  const handleContactReporter = () => {
    if (!rescue) return;
    const phone = rescue.reporterPhone;
    if (phone && phone !== "Not available") {
      const cleanPhone = phone.replace(/[^\d]/g, "");
      const formattedPhone = cleanPhone.startsWith("91") ? cleanPhone : `91${cleanPhone}`;
      const url = `https://wa.me/${formattedPhone}?text=Hi%20${encodeURIComponent(rescue.reporterName)},%20I'm%20contacting%20you%20regarding%20the%20${encodeURIComponent(rescue.species || 'rescue')}%20you%20reported%20on%20ResQ%20Connect.`;
      window.open(url, "_blank");
    } else if (rescue.reporterEmail && rescue.reporterEmail !== "Not available") {
      const url = `mailto:${rescue.reporterEmail}?subject=ResQ%20Connect%20-%20Rescue%20Update`;
      window.open(url, "_blank");
    } else {
      toast.error("No contact information available.");
    }
  };

  const isNgoOrAdmin = user && (user.role === 'ngo' || user.role === 'admin');
  const isVolunteer  = user && user.role === 'volunteer';
  const isCitizen    = !user || user.role === 'user';
  const isOwnReport  = user && rescue && String(user.id) === String(rescue.reportedBy);

  const canDelete = isNgoOrAdmin || isOwnReport; // only NGO/admin OR the original reporter

  const getTimelineSteps = () => {
    if (!rescue) return [];
    const statusLower = (rescue.status || "").toLowerCase().trim();
    
    return [
      {
        key: "reported",
        label: "Reported",
        description: "Case reported by citizen",
        completed: true,
        date: rescue.createdAt,
      },
      {
        key: "accepted",
        label: "Accepted",
        description: "Assigned to NGO/Volunteer",
        completed: ["accepted", "assigned", "in_transit", "in progress", "rescued", "resolved"].includes(statusLower),
        date: ["accepted", "assigned", "in_transit", "in progress", "rescued", "resolved"].includes(statusLower) ? rescue.updatedAt : null,
      },
      {
        key: "in_transit",
        label: "En Route / In Progress",
        description: "Rescue team is actively handling",
        completed: ["in_transit", "in progress", "rescued", "resolved"].includes(statusLower),
        date: ["in_transit", "in progress", "rescued", "resolved"].includes(statusLower) ? rescue.updatedAt : null,
      },
      {
        key: "resolved",
        label: "Rescued",
        description: "Animal successfully secured",
        completed: ["rescued", "resolved"].includes(statusLower),
        date: ["rescued", "resolved"].includes(statusLower) ? (rescue.rescuedAt || rescue.updatedAt) : null,
      }
    ];
  };

  if (!rescue) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  const firstAidGuide = rescue ? getVeterinaryFirstAid(rescue.species, rescue.category, rescue.description) : null;
  const severityConfig = severityLevels.find(
    (s) => s.value.toLowerCase() === (rescue.severity || "").toLowerCase()
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => navigate("/rescues")}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Rescues
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Image and Basic Info */}
            <Card>
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h1 className="text-3xl font-bold mb-2">
                      {rescue.species || "Animal Rescue"}
                    </h1>
                    <div className="flex gap-2 items-center flex-wrap">
                      <StatusBadge status={rescue.status} />
                      {severityConfig && (
                        <Badge className={`${severityConfig.color} font-semibold px-3 py-1`}>
                          {severityConfig.label} Severity
                        </Badge>
                      )}
                      <Badge variant="outline" className="capitalize px-3 py-1 font-medium">{rescue.category}</Badge>
                      {/* Role context badge */}
                      {isOwnReport && (
                        <Badge className="bg-blue-100 text-blue-800 border border-blue-200 font-semibold px-3 py-1">
                          📋 Your Report
                        </Badge>
                      )}
                      {(isVolunteer || isNgoOrAdmin) && !isOwnReport && (
                        <Badge className="bg-emerald-100 text-emerald-800 border border-emerald-200 font-semibold px-3 py-1">
                          🚑 Rescue Case
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>

                <div className="w-full h-96 bg-gray-200 rounded-lg overflow-hidden flex items-center justify-center mb-4 border border-gray-100 shadow-inner">
                  {(!rescue.imageUrl || imgFailed) ? (
                    <SeverityFallbackImage
                      category={rescue.category}
                      severity={rescue.severity}
                    />
                  ) : (
                    <img
                      src={rescue.imageUrl}
                      onError={() => setImgFailed(true)}
                      alt={rescue.species}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>

                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-lg mb-2 text-gray-800">Description</h3>
                    <p className="text-gray-700 leading-relaxed">{rescue.description}</p>
                  </div>

                  {rescue.tags && rescue.tags.length > 0 && (
                    <div>
                      <h3 className="font-semibold text-lg mb-2 text-gray-800">Tags</h3>
                      <div className="flex flex-wrap gap-2">
                        {rescue.tags.map((tag, index) => (
                          <Badge key={index} variant="secondary" className="px-2.5 py-1">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Immediate First Aid & Care Guide */}
            {firstAidGuide && (
              <Card className="border-green-200 bg-green-50/10 shadow-sm">
                <CardHeader className="bg-green-50/30 border-b border-green-100 py-4">
                  <CardTitle className="text-lg text-green-900 flex items-center gap-2">
                    <span className="text-xl">🆘</span>
                    Immediate First Aid & Care Guide
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                    <h4 className="font-bold text-base text-gray-800">
                      {firstAidGuide.title}
                    </h4>
                    <Badge className={
                      firstAidGuide.urgency === "CRITICAL"
                        ? "bg-red-100 text-red-800 border-red-200 font-semibold"
                        : firstAidGuide.urgency === "HIGH"
                        ? "bg-orange-100 text-orange-850 border-orange-200 font-semibold"
                        : "bg-yellow-100 text-yellow-850 border-yellow-200 font-semibold"
                    }>
                      {firstAidGuide.urgency} URGENCY
                    </Badge>
                  </div>
                  
                  <ul className="space-y-3.5 mb-5">
                    {firstAidGuide.steps.map((step, idx) => (
                      <li key={idx} className="flex gap-3 text-sm text-gray-700 leading-relaxed font-medium">
                        <span className="flex items-center justify-center w-5.5 h-5.5 rounded-full bg-green-100 text-green-700 text-xs font-bold flex-shrink-0 mt-0.5 border border-green-200 shadow-sm">
                          {idx + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>

                  {firstAidGuide.warning && (
                    <div className="p-3.5 bg-red-50 border border-red-100 text-red-850 rounded-xl text-xs flex gap-2.5 items-start font-semibold leading-relaxed">
                      <AlertCircle className="h-4 w-4 text-red-650 flex-shrink-0 mt-0.5 animate-pulse" />
                      <span><strong>VETERINARY WARNING:</strong> {firstAidGuide.warning}</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Location */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-lg text-gray-800">
                  <MapPin className="h-5 w-5 mr-2 text-green-600" />
                  Location
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 mb-4 font-semibold">{rescue.location.address}</p>
                {rescue.location.coordinates && typeof rescue.location.coordinates[1] === 'number' && typeof rescue.location.coordinates[0] === 'number' ? (
                  <MapContainer 
                    center={[rescue.location.coordinates[1], rescue.location.coordinates[0]]} 
                    zoom={17} 
                    style={{ height: '350px', width: '100%', borderRadius: '12px', marginBottom: '16px', boxShadow: '0 2px 12px rgba(0,0,0,0.12)' }}
                  >
                    <TileLayer
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    />
                    <RecenterMap lat={rescue.location.coordinates[1]} lng={rescue.location.coordinates[0]} />
                    {userLocation && <UserMarker userLocation={userLocation} />}
                    {/* ── Live volunteer tracking pin (visible to citizen) ── */}
                    {volunteerLiveLocation && (
                      <Marker
                        position={[volunteerLiveLocation.lat, volunteerLiveLocation.lng]}
                        icon={L.divIcon({
                          className: '',
                          html: `
                            <div style="
                              display:flex;
                              flex-direction:column;
                              align-items:center;
                            ">
                              <div style="
                                background:#2563eb;
                                color:#fff;
                                font-size:10px;
                                font-weight:700;
                                padding:2px 6px;
                                border-radius:4px;
                                white-space:nowrap;
                                margin-bottom:3px;
                                box-shadow:0 1px 4px rgba(0,0,0,0.3);
                              ">Volunteer 🚑</div>
                              <div style="
                                position:relative;
                                width:28px;
                                height:28px;
                              ">
                                <div style="
                                  position:absolute;
                                  inset:0;
                                  border-radius:50%;
                                  background:#2563eb;
                                  opacity:0.3;
                                  animation:ping 1.2s cubic-bezier(0,0,0.2,1) infinite;
                                "></div>
                                <div style="
                                  position:relative;
                                  width:28px;
                                  height:28px;
                                  border-radius:50%;
                                  background:#2563eb;
                                  border:3px solid #fff;
                                  box-shadow:0 2px 8px rgba(37,99,235,0.5);
                                  display:flex;
                                  align-items:center;
                                  justify-content:center;
                                  font-size:13px;
                                ">🚗</div>
                              </div>
                            </div>
                          `,
                          iconSize: [60, 60],
                          iconAnchor: [30, 60],
                          popupAnchor: [0, -62],
                        })}
                      >
                        <Popup>🚑 Volunteer is on the way!</Popup>
                      </Marker>
                    )}

                    {/* ── Live route: volunteer → rescue (when volunteer tracking active) ── */}
                    {volunteerLiveLocation && (
                      <RoutingLayer
                        userLocation={volunteerLiveLocation}
                        routeDestination={rescue.location}
                      />
                    )}

                    {/* ── Route from current user's location to rescue location ── */}
                    {showRoute && userLocation && (
                      <RoutingLayer
                        userLocation={userLocation}
                        routeDestination={rescue.location}
                      />
                    )}
                    <Marker 
                      position={[rescue.location.coordinates[1], rescue.location.coordinates[0]]}
                      icon={L.divIcon({
                        className: '',
                        html: `
                          <div style="
                            position:relative;
                            width:36px;
                            height:44px;
                          ">
                            <!-- Drop shadow -->
                            <div style="
                              position:absolute;
                              bottom:-4px;
                              left:50%;
                              transform:translateX(-50%);
                              width:16px;
                              height:6px;
                              border-radius:50%;
                              background:rgba(0,0,0,0.25);
                            "></div>
                            <!-- Pin body -->
                            <div style="
                              width:36px;
                              height:36px;
                              border-radius:50% 50% 50% 0;
                              transform:rotate(-45deg);
                              background:#ef4444;
                              border:3px solid #fff;
                              box-shadow:0 3px 12px rgba(0,0,0,0.35);
                            "></div>
                            <!-- Inner dot -->
                            <div style="
                              position:absolute;
                              top:9px;
                              left:9px;
                              width:14px;
                              height:14px;
                              border-radius:50%;
                              background:#fff;
                              opacity:0.85;
                            "></div>
                          </div>
                        `,
                        iconSize: [36, 44],
                        iconAnchor: [18, 44],
                        popupAnchor: [0, -46],
                      })}
                    >
                      <Popup>
                        <div style={{fontWeight:'600',marginBottom:'2px'}}>
                          📍 Rescue Location
                        </div>
                        <div style={{fontSize:'12px',color:'#555'}}>
                          {rescue.location.address}
                        </div>
                      </Popup>
                    </Marker>
                  </MapContainer>
                ) : (
                  <div className="h-64 bg-gray-200 rounded-lg flex items-center justify-center mb-4">
                    <div className="text-center text-gray-500">
                      <MapPin className="h-12 w-12 mx-auto mb-2" />
                      <p>Location coordinates not available</p>
                    </div>
                  </div>
                )}
                {/* ── Live tracking status banner ── */}
                {isVolunteerTracking && volunteerLiveLocation && (
                  <div className="mb-4 flex items-center gap-2 px-3 py-2 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800 font-medium">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-blue-500"></span>
                    </span>
                    Volunteer is on the way — live location active
                  </div>
                )}

                <div className="mb-4 p-3 bg-gray-50 rounded border border-gray-100">
                  <p className="text-xs text-gray-600 font-mono">
                    Latitude: {rescue.location.coordinates[1]?.toFixed(6)}<br />
                    Longitude: {rescue.location.coordinates[0]?.toFixed(6)}
                  </p>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-2">
                  <Button 
                    className={`flex-1 text-white font-semibold flex items-center justify-center gap-2 ${
                      showRoute ? "bg-amber-600 hover:bg-amber-700" : "bg-emerald-600 hover:bg-emerald-700"
                    }`} 
                    onClick={() => {
                      if (showRoute) {
                        setShowRoute(false);
                        toast.success("Route hidden.");
                      } else if (userLocation) {
                        setShowRoute(true);
                        toast.success("Drawing route from your location...");
                      } else {
                        toast.error("Enable browser location to see driving route on the map.");
                      }
                    }}
                  >
                    <Navigation className="h-4 w-4" />
                    {showRoute ? "Hide Route" : userLocation ? "Show Route on Map" : "Enable Location for Route"}
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1 border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold flex items-center justify-center gap-2"
                    onClick={() => {
                      const dest = `${rescue.location.coordinates[1]},${rescue.location.coordinates[0]}`;
                      let url;
                      if (userLocation) {
                        // Source → Destination with driving mode
                        const origin = `${userLocation.lat},${userLocation.lng}`;
                        url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${dest}&travelmode=driving`;
                      } else {
                        // Fallback: just open destination
                        url = `https://www.google.com/maps/search/?api=1&query=${dest}`;
                      }
                      window.open(url, '_blank');
                    }}
                  >
                    <MapPin className="h-4 w-4 text-red-500" />
                    {userLocation ? 'Directions in Google Maps' : 'Open in Google Maps'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Reporter Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg text-gray-800">Reported By</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3 mb-4">
                  <Avatar>
                    <AvatarFallback className="bg-green-100 text-green-700 font-bold">
                      {(rescue.reporterName || 'U')
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold text-gray-900">{rescue.reporterName}</p>
                    <p className="text-xs text-gray-500 flex items-center mt-0.5">
                      <Calendar className="h-3 w-3 mr-1" />
                      {new Date(rescue?.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  {rescue.reporterPhone && rescue.reporterPhone !== "Not available" && (
                    <a 
                      href={`tel:${rescue.reporterPhone}`} 
                      className="block p-3 bg-gray-50 rounded hover:bg-gray-100 border border-gray-100 transition-colors"
                    >
                      <span className="text-xs text-gray-400 block font-semibold uppercase tracking-wider mb-0.5">Phone Contact</span>
                      <span className="text-sm font-semibold text-blue-600 hover:underline flex items-center gap-2">
                        <Phone className="h-3.5 w-3.5 text-gray-400" />
                        {rescue.reporterPhone}
                      </span>
                    </a>
                  )}
                  {rescue.reporterEmail && rescue.reporterEmail !== "Not available" && (
                    <a 
                      href={`mailto:${rescue.reporterEmail}`} 
                      className="block p-3 bg-gray-50 rounded hover:bg-gray-100 border border-gray-100 transition-colors"
                    >
                      <span className="text-xs text-gray-400 block font-semibold uppercase tracking-wider mb-0.5">Email Address</span>
                      <span className="text-sm font-semibold text-blue-600 hover:underline flex items-center gap-2">
                        <MessageCircle className="h-3.5 w-3.5 text-gray-400" />
                        {rescue.reporterEmail}
                      </span>
                    </a>
                  )}
                </div>

                {/* Contact Reporter — only for volunteer/NGO/admin */}
                {(isVolunteer || isNgoOrAdmin) && (
                  <Button 
                    className="w-full mt-4 bg-gray-900 hover:bg-gray-800 text-white font-medium" 
                    onClick={handleContactReporter}
                  >
                    <MessageCircle className="h-4 w-4 mr-2" />
                    Contact Reporter via WhatsApp
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Assigned NGO/Volunteer */}
            {rescue.assignedNgo && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg text-gray-800">Assigned To</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-3 mb-4">
                    <Avatar>
                      <AvatarFallback className="bg-orange-100 text-orange-700 font-bold">
                        {rescue.assignedNgo
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold text-gray-900">{rescue.assignedNgo}</p>
                      <p className="text-xs text-gray-500 mt-0.5">NGO / Volunteer Partner</p>
                    </div>
                  </div>
                  {user && user.role === "user" && (
                    <Button className="w-full" variant="outline">
                      <MessageCircle className="h-4 w-4 mr-2" />
                      Chat with Rescuer
                    </Button>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Action Panel — Volunteer / NGO / Admin only */}
            {(isVolunteer || isNgoOrAdmin) && (
              <Card className="border-emerald-200 bg-emerald-50/30">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg text-emerald-900 flex items-center gap-2">
                    <Truck className="h-5 w-5 text-emerald-600" />
                    {isVolunteer ? 'Volunteer Actions' : 'NGO Actions'}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {/* Accept button — only if unassigned & reported */}
                  {!rescue.assignedTo && (rescue.status || '').toLowerCase() === 'reported' && (
                    <Button
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                      onClick={handleAcceptRescue}
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Accept & Take This Case
                    </Button>
                  )}

                  {/* Already assigned — show status updater */}
                  {rescue.assignedTo && (
                    <>
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700">Update Status</label>
                        <Select value={newStatus} onValueChange={setNewStatus}>
                          <SelectTrigger className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {rescueStatuses.map((status) => (
                              <SelectItem key={status.value} value={status.value}>
                                {status.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <Button
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold"
                        onClick={handleStatusUpdate}
                        disabled={newStatus === rescue.status}
                      >
                        Save Status Update
                      </Button>
                    </>
                  )}

                  {/* Prompt if not yet assigned */}
                  {!rescue.assignedTo && (rescue.status || '').toLowerCase() !== 'reported' && (
                    <p className="text-sm text-gray-500 text-center py-2">No actions available for this status.</p>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Citizen info panel — shown only to logged-in citizens */}
            {isCitizen && user && (
              <Card className="border-blue-200 bg-blue-50/30">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-blue-900 text-sm mb-1">Rescue in Progress</p>
                      <p className="text-xs text-blue-700 leading-relaxed">
                        Our volunteer network has been notified. You will be contacted if we need more details. You can also <a href="/donate" className="underline font-semibold">donate</a> to support this rescue.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Donate */}
            <Card className="border-orange-200 bg-orange-50/50">
              <CardHeader>
                <CardTitle className="text-lg flex items-center text-orange-900">
                  <Heart className="h-5 w-5 mr-2 text-orange-600 fill-orange-600/10" />
                  Support This Rescue
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-orange-850 mb-4 leading-relaxed">
                  Your donation helps provide medical care and rehabilitation
                  for this animal.
                </p>
                <Button
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold"
                  onClick={() => navigate(`/donate?rescueId=${rescue.id}`)}
                >
                  <Heart className="h-4 w-4 mr-2" />
                  Donate Now
                </Button>
              </CardContent>
            </Card>

            {/* Timeline */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg text-gray-800">Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-5">
                  {getTimelineSteps().map((step, idx, arr) => {
                    const isLast = idx === arr.length - 1;
                    return (
                      <div key={step.key} className="flex gap-4 relative">
                        <div className="flex flex-col items-center flex-shrink-0">
                          <div
                            className={`w-6 h-6 rounded-full flex items-center justify-center z-10 border-2 transition-all duration-300 ${
                              step.completed
                                ? "bg-green-500 border-green-500 text-white shadow-[0_0_0_3px_rgba(34,197,94,0.15)]"
                                : "bg-white border-gray-300 text-gray-400"
                            }`}
                          >
                            {step.completed ? (
                              <CheckCircle className="h-3.5 w-3.5" />
                            ) : (
                              <span className="w-1.5 h-1.5 rounded-full bg-gray-300"></span>
                            )}
                          </div>
                          {!isLast && (
                            <div
                              className={`w-0.5 absolute top-6 bottom-0 left-3 -ml-px ${
                                step.completed ? "bg-green-500" : "bg-gray-200"
                              }`}
                            ></div>
                          )}
                        </div>
                        <div className="pb-2">
                          <p className={`font-semibold text-sm leading-none ${step.completed ? "text-gray-900" : "text-gray-400"}`}>
                            {step.label}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {step.description}
                          </p>
                          {step.date && (
                            <p className="text-[10px] text-gray-400 mt-1 font-medium">
                              {new Date(step.date).toLocaleString()}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Danger Zone — only NGO/admin or own report */}
            {canDelete && (
              <Card className="border-red-200 bg-red-50/50">
                <CardHeader>
                  <CardTitle className="text-lg text-red-900 flex items-center">
                    <AlertCircle className="h-5 w-5 mr-2 text-red-600 animate-pulse" />
                    Danger Zone
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-red-700 mb-4 leading-relaxed">
                    Deleting this rescue report will permanently remove all associated information from the database. This action cannot be undone.
                  </p>
                  <Button
                    className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold flex items-center justify-center gap-2"
                    onClick={handleDeleteRescue}
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete Rescue Case
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RescueDetail;
