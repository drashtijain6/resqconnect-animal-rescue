import React, { useState, useEffect, useRef } from "react";
import { 
  User, Mail, Phone, ShieldAlert, PawPrint, LogOut, Calendar, 
  Edit3, Save, X, Award, CheckCircle2, Clock, Activity, FileText, 
  MapPin, Heart, ChevronRight, Check, ShieldCheck, Star, Sparkles,
  Map, Settings, CheckSquare, Square, Locate
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../lib/api";
import { toast } from "sonner";
import { validateEmail, validateName, validatePhone } from "../utils/validation";

// Leaflet imports for NGO base coordinates configuration
import { MapContainer, TileLayer, Marker, Circle, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix Leaflet marker icons issue in React builds
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

// Animal avatar preset list
const AVATAR_PRESETS = [
  { emoji: "🐶", label: "Dog", color: "bg-amber-100 text-amber-700 border-amber-200" },
  { emoji: "🐱", label: "Cat", color: "bg-orange-100 text-orange-700 border-orange-200" },
  { emoji: "🐦", label: "Bird", color: "bg-blue-100 text-blue-700 border-blue-200" },
  { emoji: "🐰", label: "Rabbit", color: "bg-pink-100 text-pink-700 border-pink-200" },
  { emoji: "🦊", label: "Fox", color: "bg-red-100 text-red-700 border-red-200" },
  { emoji: "🐼", label: "Panda", color: "bg-slate-100 text-slate-700 border-slate-200" },
  { emoji: "🦁", label: "Lion", color: "bg-yellow-100 text-yellow-700 border-yellow-200" },
  { emoji: "🐨", label: "Koala", color: "bg-zinc-100 text-zinc-700 border-zinc-200" },
];

const Profile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [allRescues, setAllRescues] = useState([]);
  const [myRescues, setMyRescues] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Dynamic active tab based on user role
  const [activeTab, setActiveTab] = useState("details");
  
  // Animal avatar settings
  const [selectedAvatar, setSelectedAvatar] = useState("🐶");
  const [showAvatarSelector, setShowAvatarSelector] = useState(false);

  // Edit profile states
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    organizationName: "",
    address: ""
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Volunteer specific edit inputs
  const [volAvailability, setVolAvailability] = useState(true);
  const [volServiceRadius, setVolServiceRadius] = useState(10);
  const [volSkills, setVolSkills] = useState([]);

  // NGO specific edit inputs
  const [ngoLatitude, setNgoLatitude] = useState(12.9716);
  const [ngoLongitude, setNgoLongitude] = useState(77.5946);
  const [ngoServiceRadius, setNgoServiceRadius] = useState(10);

  // Draggable marker reference for NGO map coordinate selector
  const markerRef = useRef(null);

  useEffect(() => {
    const userStr = localStorage.getItem("resq_user");
    if (!userStr) {
      toast.error("Please login to view profile");
      navigate("/login");
      return;
    }
    
    const currentUser = JSON.parse(userStr);
    setUser(currentUser);

    // Load saved avatar from localStorage
    const savedAvatar = localStorage.getItem(`resq_avatar_${currentUser.id || currentUser.email}`);
    if (savedAvatar) {
      setSelectedAvatar(savedAvatar);
    }

    setFormData({
      name: currentUser.name || "",
      email: currentUser.email || "",
      phone: currentUser.phone || "",
      organizationName: currentUser.ngoName || "",
      address: currentUser.address || ""
    });

    // Default tab based on role
    if (currentUser.role === "ngo") {
      setActiveTab("ngo-map");
    } else if (currentUser.role === "volunteer") {
      setActiveTab("vol-settings");
    } else {
      setActiveTab("details");
    }

    // Fetch fresh user data from backend to ensure we have phone/address
    const fetchFreshUser = async () => {
      try {
        const response = await apiRequest("/auth/me", { method: "GET" });
        if (response && response.user) {
          const freshUser = response.user;
          setUser(freshUser);
          localStorage.setItem("resq_user", JSON.stringify(freshUser));
          
          setFormData({
            name: freshUser.name || "",
            email: freshUser.email || "",
            phone: freshUser.phone || "",
            organizationName: freshUser.ngoName || "",
            address: freshUser.address || ""
          });

          if (freshUser.role === "volunteer") {
            setVolAvailability(freshUser.availability !== undefined ? freshUser.availability : true);
            setVolServiceRadius(freshUser.serviceRadiusKm || 10);
            try {
              // Parse skills JSON if string, otherwise set array
              const parsedSkills = typeof freshUser.skills === 'string' 
                ? JSON.parse(freshUser.skills) 
                : (freshUser.skills || []);
              setVolSkills(parsedSkills);
            } catch (e) {
              setVolSkills([]);
            }
          }

          if (freshUser.role === "ngo") {
            setNgoLatitude(parseFloat(freshUser.latitude) || 12.9716);
            setNgoLongitude(parseFloat(freshUser.longitude) || 77.5946);
            setNgoServiceRadius(parseInt(freshUser.serviceRadius) || 10);
          }
        }
      } catch (err) {
        console.error("Error fetching fresh user profile:", err);
      }
    };

    // Fetch all rescues to compile statistics
    const fetchRescues = async () => {
      try {
        setLoading(true);
        const response = await apiRequest("/rescues", { method: "GET" });
        if (response) {
          setAllRescues(response);
          // Filter based on role
          if (currentUser.role === "citizen") {
            setMyRescues(response.filter(r => r.reported_by === currentUser.id));
          } else if (currentUser.role === "volunteer") {
            setMyRescues(response.filter(r => r.assigned_volunteer_id === currentUser.id));
          } else if (currentUser.role === "ngo") {
            setMyRescues(response.filter(r => r.ngo_id === currentUser.id));
          }
        }
      } catch (err) {
        console.error("Error fetching user rescues:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchFreshUser();
    fetchRescues();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("resq_user");
    localStorage.removeItem("resq_token");
    toast.success("Logged out successfully");
    navigate("/");
  };

  const selectAvatarPreset = (emoji) => {
    setSelectedAvatar(emoji);
    if (user) {
      localStorage.setItem(`resq_avatar_${user.id || user.email}`, emoji);
      toast.success(`Profile avatar updated to ${emoji}!`);
    }
    setShowAvatarSelector(false);
  };

  const toggleEditMode = () => {
    if (isEditing) {
      // Revert changes on cancel
      setFormData({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        organizationName: user.ngoName || "",
        address: user.address || ""
      });
      if (user.role === "volunteer") {
        setVolAvailability(user.availability !== undefined ? user.availability : true);
        setVolServiceRadius(user.serviceRadiusKm || 10);
        try {
          const parsedSkills = typeof user.skills === 'string' 
            ? JSON.parse(user.skills) 
            : (user.skills || []);
          setVolSkills(parsedSkills);
        } catch (e) {
          setVolSkills([]);
        }
      }
      if (user.role === "ngo") {
        setNgoLatitude(parseFloat(user.latitude) || 12.9716);
        setNgoLongitude(parseFloat(user.longitude) || 77.5946);
        setNgoServiceRadius(parseInt(user.serviceRadius) || 10);
      }
    }
    setIsEditing(!isEditing);
    setErrors({});
  };

  const validateForm = () => {
    const tempErrors = {};
    if (!formData.name.trim()) {
      tempErrors.name = "Name is required";
    } else if (!validateName(formData.name)) {
      tempErrors.name = "Name should contain only letters and spaces (2-100 characters)";
    }

    if (!formData.email.trim()) {
      tempErrors.email = "Email is required";
    } else if (!validateEmail(formData.email)) {
      tempErrors.email = "Please enter a valid email address";
    }

    if (formData.phone && !validatePhone(formData.phone)) {
      tempErrors.phone = "Please enter a valid phone number (e.g. +91XXXXXXXXXX)";
    }

    if (user.role === "ngo" && !formData.organizationName.trim()) {
      tempErrors.organizationName = "NGO name is required";
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      toast.error("Please fix the validation errors");
      return;
    }

    try {
      setSubmitting(true);
      
      // Compile payload including role-specific settings
      const payload = {
        ...formData,
        ...(user.role === "volunteer" ? {
          availability: volAvailability,
          serviceRadiusKm: parseInt(volServiceRadius),
          skills: volSkills
        } : {}),
        ...(user.role === "ngo" ? {
          latitude: parseFloat(ngoLatitude),
          longitude: parseFloat(ngoLongitude),
          serviceRadius: parseInt(ngoServiceRadius)
        } : {})
      };

      const response = await apiRequest("/auth/profile", {
        method: "PUT",
        body: JSON.stringify(payload)
      });

      if (response && response.status === "success") {
        toast.success("Profile updated successfully!");
        
        // Form response contains updated user
        const updatedUser = response.user;
        setUser(updatedUser);
        localStorage.setItem("resq_user", JSON.stringify(updatedUser));
        setIsEditing(false);
      } else {
        toast.error(response?.message || "Failed to update profile");
      }
    } catch (err) {
      console.error("Profile update error:", err);
      toast.error(err.message || "An error occurred while updating profile");
    } finally {
      setSubmitting(false);
    }
  };

  // Toggle skill check for volunteers
  const handleSkillToggle = (skill) => {
    if (volSkills.includes(skill)) {
      setVolSkills(volSkills.filter(s => s !== skill));
    } else {
      setVolSkills([...volSkills, skill]);
    }
  };

  // NGO marker drag helper to update coordinates
  const updateNgoCoords = () => {
    const marker = markerRef.current;
    if (marker != null) {
      const newPos = marker.getLatLng();
      setNgoLatitude(parseFloat(newPos.lat.toFixed(6)));
      setNgoLongitude(parseFloat(newPos.lng.toFixed(6)));
    }
  };

  // Helper to re-center the map automatically
  const RecenterMap = ({ lat, lng }) => {
    const map = useMap();
    useEffect(() => {
      map.setView([lat, lng], 13);
    }, [lat, lng, map]);
    return null;
  };

  if (!user) return null;

  // ----------------------------------------------------
  // Statistics Computations
  // ----------------------------------------------------
  const totalReports = myRescues.length;
  const resolvedReports = myRescues.filter(r => r.status === "Resolved" || r.status === "Closed").length;
  const activeReports = myRescues.filter(r => r.status === "In Progress" || r.status === "Assigned" || r.status === "Under Review").length;
  const pendingReports = myRescues.filter(r => r.status === "New").length;

  // Citizen XP and level computation (dynamically generated)
  const experiencePoints = (totalReports * 100) + (resolvedReports * 500);
  const getLevelInfo = (xp) => {
    if (xp >= 1500) return { level: 4, title: "Sovereign Protector", nextBoundary: 3000, color: "from-purple-500 to-indigo-600" };
    if (xp >= 7000) return { level: 3, title: "Guardian Angel", nextBoundary: 1500, color: "from-amber-500 to-orange-500" };
    if (xp >= 200) return { level: 2, title: "Active Rescuer", nextBoundary: 700, color: "from-blue-500 to-cyan-500" };
    return { level: 1, title: "First Responder", nextBoundary: 200, color: "from-emerald-500 to-teal-500" };
  };
  const levelInfo = getLevelInfo(experiencePoints);
  const progressPercent = Math.min(100, Math.floor((experiencePoints / levelInfo.nextBoundary) * 100));

  // Badge configurations
  const badges = [
    {
      id: "first_rescue",
      title: "First Responder",
      description: "Reported your first distress case. Thank you for taking action!",
      requirement: "Report at least 1 case",
      unlocked: totalReports >= 1,
      color: "from-blue-400 to-indigo-500",
      icon: PawPrint
    },
    {
      id: "life_saver",
      title: "Life Saver",
      description: "A case you reported was resolved. You helped save an animal's life!",
      requirement: "Have at least 1 resolved case",
      unlocked: resolvedReports >= 1,
      color: "from-green-400 to-emerald-500",
      icon: Heart
    },
    {
      id: "guardian_angel",
      title: "Guardian Angel",
      description: "Reported 3 or more animal rescue cases. A true champion of wildlife!",
      requirement: "Report 3 or more cases",
      unlocked: totalReports >= 3,
      color: "from-amber-400 to-orange-500",
      icon: Award
    },
    {
      id: "veteran_savior",
      title: "Champion Protector",
      description: "Reported 5 or more cases. Animal welfare is your second nature!",
      requirement: "Report 5 or more cases",
      unlocked: totalReports >= 5,
      color: "from-purple-400 to-pink-500",
      icon: Star
    }
  ];

  // Dynamic status text for header level
  const getHeroLevel = () => {
    if (user.role === "admin") return { name: "Platform Admin", class: "text-red-600 bg-red-50 border border-red-100" };
    if (user.role === "ngo") return { name: "NGO Coordinator", class: "text-green-600 bg-green-50 border border-green-100" };
    if (user.role === "volunteer") return { name: "Field Volunteer", class: "text-indigo-600 bg-indigo-50 border border-indigo-100" };
    
    if (totalReports >= 5) return { name: "Veteran Savior", class: "text-purple-600 bg-purple-50 border border-purple-100" };
    if (totalReports >= 3) return { name: "Guardian Angel", class: "text-amber-600 bg-amber-50 border border-amber-100" };
    if (totalReports >= 1) return { name: "First Responder", class: "text-blue-600 bg-blue-50 border border-blue-100" };
    return { name: "Novice Rescuer", class: "text-gray-500 bg-gray-50 border border-gray-100" };
  };

  const heroLevel = getHeroLevel();

  // Preset skills for volunteer options
  const SKILL_OPTIONS = [
    { id: "first_aid", label: "First Aid Certified", desc: "Trained to bandage and sanitize wounds" },
    { id: "large_animal", label: "Large Animal Handling", desc: "Experience handling cows, bulls, horses" },
    { id: "venomous_rescue", label: "Reptile/Venomous Handling", desc: "Special training for snakes and lizards" },
    { id: "vehicle_equipped", label: "Equipped with Transport", desc: "Has an active vehicle for field pick-ups" },
    { id: "aviary_rescue", label: "Avian Rescue", desc: "Special rescue experience for birds/eagles" },
  ];

  return (
    <div className="min-h-screen bg-slate-50/50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Profile Card Header */}
        <Card className="shadow-sm border-0 overflow-hidden bg-white rounded-2xl">
          <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-green-600 h-36 relative">
            <div className="absolute right-4 top-4 bg-white/20 backdrop-blur-md rounded-full px-3 py-1 text-xs text-white font-bold tracking-wider uppercase">
              {user.role} Account
            </div>
          </div>
          <CardContent className="relative pt-16 pb-6 px-6 sm:px-10">
            {/* Avatar Selector trigger */}
            <div className="absolute -top-16 left-6 sm:left-10 w-28 h-28 bg-white rounded-2xl shadow-md flex items-center justify-center border-4 border-white group relative">
              <div 
                onClick={() => setShowAvatarSelector(!showAvatarSelector)}
                className="bg-gradient-to-br from-slate-50 to-slate-100 hover:from-blue-50 hover:to-indigo-50 text-slate-800 w-full h-full rounded-xl flex items-center justify-center text-5xl font-extrabold cursor-pointer shadow-inner transition-all select-none"
                title="Click to change your animal buddy avatar"
              >
                {selectedAvatar}
              </div>
              
              {/* Floating avatar selector menu */}
              {showAvatarSelector && (
                <div className="absolute top-30 left-0 bg-white border border-slate-200 shadow-xl rounded-2xl p-4 w-64 z-50 animate-fade-slide-up">
                  <p className="text-xs font-bold text-slate-400 mb-3 uppercase tracking-wider">Choose your Animal Buddy</p>
                  <div className="grid grid-cols-4 gap-2">
                    {AVATAR_PRESETS.map(preset => (
                      <button
                        key={preset.emoji}
                        onClick={() => selectAvatarPreset(preset.emoji)}
                        className={`text-2xl p-2 rounded-xl border text-center hover:scale-110 transition-transform ${preset.color}`}
                        title={preset.label}
                      >
                        {preset.emoji}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Info Details */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div>
                <div className="flex items-center gap-3">
                  <h1 className="text-3xl font-black tracking-tight text-gray-900">{user.name}</h1>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${heroLevel.class}`}>
                    {heroLevel.name}
                  </span>
                </div>
                <p className="text-sm font-medium text-gray-500 mt-1 flex items-center gap-1.5">
                  <Mail className="w-4 h-4 text-gray-400" />
                  {user.email}
                </p>
              </div>
              <div className="flex gap-3 w-full md:w-auto">
                <Button 
                  onClick={toggleEditMode}
                  className={`flex-1 md:flex-none flex items-center justify-center gap-2 font-semibold shadow-sm transition-all duration-200 ${
                    isEditing ? "bg-slate-200 hover:bg-slate-300 text-slate-800" : "bg-blue-600 hover:bg-blue-700 text-white"
                  }`}
                >
                  {isEditing ? (
                    <>
                      <X className="w-4 h-4" /> Cancel
                    </>
                  ) : (
                    <>
                      <Edit3 className="w-4 h-4" /> Edit Profile
                    </>
                  )}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={handleLogout}
                  className="flex-1 md:flex-none border-slate-200 text-slate-600 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 flex items-center justify-center gap-2 font-semibold shadow-sm transition-all"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Dynamic Citizen Levels & Progress Bar */}
        {user.role === "citizen" && (
          <Card className="border-0 shadow-sm bg-white rounded-2xl p-6">
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                <div className="flex items-center gap-2.5">
                  <div className={`p-2 rounded-xl text-white bg-gradient-to-br ${levelInfo.color}`}>
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-800 text-base flex items-center gap-1.5">
                      Protect Level {levelInfo.level}: <span className="text-blue-600">{levelInfo.title}</span>
                    </h3>
                    <p className="text-xs text-slate-400 font-medium">Accumulating impact score through community reports.</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-black text-slate-800">{experiencePoints}</span>
                  <span className="text-xs text-slate-400 font-bold ml-1">XP Points</span>
                </div>
              </div>

              {/* Progress bar container */}
              <div className="space-y-1">
                <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                  <div 
                    className={`h-full bg-gradient-to-r ${levelInfo.color} transition-all duration-500 ease-out`}
                    style={{ width: `${progressPercent}%` }}
                  ></div>
                </div>
                <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  <span>Level {levelInfo.level}</span>
                  <span>{progressPercent}% towards Level {levelInfo.level + 1} ({levelInfo.nextBoundary} XP)</span>
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* Dashboard Statistics Overview (Citizen, NGO, and Volunteer configurations) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-0 shadow-sm bg-white rounded-xl hover:-translate-y-0.5 transition-transform duration-200">
            <CardContent className="p-5 flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">
                  {user.role === "ngo" ? "Total Cases" : user.role === "volunteer" ? "Assigned Cases" : "Reports Filed"}
                </p>
                <p className="text-3xl font-extrabold text-slate-900">{totalReports}</p>
              </div>
              <div className="bg-blue-50 text-blue-600 p-3 rounded-2xl">
                <FileText className="w-6 h-6" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-white rounded-xl hover:-translate-y-0.5 transition-transform duration-200">
            <CardContent className="p-5 flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Resolved</p>
                <p className="text-3xl font-extrabold text-emerald-600">{resolvedReports}</p>
              </div>
              <div className="bg-emerald-50 text-emerald-600 p-3 rounded-2xl">
                <CheckCircle2 className="w-6 h-6" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-white rounded-xl hover:-translate-y-0.5 transition-transform duration-200">
            <CardContent className="p-5 flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">In Progress</p>
                <p className="text-3xl font-extrabold text-blue-500">{activeReports}</p>
              </div>
              <div className="bg-blue-50 text-blue-500 p-3 rounded-2xl">
                <Activity className="w-6 h-6" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-white rounded-xl hover:-translate-y-0.5 transition-transform duration-200">
            <CardContent className="p-5 flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Pending</p>
                <p className="text-3xl font-extrabold text-amber-500">{pendingReports}</p>
              </div>
              <div className="bg-amber-50 text-amber-500 p-3 rounded-2xl">
                <Clock className="w-6 h-6" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Profile Tabs Navigation */}
        <div className="flex border-b border-slate-200 space-x-6 pb-px overflow-x-auto">
          {user.role === "ngo" && (
            <button 
              onClick={() => setActiveTab("ngo-map")}
              className={`pb-3 font-bold text-sm tracking-wide border-b-2 px-1 transition-colors flex items-center gap-2 whitespace-nowrap ${
                activeTab === "ngo-map" ? "border-blue-600 text-blue-600" : "border-transparent text-slate-400 hover:text-slate-600"
              }`}
            >
              <Map className="w-4 h-4" />
              Base Location & Coverage
            </button>
          )}

          {user.role === "volunteer" && (
            <button 
              onClick={() => setActiveTab("vol-settings")}
              className={`pb-3 font-bold text-sm tracking-wide border-b-2 px-1 transition-colors flex items-center gap-2 whitespace-nowrap ${
                activeTab === "vol-settings" ? "border-blue-600 text-blue-600" : "border-transparent text-slate-400 hover:text-slate-600"
              }`}
            >
              <Settings className="w-4 h-4" />
              Emergency Settings
            </button>
          )}

          <button 
            onClick={() => setActiveTab("details")}
            className={`pb-3 font-bold text-sm tracking-wide border-b-2 px-1 transition-colors flex items-center gap-2 whitespace-nowrap ${
              activeTab === "details" ? "border-blue-600 text-blue-600" : "border-transparent text-slate-400 hover:text-slate-600"
            }`}
          >
            <User className="w-4 h-4" />
            Personal Details
          </button>
          
          <button 
            onClick={() => setActiveTab("rescues")}
            className={`pb-3 font-bold text-sm tracking-wide border-b-2 px-1 transition-colors flex items-center gap-2 whitespace-nowrap ${
              activeTab === "rescues" ? "border-blue-600 text-blue-600" : "border-transparent text-slate-400 hover:text-slate-600"
            }`}
          >
            <PawPrint className="w-4 h-4" />
            {user.role === "ngo" ? "Coordinated Rescues" : user.role === "volunteer" ? "My Rescue Tasks" : "My Rescue Reports"} ({myRescues.length})
          </button>

          {user.role === "citizen" && (
            <button 
              onClick={() => setActiveTab("badges")}
              className={`pb-3 font-bold text-sm tracking-wide border-b-2 px-1 transition-colors flex items-center gap-2 whitespace-nowrap ${
                activeTab === "badges" ? "border-blue-600 text-blue-600" : "border-transparent text-slate-400 hover:text-slate-600"
              }`}
            >
              <Award className="w-4 h-4" />
              Impact Badges
            </button>
          )}
        </div>

        {/* Tab Content: Volunteer Emergency Settings */}
        {activeTab === "vol-settings" && (
          <Card className="shadow-sm border-0 bg-white rounded-2xl overflow-hidden">
            <CardHeader className="border-b border-slate-50 px-6 sm:px-10 py-5">
              <CardTitle className="text-xl font-bold text-slate-900">Volunteer Operations Center</CardTitle>
              <CardDescription>Configure your emergency response active state, coverage, and skill categories.</CardDescription>
            </CardHeader>
            <CardContent className="p-6 sm:p-10 space-y-8">
              
              {/* Availability Status */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-5 bg-slate-50 rounded-2xl border border-slate-100 gap-4">
                <div className="space-y-1">
                  <h4 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                    Availability Status: 
                    <span className={`px-2 py-0.5 rounded-full text-xs font-black uppercase ${volAvailability ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-600"}`}>
                      {volAvailability ? "Ready for Rescues" : "Duty Inactive"}
                    </span>
                  </h4>
                  <p className="text-xs text-slate-400 font-medium">When active, you will receive real-time SMS/Sockets alerts for stray animals in your service area.</p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setVolAvailability(!volAvailability)}
                    className={`w-16 h-8 rounded-full p-1 transition-all duration-200 focus:outline-none ${
                      volAvailability ? "bg-green-600" : "bg-slate-300"
                    }`}
                  >
                    <div className={`bg-white w-6 h-6 rounded-full shadow-md transform transition-transform duration-200 ${
                      volAvailability ? "translate-x-8" : "translate-x-0"
                    }`}></div>
                  </button>
                </div>
              </div>

              {/* Service Radius Slider */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="font-extrabold text-slate-900 text-base">Service Operations Radius</h4>
                    <p className="text-xs text-slate-400 font-medium">Determine the maximum distance you can travel to respond to rescue alerts.</p>
                  </div>
                  <span className="bg-indigo-50 text-indigo-700 font-black text-sm px-3 py-1 rounded-xl">
                    {volServiceRadius} km
                  </span>
                </div>
                <input 
                  type="range"
                  min="2"
                  max="50"
                  value={volServiceRadius}
                  onChange={(e) => setVolServiceRadius(parseInt(e.target.value))}
                  className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
                <div className="flex justify-between text-[10px] font-bold text-slate-400">
                  <span>2 km</span>
                  <span>25 km</span>
                  <span>50 km</span>
                </div>
              </div>

              <hr className="border-slate-100" />

              {/* Volunteer Skills */}
              <div className="space-y-4">
                <div>
                  <h4 className="font-extrabold text-slate-900 text-base">Rescue Skills & Certifications</h4>
                  <p className="text-xs text-slate-400 font-medium">NGO coordinates use these skills to assign volunteer matches to appropriate rescue categories.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {SKILL_OPTIONS.map(skill => {
                    const hasSkill = volSkills.includes(skill.id);
                    return (
                      <div
                        key={skill.id}
                        onClick={() => handleSkillToggle(skill.id)}
                        className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer select-none transition-all ${
                          hasSkill ? "border-indigo-100 bg-indigo-50/20" : "border-slate-100 bg-white hover:border-slate-200"
                        }`}
                      >
                        {hasSkill ? (
                          <CheckSquare className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                        ) : (
                          <Square className="w-5 h-5 text-slate-300 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <p className="text-sm font-extrabold text-slate-800">{skill.label}</p>
                          <p className="text-xs text-slate-400 font-semibold mt-0.5">{skill.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
                <Button 
                  onClick={handleUpdateProfile}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold flex items-center gap-2 px-6 shadow-sm"
                  disabled={submitting}
                >
                  <Save className="w-4 h-4" />
                  {submitting ? "Saving Configuration..." : "Save Operational Settings"}
                </Button>
              </div>

            </CardContent>
          </Card>
        )}

        {/* Tab Content: NGO Coverage Map & Coordinates */}
        {activeTab === "ngo-map" && (
          <Card className="shadow-sm border-0 bg-white rounded-2xl overflow-hidden">
            <CardHeader className="border-b border-slate-50 px-6 sm:px-10 py-5">
              <CardTitle className="text-xl font-bold text-slate-900">NGO Base & Boundary Configuration</CardTitle>
              <CardDescription>Drag the marker to position your NGO base station and adjust your emergency service coverage radius.</CardDescription>
            </CardHeader>
            <CardContent className="p-6 sm:p-10 space-y-6">
              
              {/* Coordinates details */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Base Latitude</p>
                  <p className="text-sm font-extrabold text-slate-800 mt-0.5">{ngoLatitude}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Base Longitude</p>
                  <p className="text-sm font-extrabold text-slate-800 mt-0.5">{ngoLongitude}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Service Boundary</p>
                  <p className="text-sm font-extrabold text-slate-800 mt-0.5">{ngoServiceRadius} km</p>
                </div>
              </div>

              {/* Leaflet map container */}
              <div className="h-80 w-full rounded-2xl overflow-hidden border border-slate-200 shadow-inner z-10 relative">
                <MapContainer 
                  center={[ngoLatitude, ngoLongitude]} 
                  zoom={13} 
                  style={{ height: "100%", width: "100%" }}
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <Marker 
                    position={[ngoLatitude, ngoLongitude]}
                    draggable={true}
                    eventHandlers={{ dragend: updateNgoCoords }}
                    ref={markerRef}
                  >
                    <Popup>
                      <p className="font-extrabold text-xs text-slate-800">NGO Operations Hub</p>
                    </Popup>
                  </Marker>
                  <Circle 
                    center={[ngoLatitude, ngoLongitude]}
                    radius={ngoServiceRadius * 1000} // Radius in meters
                    pathOptions={{ color: 'blue', fillColor: 'blue', fillOpacity: 0.1 }}
                  />
                  <RecenterMap lat={ngoLatitude} lng={ngoLongitude} />
                </MapContainer>
              </div>

              {/* Boundary radius slider */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="font-extrabold text-slate-900 text-sm">Emergency Coverage Radius</h4>
                    <p className="text-xs text-slate-400 font-medium">Select operational radius. Strays reported within this circle will trigger dispatch actions for your team.</p>
                  </div>
                  <span className="bg-blue-50 text-blue-700 font-black text-sm px-3 py-1 rounded-xl">
                    {ngoServiceRadius} km
                  </span>
                </div>
                <input 
                  type="range"
                  min="2"
                  max="100"
                  value={ngoServiceRadius}
                  onChange={(e) => setNgoServiceRadius(parseInt(e.target.value))}
                  className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <div className="flex justify-between text-[10px] font-bold text-slate-400">
                  <span>2 km</span>
                  <span>50 km</span>
                  <span>100 km</span>
                </div>
              </div>

              {/* Save Operational coordinates */}
              <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
                <Button 
                  onClick={handleUpdateProfile}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold flex items-center gap-2 px-6 shadow-sm"
                  disabled={submitting}
                >
                  <Save className="w-4 h-4" />
                  {submitting ? "Saving Hub Settings..." : "Save Coverage Settings"}
                </Button>
              </div>

            </CardContent>
          </Card>
        )}

        {/* Tab Content: Personal Details Editor */}
        {activeTab === "details" && (
          <Card className="shadow-sm border-0 bg-white rounded-2xl overflow-hidden">
            <CardHeader className="border-b border-slate-50 px-6 sm:px-10 py-5">
              <CardTitle className="text-xl font-bold text-slate-900">Personal Information</CardTitle>
              <CardDescription>View and manage your account details.</CardDescription>
            </CardHeader>
            <CardContent className="p-6 sm:p-10">
              {isEditing ? (
                // Edit Mode Form
                <form onSubmit={handleUpdateProfile} className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label htmlFor="name-input" className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                        Full Name / Contact Person
                      </label>
                      <input 
                        id="name-input"
                        type="text" 
                        value={formData.name}
                        onChange={(e) => {
                          setFormData({ ...formData, name: e.target.value });
                          if (errors.name) setErrors({ ...errors, name: null });
                        }}
                        className={`w-full px-4 py-2.5 rounded-xl border focus:outline-none focus:ring-2 transition-all font-semibold text-slate-800 ${
                          errors.name ? 'border-rose-300 focus:ring-rose-500/20 focus:border-rose-500' : 'border-slate-200 focus:ring-blue-500/20 focus:border-blue-500'
                        }`}
                        placeholder="Full Name"
                        required
                      />
                      {errors.name && (
                        <p className="text-rose-500 text-xs font-semibold mt-1">{errors.name}</p>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <label htmlFor="email-input" className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                        Email Address
                      </label>
                      <input 
                        id="email-input"
                        type="email" 
                        value={formData.email}
                        onChange={(e) => {
                          setFormData({ ...formData, email: e.target.value });
                          if (errors.email) setErrors({ ...errors, email: null });
                        }}
                        className={`w-full px-4 py-2.5 rounded-xl border focus:outline-none focus:ring-2 transition-all font-semibold text-slate-800 ${
                          errors.email ? 'border-rose-300 focus:ring-rose-500/20 focus:border-rose-500' : 'border-slate-200 focus:ring-blue-500/20 focus:border-blue-500'
                        }`}
                        placeholder="Email Address"
                        required
                      />
                      {errors.email && (
                        <p className="text-rose-500 text-xs font-semibold mt-1">{errors.email}</p>
                      )}
                    </div>
                    <div className="space-y-1.5 md:col-span-2">
                      <label htmlFor="phone-input" className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                        Phone Number
                      </label>
                      <input 
                        id="phone-input"
                        type="tel" 
                        value={formData.phone}
                        onChange={(e) => {
                          setFormData({ ...formData, phone: e.target.value });
                          if (errors.phone) setErrors({ ...errors, phone: null });
                        }}
                        className={`w-full px-4 py-2.5 rounded-xl border focus:outline-none focus:ring-2 transition-all font-semibold text-slate-800 ${
                          errors.phone ? 'border-rose-300 focus:ring-rose-500/20 focus:border-rose-500' : 'border-slate-200 focus:ring-blue-500/20 focus:border-blue-500'
                        }`}
                        placeholder="Phone Number"
                      />
                      {errors.phone && (
                        <p className="text-rose-500 text-xs font-semibold mt-1">{errors.phone}</p>
                      )}
                    </div>
                  </div>

                  {user.role === "ngo" && (
                    <div className="grid grid-cols-1 gap-5 pt-2">
                      <div className="space-y-1.5">
                        <label htmlFor="ngo-name-input" className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                          NGO Organization Name
                        </label>
                        <input 
                          id="ngo-name-input"
                          type="text" 
                          value={formData.organizationName}
                          onChange={(e) => {
                            setFormData({ ...formData, organizationName: e.target.value });
                            if (errors.organizationName) setErrors({ ...errors, organizationName: null });
                          }}
                          className={`w-full px-4 py-2.5 rounded-xl border focus:outline-none focus:ring-2 transition-all font-semibold text-slate-800 ${
                            errors.organizationName ? 'border-rose-300 focus:ring-rose-500/20 focus:border-rose-500' : 'border-slate-200 focus:ring-blue-500/20 focus:border-blue-500'
                          }`}
                          placeholder="NGO Name"
                        />
                        {errors.organizationName && (
                          <p className="text-rose-500 text-xs font-semibold mt-1">{errors.organizationName}</p>
                        )}
                      </div>
                      <div className="space-y-1.5">
                        <label htmlFor="address-input" className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                          Service Address
                        </label>
                        <textarea 
                          id="address-input"
                          rows="3"
                          value={formData.address}
                          onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-semibold text-slate-800"
                          placeholder="NGO Address"
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex justify-end gap-3 pt-4 border-t border-slate-50">
                    <Button 
                      type="button"
                      variant="ghost"
                      onClick={() => setIsEditing(false)}
                      className="font-semibold text-slate-600"
                      disabled={submitting}
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit"
                      className="bg-green-600 hover:bg-green-700 text-white font-semibold flex items-center gap-2 px-6 shadow-sm"
                      disabled={submitting}
                    >
                      <Save className="w-4 h-4" />
                      {submitting ? "Saving..." : "Save Changes"}
                    </Button>
                  </div>
                </form>
              ) : (
                // View Mode
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div className="flex items-start gap-4">
                      <div className="bg-blue-50 text-blue-600 p-3 rounded-2xl">
                        <User className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Full Name</p>
                        <p className="text-base font-extrabold text-slate-800 mt-0.5">{user.name}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-4">
                      <div className="bg-emerald-50 text-emerald-600 p-3 rounded-2xl">
                        <Mail className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Email Address</p>
                        <p className="text-base font-extrabold text-slate-800 mt-0.5">{user.email}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="flex items-start gap-4">
                      <div className="bg-indigo-50 text-indigo-600 p-3 rounded-2xl">
                        <Phone className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Phone Number</p>
                        <p className="text-base font-extrabold text-slate-800 mt-0.5">{user.phone || "Not Provided"}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-4">
                      <div className="bg-purple-50 text-purple-600 p-3 rounded-2xl">
                        <Calendar className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Account Role</p>
                        <p className="text-base font-extrabold text-slate-800 mt-0.5 capitalize">{user.role}</p>
                      </div>
                    </div>
                  </div>

                  {user.role === "ngo" && (
                    <div className="col-span-1 md:col-span-2 border-t border-slate-100 pt-6 space-y-6">
                      <div className="flex items-start gap-4">
                        <div className="bg-amber-50 text-amber-600 p-3 rounded-2xl">
                          <ShieldCheck className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">NGO Name</p>
                          <p className="text-base font-extrabold text-slate-800 mt-0.5">{user.ngoName || "Not Provided"}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-4">
                        <div className="bg-orange-50 text-orange-600 p-3 rounded-2xl">
                          <MapPin className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Address</p>
                          <p className="text-base font-extrabold text-slate-800 mt-0.5">{user.address || "Not Provided"}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Tab Content: My Rescue Reports History */}
        {activeTab === "rescues" && (
          <Card className="shadow-sm border-0 bg-white rounded-2xl overflow-hidden">
            <CardHeader className="border-b border-slate-50 px-6 sm:px-10 py-5">
              <CardTitle className="text-xl font-bold text-slate-900">
                {user.role === "ngo" ? "NGO Coordinated Rescue History" : user.role === "volunteer" ? "My Rescue Tasks Assignment" : "Distress Case Reports History"}
              </CardTitle>
              <CardDescription>
                {user.role === "ngo" ? "Track progress and volunteer dispatch assignments for cases coordinated by your NGO." : user.role === "volunteer" ? "View details, address, and status of cases assigned to you for field rescue." : "Track status and details of all your submitted rescue cases."}
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 sm:p-10">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-12 text-slate-400 font-medium">
                  <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-3"></div>
                  Loading reported cases...
                </div>
              ) : myRescues.length === 0 ? (
                <div className="text-center py-16 text-slate-400 space-y-3 bg-slate-50/50 rounded-2xl border-2 border-dashed border-slate-200">
                  <ShieldAlert className="w-12 h-12 mx-auto text-slate-300" />
                  <p className="font-bold text-slate-500">No distress cases found</p>
                  <p className="text-xs max-w-sm mx-auto text-slate-400">
                    {user.role === "ngo" ? "No rescue cases are currently coordinated by your NGO. They will appear here when citizens report in your coverage area." : user.role === "volunteer" ? "You have no active rescue assignments. Ensure availability toggle is active to receive emergency dispatches!" : "If you spot an animal in pain, danger or needing shelter, click 'Report Rescue' in the header to get help."}
                  </p>
                  {user.role === "citizen" && (
                    <Button 
                      onClick={() => navigate("/report-rescue")}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-bold mt-2 shadow-sm rounded-xl px-6"
                    >
                      Report Rescue Now
                    </Button>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  {myRescues.map((rescue) => (
                    <div 
                      key={rescue.id}
                      onClick={() => navigate(`/rescues/${rescue.id}`)}
                      className="group flex flex-col sm:flex-row items-start sm:items-center justify-between p-5 rounded-2xl border border-slate-100 bg-white hover:border-blue-200 hover:shadow-sm cursor-pointer transition-all duration-200 gap-4"
                    >
                      <div className="flex items-center gap-4">
                        <div className="bg-slate-100 group-hover:bg-blue-50 text-slate-500 group-hover:text-blue-600 w-12 h-12 rounded-xl flex items-center justify-center transition-colors">
                          <PawPrint className="w-6 h-6" />
                        </div>
                        <div>
                          <h4 className="font-extrabold text-slate-900 capitalize flex items-center gap-2 group-hover:text-blue-600 transition-colors">
                            {rescue.species || "Unknown Species"}
                            <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 text-slate-500 rounded-md capitalize">
                              {rescue.category}
                            </span>
                          </h4>
                          <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            Reported on {new Date(rescue.created_at).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                          </p>
                          <p className="text-xs text-slate-400 font-medium truncate max-w-md mt-1">
                            {rescue.description}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${
                          rescue.status === 'Resolved' || rescue.status === 'Closed' ? 'bg-emerald-100 text-emerald-700' :
                          rescue.status === 'In Progress' || rescue.status === 'Assigned' || rescue.status === 'Under Review' ? 'bg-blue-100 text-blue-700' :
                          'bg-amber-100 text-amber-700'
                        }`}>
                          {rescue.status}
                        </span>
                        <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-blue-500 group-hover:translate-x-0.5 transition-all hidden sm:block" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Tab Content: Achievements & Badges (Citizen only) */}
        {activeTab === "badges" && user.role === "citizen" && (
          <Card className="shadow-sm border-0 bg-white rounded-2xl overflow-hidden">
            <CardHeader className="border-b border-slate-50 px-6 sm:px-10 py-5">
              <CardTitle className="text-xl font-bold text-slate-900">Your Impact Achievements</CardTitle>
              <CardDescription>Unlock badges by reporting cases and helping save street animals.</CardDescription>
            </CardHeader>
            <CardContent className="p-6 sm:p-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {badges.map((badge) => {
                  const IconComponent = badge.icon;
                  return (
                    <div 
                      key={badge.id}
                      className={`relative flex items-start gap-4 p-5 rounded-2xl border transition-all duration-200 ${
                        badge.unlocked 
                          ? "border-emerald-100 bg-emerald-50/20 hover:shadow-sm" 
                          : "border-slate-100 bg-slate-50/30 opacity-70"
                      }`}
                    >
                      {/* Badge Icon Graphic */}
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-sm shrink-0 transition-transform duration-300 ${
                        badge.unlocked 
                          ? `bg-gradient-to-br ${badge.color} text-white hover:scale-105` 
                          : "bg-slate-200 text-slate-400"
                      }`}>
                        <IconComponent className="w-7 h-7" />
                      </div>
                      
                      {/* Badge Content */}
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-extrabold text-slate-900">{badge.title}</h4>
                          {badge.unlocked ? (
                            <span className="bg-emerald-100 text-emerald-800 text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md flex items-center gap-0.5">
                              <Check className="w-2.5 h-2.5 stroke-[4]" /> Unlocked
                            </span>
                          ) : (
                            <span className="bg-slate-100 text-slate-500 text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md">
                              Locked
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed font-medium">
                          {badge.description}
                        </p>
                        <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">
                          Goal: {badge.requirement}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Citizen Motivation Card */}
              <div className="mt-8 p-5 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-md shadow-indigo-500/10">
                <div className="space-y-1 text-center sm:text-left">
                  <h4 className="font-black text-lg">Help Save More Lives!</h4>
                  <p className="text-xs text-indigo-100 max-w-md">Every report counts. By reporting stray animals suffering from injuries or distress, you enable rescue teams to reach them in time.</p>
                </div>
                <Button 
                  onClick={() => navigate("/report-rescue")}
                  className="bg-white hover:bg-slate-100 text-indigo-600 font-extrabold rounded-xl shadow-md shrink-0 px-6 transition-all"
                >
                  Report Rescue Case
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

      </div>
    </div>
  );
};

export default Profile;
