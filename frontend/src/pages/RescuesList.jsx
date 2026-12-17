import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  MapPin,
  Filter,
  AlertCircle,
  Heart,
  Clock,
  XCircle,
  CheckCircle,
  Trash2,
  Navigation,
} from "lucide-react";
import MapView from "@/components/ui/MapView";
import { Slider } from "@/components/ui/slider";
import { Card } from "@/components/ui/card";
import StatusBadge from "@/components/ui/status-badge";
import EmptyState from "@/components/ui/empty-state";
import { SkeletonList } from "@/components/ui/skeleton-loaders";
import { apiRequest, API_BASE_URL } from "../lib/api";
import socketService from "../services/socket.service";
import { useToast } from "../hooks/use-toast";

// Client-side Haversine distance formula (km)
const haversineDistance = (lat1, lon1, lat2, lon2) => {
  if (lat1 == null || lon1 == null || lat2 == null || lon2 == null) return 0;
  const R = 6371; // Radius of the Earth in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in km
};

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
    <div className={`w-full h-full bg-gradient-to-br ${getGradient()} flex flex-col items-center justify-center p-4 text-center relative overflow-hidden`}>
      <div className="absolute inset-0 bg-white/5 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px] opacity-20" />
      <div className="text-4xl mb-2 animate-bounce">{getEmoji()}</div>
      <div className="font-bold text-xs uppercase tracking-wider opacity-90">{category || "Animal"}</div>
      <div className="text-[10px] font-semibold tracking-wide bg-black/20 px-2.5 py-0.5 rounded-full mt-1.5 border border-white/10 uppercase">
        {severity || "reported"}
      </div>
    </div>
  );
};

const RescueCard = ({ rescue, onClick, isSelected, isRoutingActive, onViewDetails, onDelete, onGetDirections, canDelete }) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <Card
      onClick={onClick}
      className={`p-5 overflow-hidden transition-all duration-300 hover:shadow-md cursor-pointer border-2 ${
        isSelected ? "border-blue-500 bg-blue-50/20 shadow-sm" : "border-gray-100"
      }`}
    >
      <div className="flex flex-col sm:flex-row gap-5">
        {/* Image */}
        <div className="w-full sm:w-36 h-36 flex-shrink-0 bg-gray-200 rounded-lg overflow-hidden flex items-center justify-center border border-gray-100 shadow-inner">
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
              className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
            />
          )}
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-4 mb-2">
              <div>
                <h3 className="text-lg font-bold text-gray-900 line-clamp-1">
                  {rescue.species || "Unknown Species"}
                </h3>
                <p className="text-xs text-gray-500 mt-1 flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-blue-500 flex-shrink-0" />
                  <span className="line-clamp-2 leading-relaxed text-gray-700">
                    {rescue.location.address}
                  </span>
                </p>
              </div>
              <StatusBadge status={rescue.status} />
            </div>

            <p className="text-sm text-gray-600 line-clamp-2 mb-3">
              {rescue.description}
            </p>

            {/* Meta Info */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-2">
              <div className="bg-gray-50/50 p-2 rounded-lg border border-gray-100">
                <p className="text-[10px] text-gray-500 font-semibold uppercase">
                  Category
                </p>
                <p className="text-xs font-bold text-gray-800 capitalize">
                  {rescue.category}
                </p>
              </div>
              <div className="bg-gray-50/50 p-2 rounded-lg border border-gray-100">
                <p className="text-[10px] text-gray-500 font-semibold uppercase">
                  Severity
                </p>
                <p className="text-xs font-bold">
                  <span
                    className={`inline-flex items-center gap-1.5 ${
                      rescue.severity === "high" ||
                      rescue.severity === "critical"
                        ? "text-red-600"
                        : rescue.severity === "medium"
                        ? "text-orange-600"
                        : "text-green-600"
                    }`}
                  >
                    <span
                      className={`inline-block h-1.5 w-1.5 rounded-full ${
                        rescue.severity === "high" ||
                        rescue.severity === "critical"
                          ? "bg-red-500 animate-pulse"
                          : rescue.severity === "medium"
                          ? "bg-orange-400"
                          : "bg-green-400"
                      }`}
                    />
                    {rescue.severity
                      ? rescue.severity.charAt(0).toUpperCase() +
                        rescue.severity.slice(1)
                      : "Reported"}
                  </span>
                </p>
              </div>
              <div className="bg-gray-50/50 p-2 rounded-lg border border-gray-100">
                <p className="text-[10px] text-gray-500 font-semibold uppercase">
                  Distance
                </p>
                <p className="text-xs font-bold text-gray-800">
                  {rescue.distance > 0
                    ? `${rescue.distance.toFixed(1)} km`
                    : "Calculating..."}
                </p>
              </div>
              <div className="bg-gray-50/50 p-2 rounded-lg border border-gray-100">
                <p className="text-[10px] text-gray-500 font-semibold uppercase">
                  Reported
                </p>
                <p className="text-xs font-bold text-gray-800">
                  {rescue.createdAt ? new Date(rescue.createdAt).toLocaleDateString() : "Just now"}
                </p>
              </div>
            </div>

            {/* Buttons Row */}
            <div className="flex gap-2 mt-4 pt-3 border-t border-gray-100">
              <Button
                onClick={(e) => {
                  e.stopPropagation();
                  onViewDetails(rescue.id);
                }}
                className="flex-1 h-9 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg"
              >
                View Details
              </Button>
              
              <Button
                variant={isRoutingActive ? "default" : "outline"}
                onClick={(e) => {
                  e.stopPropagation();
                  onGetDirections(rescue.location.coordinates[1], rescue.location.coordinates[0]);
                }}
                className={`h-9 px-3 rounded-lg flex items-center gap-1 transition-all duration-200 ${
                  isRoutingActive
                    ? "bg-blue-600 border-blue-600 text-white hover:bg-blue-700"
                    : "border-blue-200 text-blue-600 hover:bg-blue-50 hover:border-blue-300"
                }`}
                title={isRoutingActive ? "Clear Route" : "Show Route on Map"}
              >
                <Navigation className="h-4 w-4" />
                <span className="text-xs font-semibold hidden sm:inline">
                  {isRoutingActive ? "Routing" : "Route"}
                </span>
              </Button>

              {canDelete && (
                <Button
                  variant="outline"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(rescue.id);
                  }}
                  className="h-9 px-3 border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 rounded-lg"
                  title="Delete Report"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>

          </div>
        </div>
      </div>
    </Card>
  );
};

const RescuesList = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  
  const [rescues, setRescues] = useState([]);
  const [filteredRescues, setFilteredRescues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [routeDestination, setRouteDestination] = useState(null);
  
  const [filters, setFilters] = useState({
    status: "all",
    category: "all",
    severity: "all",
    search: "",
    distance: 100, // 100 acts as "All" to prevent filtering outer cities
  });
  
  const [showFilters, setShowFilters] = useState(false);
  const [selectedMarkerId, setSelectedMarkerId] = useState(null);
  const [showMapMobile, setShowMapMobile] = useState(false);

  // Load current user profile details for permission check
  useEffect(() => {
    const userStr = localStorage.getItem("resq_user");
    if (userStr) {
      try {
        setCurrentUser(JSON.parse(userStr));
      } catch (e) {
        console.error("Error parsing user from localStorage:", e);
      }
    }
  }, []);

  // 1. Fetch Browser Geolocation
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const loc = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setUserLocation(loc);
        },
        (error) => {
          console.warn("Geolocation blocked/failed. Defaulting to center.", error);
          setUserLocation({ lat: 12.9716, lng: 77.5946 }); // Bangalore coordinates
        },
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
      );
    } else {
      console.warn("Geolocation unsupported by browser.");
      setUserLocation({ lat: 12.9716, lng: 77.5946 });
    }
  }, []);

  // 2. Fetch Rescues
  useEffect(() => {
    const fetchRescues = async () => {
      setLoading(true);
      try {
        const data = await apiRequest("/rescues", {
          method: "GET",
        });

        const mapped = (data || []).map((r) => {
          let imageUrl = "/placeholder.jpg";
          
          if (r.image_url) {
            if (r.image_url.startsWith('http')) {
              imageUrl = r.image_url;
            } else {
              const baseUrl = API_BASE_URL.replace('/api/v1', '');
              const encodedPath = r.image_url
                .split('/')
                .map(segment => encodeURIComponent(segment))
                .join('/');
              imageUrl = `${baseUrl}${encodedPath}`;
            }
          }

          // Calculate initial distance if location available
          const dist = userLocation
            ? haversineDistance(userLocation.lat, userLocation.lng, r.location_lat, r.location_lng)
            : 0;
          
          return {
            id: r.id,
            category: r.category,
            species: r.species,
            severity: r.severity,
            description: r.description,
            imageUrl: imageUrl,
            location: {
              type: "Point",
              coordinates: [r.location_lng || 0, r.location_lat || 0],
              address: r.location_address || 'Unknown Location',
              area: r.area || 'Unknown',
              city: r.city || 'Unknown',
              state: r.state || 'Unknown',
              pincode: r.pincode || '',
            },
            status: r.status || "reported",
            createdAt: r.created_at,
            distance: dist,
            reportedBy: r.reported_by,
          };
        });

        setRescues(mapped);
        setFilteredRescues(mapped);
      } catch (err) {
        console.error("Error fetching rescues:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchRescues();
  }, [location, userLocation]);

  // Recalculate distance when userLocation changes on mount/permission check
  useEffect(() => {
    if (userLocation && rescues.length) {
      setRescues(prev =>
        prev.map(r => {
          const lat = r.location.coordinates[1];
          const lng = r.location.coordinates[0];
          const dist = haversineDistance(userLocation.lat, userLocation.lng, lat, lng);
          return { ...r, distance: dist };
        })
      );
    }
  }, [userLocation]);

  // 3. Socket.io Subscriptions
  useEffect(() => {
    const token = localStorage.getItem("resq_token");
    if (!token) return;

    socketService.connect(token)
      .catch(error => console.error("Failed to connect socket in RescuesList:", error));

    const unsubscribeNewCase = socketService.on("new_rescue_case", (data) => {
      
      let imageUrl = "/placeholder.jpg";
      if (data.image_url) {
        if (data.image_url.startsWith('http')) {
          imageUrl = data.image_url;
        } else {
          const baseUrl = API_BASE_URL.replace('/api/v1', '');
          const encodedPath = data.image_url
            .split('/')
            .map(segment => encodeURIComponent(segment))
            .join('/');
          imageUrl = `${baseUrl}${encodedPath}`;
        }
      }

      const lat = data.location_lat || 0;
      const lng = data.location_lng || 0;
      const dist = userLocation
        ? haversineDistance(userLocation.lat, userLocation.lng, lat, lng)
        : 0;

      const mapped = {
        id: data.id,
        category: data.category,
        species: data.species,
        severity: data.severity,
        description: data.description,
        imageUrl: imageUrl,
        location: {
          type: "Point",
          coordinates: [lng, lat],
          address: data.location_address || 'Unknown Location',
          area: data.area || 'Unknown',
          city: data.city || 'Unknown',
          state: data.state || 'Unknown',
          pincode: data.pincode || '',
        },
        status: data.status || "reported",
        createdAt: data.created_at,
        distance: dist,
        reportedBy: data.reported_by,
      };

      // Push real-time Toast notification alert to the screen
      toast({
        title: `🚨 New Rescue Alert: ${mapped.species || "Animal"}`,
        description: `${mapped.location.address} (${dist.toFixed(1)} km away)`,
      });

      setRescues(prev => {
        if (prev.some(item => item.id === mapped.id)) return prev;
        return [mapped, ...prev];
      });
    });

    const unsubscribeStatusUpdate = socketService.on("case_status_update", (data) => {
      setRescues(prev =>
        prev.map(c => (c.id === data.rescueId ? { ...c, status: data.status } : c))
      );
    });

    return () => {
      unsubscribeNewCase();
      unsubscribeStatusUpdate();
    };
  }, [userLocation]);

  // 4. Filtering Logic
  useEffect(() => {
    let filtered = [...rescues];

    if (filters.status !== "all") {
      filtered = filtered.filter((r) => r.status === filters.status);
    }
    if (filters.category !== "all") {
      filtered = filtered.filter((r) => r.category === filters.category);
    }
    if (filters.severity !== "all") {
      filtered = filtered.filter((r) => r.severity === filters.severity);
    }
    if (filters.search) {
      filtered = filtered.filter(
        (r) =>
          (r.species || "").toLowerCase().includes(filters.search.toLowerCase()) ||
          r.description.toLowerCase().includes(filters.search.toLowerCase()) ||
          (r.location.address || "").toLowerCase().includes(filters.search.toLowerCase())
      );
    }

    // Default distance filter bypass when set to 100
    if (filters.distance != null && filters.distance < 100 && userLocation) {
      filtered = filtered.filter(
        (r) => typeof r.distance === "number" && r.distance <= filters.distance
      );
    }

    // Sort: newest first
    filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    setFilteredRescues(filtered);
  }, [filters, rescues, userLocation]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const resetFilters = () => {
    setFilters({
      status: "all",
      category: "all",
      severity: "all",
      search: "",
      distance: 100,
    });
  };

  const handleViewDetails = (id) => {
    navigate(`/rescues/${id}`);
  };

  const handleDeleteRescue = async (id) => {
    if (window.confirm("Are you sure you want to delete this rescue report? This will permanently remove it from the database.")) {
      try {
        await apiRequest(`/rescues/${id}`, {
          method: "DELETE",
        });
        
        // Remove from local states
        setRescues(prev => prev.filter(r => r.id !== id));
        setFilteredRescues(prev => prev.filter(r => r.id !== id));
        
        // Deselect if active
        if (selectedMarkerId === id) {
          setSelectedMarkerId(null);
        }
        if (routeDestination && routeDestination.id === id) {
          setRouteDestination(null);
        }

        alert("Rescue report successfully deleted.");
      } catch (err) {
        console.error("Failed to delete rescue:", err);
        alert(`Failed to delete rescue: ${err.message}`);
      }
    }
  };

  const handleGetDirections = (lat, lng) => {
    if (routeDestination && routeDestination.lat === lat && routeDestination.lng === lng) {
      setRouteDestination(null);
      toast({
        title: "Route Cleared",
        description: "The directions overlay has been removed from the map.",
      });
    } else {
      setRouteDestination({ lat, lng });
      setShowMapMobile(true); // Open mobile map automatically on action
      toast({
        title: "Calculating Directions",
        description: "Road routing directions calculated successfully.",
      });
    }
  };

  // Helper check to determine if the logged-in user can delete the specific rescue
  const checkCanDelete = (rescue) => {
    // Show delete button on all cards for any logged-in user
    return !!currentUser;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50/50 to-green-50/50 w-full relative">
      
      {/* Main content grid */}
      <div className="max-w-7xl mx-auto px-4 py-8 flex flex-col md:flex-row gap-8 w-full">
        
        {/* 1. Left Column: Filters and Cards (natural page scroll) */}
        <div className="w-full md:w-1/2 flex flex-col gap-6">
          
          {/* Header Card */}
          <div className="p-6 bg-white rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Active Rescues</h1>
                <p className="text-sm text-gray-500 mt-1">Browse and respond to real-time animal dispatches.</p>
              </div>
              <Button
                onClick={() => navigate("/report")}
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold shadow-sm text-xs rounded-full px-5 py-2.5"
              >
                + Report Rescue
              </Button>
            </div>

            {/* Route Active Banner */}
            {routeDestination && (
              <div className="mb-4 p-3 bg-blue-50 border border-blue-100 text-blue-800 rounded-xl flex items-center justify-between text-sm animate-pop">
                <div className="flex items-center gap-2">
                  <Navigation className="h-4 w-4 text-blue-600 animate-pulse" />
                  <span>Showing driving route overlay to rescue coordinates.</span>
                </div>
                <Button
                  variant="ghost"
                  onClick={() => setRouteDestination(null)}
                  className="h-7 px-2.5 text-xs text-blue-600 hover:bg-blue-100 rounded-lg font-semibold"
                >
                  Clear Route
                </Button>
              </div>
            )}

            {/* Quick Search & Filters Toggle */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Input
                  placeholder="Search species or area..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange("search", e.target.value)}
                  className="w-full h-10 pl-4 pr-10 text-sm border-gray-200 focus:border-blue-500 rounded-full"
                />
              </div>
              <Button
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
                className="h-10 border-gray-200 text-gray-700 px-4 flex items-center gap-2 rounded-full"
              >
                <Filter className="h-4 w-4" />
                <span>Filters</span>
              </Button>
            </div>

            {/* Advanced Filters */}
            {showFilters && (
              <div className="mt-4 pt-4 border-t border-gray-100 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">
                      Status
                    </label>
                    <Select
                      value={filters.status}
                      onValueChange={(val) => handleFilterChange("status", val)}
                    >
                      <SelectTrigger className="h-10 text-xs border-gray-200 bg-white">
                        <SelectValue placeholder="All Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="reported">Reported</SelectItem>
                        <SelectItem value="accepted">Accepted</SelectItem>
                        <SelectItem value="in_transit">En Route</SelectItem>
                        <SelectItem value="rescued">Rescued</SelectItem>
                        <SelectItem value="rejected">Rejected</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">
                      Category
                    </label>
                    <Select
                      value={filters.category}
                      onValueChange={(val) => handleFilterChange("category", val)}
                    >
                      <SelectTrigger className="h-10 text-xs border-gray-200 bg-white">
                        <SelectValue placeholder="All Categories" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        <SelectItem value="bird">Bird</SelectItem>
                        <SelectItem value="animal">Animal</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">
                      Severity
                    </label>
                    <Select
                      value={filters.severity}
                      onValueChange={(val) => handleFilterChange("severity", val)}
                    >
                      <SelectTrigger className="h-10 text-xs border-gray-200 bg-white">
                        <SelectValue placeholder="All Severities" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Severities</SelectItem>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="critical">Critical</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">
                      Radius: {filters.distance === 100 ? "All" : `${filters.distance} km`}
                    </label>
                    <div className="pt-3 px-1">
                      <Slider
                        value={[filters.distance]}
                        max={100}
                        min={1}
                        onValueChange={(val) => handleFilterChange("distance", val[0])}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <Button
                    variant="ghost"
                    onClick={resetFilters}
                    className="flex-1 text-xs border border-gray-200 h-9"
                  >
                    Reset
                  </Button>
                  <Button
                    onClick={() => setShowFilters(false)}
                    className="flex-1 text-xs bg-blue-600 hover:bg-blue-700 text-white h-9"
                  >
                    Apply
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Cards List Section */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider">
                Showing <span className="text-blue-600 font-bold">{filteredRescues.length}</span> active rescue{filteredRescues.length !== 1 ? "s" : ""}
              </p>
            </div>

            {loading ? (
              <SkeletonList count={3} />
            ) : filteredRescues.length === 0 ? (
              <EmptyState
                type="no-rescues"
                onAction={() => navigate("/report")}
              />
            ) : (
              <div className="space-y-4">
                {filteredRescues.map((rescue) => {
                  const isRoutingActive = routeDestination &&
                    routeDestination.lat === rescue.location.coordinates[1] &&
                    routeDestination.lng === rescue.location.coordinates[0];
                  return (
                    <RescueCard
                      key={rescue.id}
                      rescue={rescue}
                      isSelected={selectedMarkerId === rescue.id}
                      isRoutingActive={isRoutingActive}
                      onClick={() => setSelectedMarkerId(rescue.id)}
                      onViewDetails={handleViewDetails}
                      onDelete={handleDeleteRescue}
                      onGetDirections={handleGetDirections}
                      canDelete={checkCanDelete(rescue)}
                    />
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* 2. Desktop Map View: Sticky 50% width container */}
        <div className="hidden md:block md:w-1/2 relative">
          <div className="sticky top-24 h-[calc(100vh-140px)] w-full rounded-2xl overflow-hidden shadow-md border border-gray-100 bg-white">
            <MapView
              className="w-full h-full"
              markers={filteredRescues}
              userLocation={userLocation}
              routeDestination={routeDestination}
              onMarkerClick={(id) => setSelectedMarkerId(id)}
              selectedMarkerId={selectedMarkerId}
            />
          </div>
        </div>

      </div>

      {/* 3. Mobile View Map Overlay */}
      {showMapMobile && (
        <div className="md:hidden fixed inset-0 top-[64px] z-40 bg-white">
          <MapView
            className="w-full h-full"
            markers={filteredRescues}
            userLocation={userLocation}
            routeDestination={routeDestination}
            onMarkerClick={(id) => setSelectedMarkerId(id)}
            selectedMarkerId={selectedMarkerId}
          />
        </div>
      )}

      {/* 4. Mobile view floating toggle button */}
      <div className="md:hidden fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50">
        <Button
          onClick={() => setShowMapMobile(!showMapMobile)}
          className="bg-slate-900 text-white hover:bg-slate-800 shadow-xl rounded-full px-5 py-2.5 flex items-center gap-2 border border-slate-700 text-sm font-semibold tracking-wide"
        >
          {showMapMobile ? (
            <>
              <CheckCircle className="h-4 w-4 text-emerald-400" />
              <span>Show List</span>
            </>
          ) : (
            <>
              <MapPin className="h-4 w-4 text-blue-400" />
              <span>Show Map</span>
            </>
          )}
        </Button>
      </div>

    </div>
  );
};

export default RescuesList;
