import React, { useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Switch } from '../components/ui/switch';
import { 
  MapPin, Clock, CheckCircle2, AlertTriangle, Heart, Phone, User, Bell, 
  Radio, FileText, Navigation, Activity, Award, Eye, Calendar, Sparkles,
  Camera
} from 'lucide-react';
import VolunteerMap from '../components/dashboard/VolunteerMap';
import VolunteerRescueDetails from '../components/dashboard/VolunteerRescueDetails';
import VolunteerCharts from '../components/dashboard/VolunteerCharts';
import socketService from '../services/socket.service';
import {
  getNearbyAlerts,
  getAssignedCases,
  acceptCase,
  updateCaseStatus,
  getVolunteerProfile,
  updateVolunteerProfile
} from '../services/volunteerDashboard.service';
import { toast } from 'sonner';

const VolunteerDashboard = () => {
  const location = useLocation();
  const [volunteer, setVolunteer] = useState(null);
  const [nearbyAlerts, setNearbyAlerts] = useState([]);
  const [assignedCases, setAssignedCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [available, setAvailable] = useState(true);
  const [detailedRescueId, setDetailedRescueId] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [notifications, setNotifications] = useState([
    { id: 1, message: 'Welcome to ResQConnect Volunteer Command Center!', unread: true, timestamp: new Date() }
  ]);
  const [showNotifications, setShowNotifications] = useState(false);

  // Direct completion form modal state
  const [showCompletionForm, setShowCompletionForm] = useState(false);
  const [completionRescueId, setCompletionRescueId] = useState(null);
  const [submittingCompletion, setSubmittingCompletion] = useState(false);
  const [completionData, setCompletionData] = useState({
    successful: 'yes',
    finalCondition: '',
    shelterName: '',
    remarks: ''
  });

  // Time-of-day greeting
  const getGreeting = () => {
    const hrs = new Date().getHours();
    if (hrs < 12) return 'Good Morning';
    if (hrs < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  // Convert reported date to minutes/hours ago format
  const getTimeAgo = (dateString) => {
    const reportedTime = new Date(dateString);
    const now = new Date();
    const diffMs = now - reportedTime;
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minutes ago`;
    const diffHrs = Math.floor(diffMins / 60);
    if (diffHrs < 24) return `${diffHrs} hour${diffHrs > 1 ? 's' : ''} ago`;
    const diffDays = Math.floor(diffHrs / 24);
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  };

  // Load initial data
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [alertsRes, casesRes, profileRes] = await Promise.all([
        getNearbyAlerts(),
        getAssignedCases(),
        getVolunteerProfile()
      ]);

      setVolunteer(profileRes.data.volunteer);
      setNearbyAlerts(alertsRes.data.rescues || []);
      setAssignedCases(casesRes.data.rescues || []);
      setAvailable(profileRes.data.volunteer.availability);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, []);

  // Update tabs from URL query parameters
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tabParam = params.get('tab');
    if (tabParam && ['dashboard', 'alerts', 'work', 'map', 'history', 'animals_helped'].includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [location]);

  // Setup Socket.IO listeners
  useEffect(() => {
    loadData();

    const token = localStorage.getItem('resq_token');
    if (token) {
      socketService.connect(token).catch(error => {
        console.error('Failed to connect socket:', error);
      });

      // Listen for new rescue cases
      const unsubscribeNewCase = socketService.on('new_rescue_case', (data) => {
        setNearbyAlerts(prev => [data, ...prev.slice(0, 9)]);
        setNotifications(prev => [
          { id: Date.now(), message: `New rescue request: ${data.category} (${data.species})`, unread: true, timestamp: new Date() },
          ...prev
        ]);
        toast.info(`New Alert: ${data.species || 'Animal'} needs rescue in ${data.area || 'nearby area'}!`);
      });

      // Listen for case status updates
      const unsubscribeStatusUpdate = socketService.on('case_status_update', (data) => {
        setAssignedCases(prev => prev.map(c => 
          c.id === data.rescueId ? { ...c, status: data.status } : c
        ));
      });

      // Listen for case assignments
      const unsubscribeCaseAssigned = socketService.on('case_assigned', (data) => {
        loadData();
        setNotifications(prev => [
          { id: Date.now(), message: `Rescue case #${data.rescueId} assigned to you!`, unread: true, timestamp: new Date() },
          ...prev
        ]);
      });

      // Listen for case taken by others
      const unsubscribeCaseTaken = socketService.on('case_taken', (data) => {
        setNearbyAlerts(prev => prev.filter(c => c.id !== data.rescueId));
      });

      return () => {
        unsubscribeNewCase();
        unsubscribeStatusUpdate();
        unsubscribeCaseAssigned();
        unsubscribeCaseTaken();
      };
    }
  }, [loadData]);

  // Handle availability toggle
  const handleAvailabilityToggle = async (checked) => {
    try {
      setAvailable(checked);
      await updateVolunteerProfile({ availability: checked });
      socketService.toggleAvailability(checked);
      toast.success(checked ? 'You are now Online & Available' : 'You are now Offline');
    } catch (error) {
      console.error('Error updating availability:', error);
      setAvailable(!checked);
      toast.error('Failed to update availability');
    }
  };

  // Accept a case
  const handleAcceptCase = async (rescueId) => {
    try {
      await acceptCase(rescueId);
      toast.success('Rescue mission accepted!');
      await loadData();
      setActiveTab('dashboard');
    } catch (error) {
      console.error('Error accepting case:', error);
      toast.error('Failed to accept rescue mission');
    }
  };

  // Update case status
  const handleUpdateStatus = async (rescueId, status, completionPayload = null) => {
    try {
      if (status === 'Resolved' && !completionPayload) {
        setCompletionRescueId(rescueId);
        setShowCompletionForm(true);
        return;
      }

      setSubmittingCompletion(true);
      const payload = completionPayload ? {
        status,
        successful: completionPayload.successful === 'yes',
        final_condition: completionPayload.finalCondition,
        shelter_name: completionPayload.shelterName,
        remarks: completionPayload.remarks
      } : { status };

      await updateCaseStatus(rescueId, status);
      toast.success(`Rescue status updated to: ${status}`);
      setShowCompletionForm(false);
      await loadData();
    } catch (error) {
      console.error('Error updating case status:', error);
      toast.error('Failed to update status');
    } finally {
      setSubmittingCompletion(false);
    }
  };

  // Stats calculation
  const activeRescues = assignedCases.filter(c => ['Assigned', 'In Progress', 'Reached', 'Secured'].includes(c.status));
  const completedRescues = assignedCases.filter(c => ['Resolved', 'Closed'].includes(c.status));
  const animalsHelped = completedRescues.length;

  const getVolunteerStatus = () => {
    if (!available) return 'Offline';
    if (activeRescues.length > 0) return 'On Rescue';
    return 'Available';
  };

  const currentStatus = getVolunteerStatus();

  // Find the single active mission to show at the top of Left column
  const activeMission = activeRescues[0];

  // Helper to fetch animal emojis
  const getAnimalEmoji = (species) => {
    const sp = species?.toLowerCase();
    if (sp === 'dog') return '🐶';
    if (sp === 'cat') return '🐱';
    if (sp === 'bird') return '🐦';
    if (sp === 'cow') return '🐮';
    return '🐾';
  };

  // Get severity badge styling
  const getSeverityBadge = (severity) => {
    const styles = {
      'Critical': 'bg-red-100 text-red-800 border-red-200',
      'High': 'bg-orange-100 text-orange-850 border-orange-200',
      'Medium': 'bg-amber-100 text-amber-850 border-amber-250',
      'Low': 'bg-green-100 text-green-800 border-green-200'
    };
    return styles[severity] || 'bg-slate-100 text-slate-800 border-slate-200';
  };

  const getStatusColor = (status) => {
    const colors = {
      'New': 'bg-red-500',
      'Assigned': 'bg-blue-500',
      'In Progress': 'bg-yellow-500',
      'Reached': 'bg-purple-500',
      'Secured': 'bg-indigo-500',
      'Resolved': 'bg-green-500',
      'Closed': 'bg-slate-500'
    };
    return colors[status] || 'bg-slate-500';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <h2 className="text-xl font-bold text-slate-800">Connecting to Operations Command...</h2>
          <p className="text-slate-555 text-sm mt-1">Fetching live database coordinates.</p>
        </div>
      </div>
    );
  }

  if (detailedRescueId) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <VolunteerRescueDetails 
          rescueId={detailedRescueId} 
          onBack={() => setDetailedRescueId(null)} 
          onStatusUpdated={loadData}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      
      {/* OPERATIONS HEADER */}
      <div className="bg-white border-b border-slate-200 sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
                {getGreeting()}, {volunteer?.full_name?.split(' ')[0]} <Sparkles className="h-5 w-5 text-amber-400" />
              </h1>
              <p className="text-sm font-semibold text-slate-505 mt-0.5">
                You currently have <span className="text-blue-600 font-bold">{activeRescues.length} active</span> rescue assignment{activeRescues.length !== 1 ? 's' : ''}.
              </p>
            </div>

            {/* STATUS HEADER SWITCH */}
            <div className="flex items-center gap-6 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Duty Status:</span>
                <span className="flex items-center gap-1.5 font-extrabold text-sm">
                  {currentStatus === 'Available' && <><span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse"></span> <span className="text-green-700">Available</span></>}
                  {currentStatus === 'On Rescue' && <><span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse"></span> <span className="text-amber-700">On Rescue</span></>}
                  {currentStatus === 'Offline' && <><span className="w-2.5 h-2.5 rounded-full bg-slate-400"></span> <span className="text-slate-500">Offline</span></>}
                </span>
              </div>

              <div className="flex items-center gap-2 border-l border-slate-200 pl-4">
                <Switch
                  checked={available}
                  onCheckedChange={handleAvailabilityToggle}
                />
                <span className="text-xs font-bold text-slate-700 uppercase">
                  {available ? 'Available' : 'Offline'}
                </span>
              </div>

              {/* NOTIFICATIONS BELL */}
              <div className="relative border-l border-slate-200 pl-4">
                <button 
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative p-1.5 rounded-full hover:bg-slate-200 transition-colors"
                >
                  <Bell className="h-5 w-5 text-slate-600" />
                  {notifications.some(n => n.unread) && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
                  )}
                </button>
                {showNotifications && (
                  <div className="absolute right-0 mt-3 w-80 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden">
                    <div className="bg-slate-50 py-2 px-3 border-b border-slate-100 flex justify-between items-center">
                      <span className="text-xs font-bold text-slate-700">Notifications</span>
                      <button 
                        onClick={() => setNotifications(notifications.map(n => ({...n, unread: false})))}
                        className="text-[10px] text-blue-600 hover:underline font-semibold"
                      >
                        Mark all read
                      </button>
                    </div>
                    <div className="max-h-60 overflow-y-auto divide-y">
                      {notifications.length === 0 ? (
                        <p className="text-slate-400 text-xs py-4 text-center">No new reports</p>
                      ) : (
                        notifications.map(n => (
                          <div key={n.id} className={`p-3 text-xs ${n.unread ? 'bg-blue-50/10 font-medium' : ''}`}>
                            <p className="text-slate-700">{n.message}</p>
                            <span className="text-[10px] text-slate-450 mt-1 block">
                              {new Date(n.timestamp).toLocaleTimeString()}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8 space-y-8">

        {/* CLICKABLE KPI OPERATIONS CARDS */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div 
            onClick={() => setActiveTab('work')}
            className={`border rounded-2xl p-4 flex items-center justify-between cursor-pointer transition-all ${
              activeTab === 'work' 
                ? 'bg-blue-50/30 border-blue-400 shadow-sm ring-1 ring-blue-450' 
                : 'bg-white border-slate-200 hover:border-blue-400 hover:shadow-sm'
            }`}
          >
            <div>
              <span className="text-[10px] font-bold text-slate-455 uppercase tracking-wider">My Missions</span>
              <p className="text-2xl font-extrabold text-slate-800 mt-0.5">{activeRescues.length}</p>
              <span className="text-[10px] font-semibold text-blue-600">Active Duty list</span>
            </div>
            <div className="bg-blue-50 text-blue-600 p-2.5 rounded-xl">
              <Activity className="h-5 w-5" />
            </div>
          </div>

          <div 
            onClick={() => setActiveTab('alerts')}
            className={`border rounded-2xl p-4 flex items-center justify-between cursor-pointer transition-all ${
              activeTab === 'alerts' 
                ? 'bg-red-50/20 border-red-400 shadow-sm ring-1 ring-red-450' 
                : 'bg-white border-slate-200 hover:border-red-450 hover:shadow-sm'
            }`}
          >
            <div>
              <span className="text-[10px] font-bold text-slate-455 uppercase tracking-wider">Available Requests</span>
              <p className="text-2xl font-extrabold text-slate-800 mt-0.5">{nearbyAlerts.length}</p>
              <span className="text-[10px] font-semibold text-red-650">Near service area</span>
            </div>
            <div className="bg-red-50 text-red-500 p-2.5 rounded-xl">
              <Radio className="h-5 w-5" />
            </div>
          </div>

          <div 
            onClick={() => setActiveTab('history')}
            className={`border rounded-2xl p-4 flex items-center justify-between cursor-pointer transition-all ${
              activeTab === 'history' 
                ? 'bg-green-50/20 border-green-400 shadow-sm ring-1 ring-green-450' 
                : 'bg-white border-slate-200 hover:border-green-400 hover:shadow-sm'
            }`}
          >
            <div>
              <span className="text-[10px] font-bold text-slate-455 uppercase tracking-wider">Completed Cases</span>
              <p className="text-2xl font-extrabold text-slate-800 mt-0.5">{completedRescues.length}</p>
              <span className="text-[10px] font-semibold text-green-600">Archived reports</span>
            </div>
            <div className="bg-green-50 text-green-600 p-2.5 rounded-xl">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>

          <div 
            onClick={() => setActiveTab('animals_helped')}
            className={`border rounded-2xl p-4 flex items-center justify-between cursor-pointer transition-all ${
              activeTab === 'animals_helped' 
                ? 'bg-emerald-50/20 border-emerald-400 shadow-sm ring-1 ring-emerald-450' 
                : 'bg-white border-slate-200 hover:border-emerald-400 hover:shadow-sm'
            }`}
          >
            <div>
              <span className="text-[10px] font-bold text-slate-455 uppercase tracking-wider">Animals Saved</span>
              <p className="text-2xl font-extrabold text-slate-800 mt-0.5">{animalsHelped}</p>
              <span className="text-[10px] font-semibold text-emerald-600">Rescues summary</span>
            </div>
            <div className="bg-emerald-50 text-emerald-600 p-2.5 rounded-xl">
              <Heart className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* TABS NAVIGATION */}
        <div className="flex border-b border-slate-200 gap-4 overflow-x-auto pb-px">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`py-3 px-1.5 font-bold text-sm uppercase tracking-wide border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'dashboard' 
                ? 'border-emerald-650 text-emerald-650 font-extrabold' 
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            🛡️ Operations Room
          </button>
          <button 
            onClick={() => setActiveTab('alerts')}
            className={`py-3 px-1.5 font-bold text-sm uppercase tracking-wide border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'alerts' 
                ? 'border-emerald-650 text-emerald-650 font-extrabold' 
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            🚨 Emergency Alerts ({nearbyAlerts.length})
          </button>
          <button 
            onClick={() => setActiveTab('work')}
            className={`py-3 px-1.5 font-bold text-sm uppercase tracking-wide border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'work' 
                ? 'border-emerald-650 text-emerald-650 font-extrabold' 
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            📋 My Missions ({activeRescues.length})
          </button>
          <button 
            onClick={() => setActiveTab('map')}
            className={`py-3 px-1.5 font-bold text-sm uppercase tracking-wide border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'map' 
                ? 'border-emerald-650 text-emerald-650 font-extrabold' 
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            📍 Location Radar Map
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`py-3 px-1.5 font-bold text-sm uppercase tracking-wide border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'history' 
                ? 'border-emerald-650 text-emerald-650 font-extrabold' 
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            📜 Completed Reports ({completedRescues.length})
          </button>
          <button 
            onClick={() => setActiveTab('animals_helped')}
            className={`py-3 px-1.5 font-bold text-sm uppercase tracking-wide border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'animals_helped' 
                ? 'border-emerald-650 text-emerald-650 font-extrabold' 
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            🐾 Animals Helped ({animalsHelped})
          </button>
          <button 
            onClick={() => setActiveTab('insights')}
            className={`py-3 px-1.5 font-bold text-sm uppercase tracking-wide border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'insights' 
                ? 'border-emerald-650 text-emerald-650 font-extrabold' 
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            📊 Analytics Summary
          </button>
        </div>

        {/* OPERATIONS GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* LEFT 2/3 COLUMN: Main workspace */}
          <div className="lg:col-span-2 space-y-6">

            {/* A. VIEW: OPERATIONAL DASHBOARD (MAIN VIEW) */}
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                
                {/* 1. PRIMARY ACTIVE RESCUE CARD */}
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <h2 className="text-base font-extrabold text-slate-850 uppercase tracking-wide flex items-center gap-1.5">
                      <Radio className="h-4.5 w-4.5 text-blue-555 animate-pulse" /> Active Rescue Operations
                    </h2>
                    {activeMission && (
                      <span className="text-xs text-slate-500 font-bold bg-slate-100 px-2 py-0.5 border rounded">
                        Active Code: #{activeMission.id}
                      </span>
                    )}
                  </div>

                  {!activeMission ? (
                    <Card className="border border-dashed border-slate-300 shadow-none bg-white p-8 rounded-2xl text-center text-slate-400">
                      <Heart className="h-10 w-10 mx-auto mb-3 text-slate-350" />
                      <p className="font-extrabold text-slate-750">No active rescue mission assigned</p>
                      <p className="text-xs text-slate-450 mt-1 max-w-sm mx-auto">
                        Your dashboard is clear. Review and accept nearby unassigned emergency alerts in the feed below to get started.
                      </p>
                    </Card>
                  ) : (
                    <Card className="border border-slate-200 shadow-sm bg-white rounded-2xl overflow-hidden">
                      <div className="p-6 space-y-6">
                        
                        {/* Title Row */}
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b pb-4 gap-3">
                          <div className="flex items-center gap-3">
                            <span className="text-3xl">{getAnimalEmoji(activeMission.species)}</span>
                            <div>
                              <h3 className="text-xl font-bold text-slate-850">
                                {activeMission.species || 'Animal'}
                              </h3>
                              <span className="text-xs text-slate-400 font-semibold block">Injury: {activeMission.category}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`px-2.5 py-1 text-xs font-extrabold rounded-full border ${getSeverityBadge(activeMission.severity)}`}>
                              {activeMission.severity} Severity
                            </span>
                            <Badge className="bg-blue-50 text-blue-655 font-bold border border-blue-200 text-xs px-2.5 py-0.5 uppercase">
                              {activeMission.status}
                            </Badge>
                          </div>
                        </div>

                        {/* Details Columns */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          
                          {/* Left text column */}
                          <div className="space-y-4 text-sm leading-relaxed text-slate-750">
                            <div>
                              <span className="text-[10px] font-bold text-slate-405 block uppercase tracking-wider">Report Description</span>
                              <p className="font-bold text-slate-800 mt-0.5">{activeMission.description}</p>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <span className="text-[10px] font-bold text-slate-405 block uppercase tracking-wider">Reported By</span>
                                <span className="font-bold text-slate-800 flex items-center gap-1 mt-0.5">
                                  <User className="h-4 w-4 text-slate-400" /> {activeMission.reporter?.full_name || 'Citizen'}
                                </span>
                              </div>
                              <div>
                                <span className="text-[10px] font-bold text-slate-405 block uppercase tracking-wider">Reported Time</span>
                                <span className="font-semibold text-slate-750 flex items-center gap-1 mt-0.5">
                                  <Clock className="h-4 w-4 text-slate-400" /> {getTimeAgo(activeMission.created_at)}
                                </span>
                              </div>
                            </div>
                            <div>
                              <span className="text-[10px] font-bold text-slate-405 block uppercase tracking-wider">Rescue Spot Location</span>
                              <span className="font-bold text-slate-800 flex items-center gap-1 mt-0.5">
                                <MapPin className="h-4.5 w-4.5 text-slate-400" /> {activeMission.location_address}
                              </span>
                            </div>
                            {activeMission.reporter?.phone && (
                              <div>
                                <span className="text-[10px] font-bold text-slate-405 block uppercase tracking-wider">Reporter Phone (Tap to Call)</span>
                                <a 
                                  href={`tel:${activeMission.reporter.phone}`} 
                                  className="inline-flex items-center gap-1.5 mt-1 text-sm font-extrabold text-blue-650 bg-blue-50 border border-blue-150 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition-colors"
                                >
                                  <Phone className="h-4 w-4" /> {activeMission.reporter.phone}
                                </a>
                              </div>
                            )}
                          </div>

                          {/* Right photo preview column */}
                          <div className="flex flex-col justify-between items-center md:items-end bg-slate-50 border border-slate-150 rounded-xl p-4 min-h-[160px]">
                            {activeMission.image_url ? (
                              <img 
                                src={activeMission.image_url.startsWith('http') ? activeMission.image_url : `http://localhost:5000${activeMission.image_url}`} 
                                alt="Injured Animal Report Preview" 
                                className="w-full max-h-36 object-cover rounded-lg shadow-sm border"
                                onError={(e) => {
                                  if (!e.target.src.includes('http://localhost:5000')) {
                                    e.target.src = `http://localhost:5000${activeMission.image_url}`;
                                  }
                                }}
                              />
                            ) : (
                              <div className="w-full flex-1 flex flex-col items-center justify-center text-slate-400 text-xs font-semibold">
                                <Camera className="h-8 w-8 mb-2 text-slate-350" />
                                No photo uploaded by citizen
                              </div>
                            )}
                            <Button 
                              onClick={() => setDetailedRescueId(activeMission.id)}
                              variant="ghost" 
                              size="sm" 
                              className="text-xs text-blue-600 hover:text-blue-700 font-bold mt-2"
                            >
                              <Eye className="mr-1 h-3.5 w-3.5" /> Open Complete Rescue Files
                            </Button>
                          </div>
                        </div>

                        {/* Progress Checklist Timeline */}
                        <div className="border-t border-slate-100 pt-4 space-y-3">
                          <span className="text-[10px] font-bold text-slate-405 block uppercase tracking-wider">Mission Progress Timeline</span>
                          <div className="grid grid-cols-2 md:grid-cols-6 gap-3 text-xs font-bold text-slate-700">
                            <span className="flex items-center gap-1 text-green-600">✓ Reported</span>
                            <span className="flex items-center gap-1 text-green-600">✓ Accepted</span>
                            <span className={`flex items-center gap-1 ${['In Progress', 'Reached', 'Secured', 'Resolved'].includes(activeMission.status) ? 'text-green-600' : 'text-slate-400'}`}>
                              {['In Progress', 'Reached', 'Secured', 'Resolved'].includes(activeMission.status) ? '✓' : '○'} On The Way
                            </span>
                            <span className={`flex items-center gap-1 ${['Reached', 'Secured', 'Resolved'].includes(activeMission.status) ? 'text-green-600' : 'text-slate-400'}`}>
                              {['Reached', 'Secured', 'Resolved'].includes(activeMission.status) ? '✓' : '○'} Reached Spot
                            </span>
                            <span className={`flex items-center gap-1 ${['Secured', 'Resolved'].includes(activeMission.status) ? 'text-green-600' : 'text-slate-400'}`}>
                              {['Secured', 'Resolved'].includes(activeMission.status) ? '✓' : '○'} Secured
                            </span>
                            <span className={`flex items-center gap-1 ${activeMission.status === 'Resolved' ? 'text-green-600' : 'text-slate-400'}`}>
                              {activeMission.status === 'Resolved' ? '✓' : '○'} Completed
                            </span>
                          </div>
                        </div>

                        {/* Operational checklist buttons */}
                        <div className="border-t border-slate-100 pt-4 flex justify-end gap-2">
                          {activeMission.status === 'Assigned' && (
                            <Button 
                              onClick={() => handleUpdateStatus(activeMission.id, 'In Progress')}
                              className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-2.5"
                            >
                              Start Rescue (On The Way)
                            </Button>
                          )}
                          {activeMission.status === 'In Progress' && (
                            <Button 
                              onClick={() => handleUpdateStatus(activeMission.id, 'Reached')}
                              className="bg-yellow-600 hover:bg-yellow-750 text-white font-bold px-6 py-2.5"
                            >
                              Mark Reached Location
                            </Button>
                          )}
                          {activeMission.status === 'Reached' && (
                            <Button 
                              onClick={() => handleUpdateStatus(activeMission.id, 'Secured')}
                              className="bg-purple-600 hover:bg-purple-750 text-white font-bold px-6 py-2.5"
                            >
                              Animal Secured
                            </Button>
                          )}
                          {activeMission.status === 'Secured' && (
                            <Button 
                              onClick={() => {
                                setCompletionRescueId(activeMission.id);
                                setShowCompletionForm(true);
                              }}
                              className="bg-green-600 hover:bg-green-700 text-white font-bold px-6 py-2.5"
                            >
                              Complete Rescue & Resolve
                            </Button>
                          )}
                        </div>

                      </div>
                    </Card>
                  )}
                </div>

                {/* 2. AVAILABLE EMERGENCY ALERTS (NEW REQUESTS) */}
                <div className="space-y-3">
                  <h2 className="text-base font-extrabold text-slate-850 uppercase tracking-wide flex items-center gap-1.5">
                    🚨 New Rescue Requests (Nearby Alerts)
                  </h2>
                  
                  {nearbyAlerts.length === 0 ? (
                    <Card className="border border-dashed border-slate-300 shadow-none bg-white p-6 rounded-2xl text-center text-slate-400">
                      <p className="font-bold text-slate-650">No unassigned alerts available</p>
                      <p className="text-xs text-slate-450 mt-0.5">All nearby emergencies are currently assigned or resolved.</p>
                    </Card>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {nearbyAlerts.slice(0, 4).map(alert => (
                        <Card key={alert.id} className="border border-slate-200 shadow-sm bg-white rounded-2xl overflow-hidden hover:shadow transition-shadow">
                          <CardContent className="p-4 space-y-3">
                            <div className="flex justify-between items-start">
                              <span className="text-2xl">{getAnimalEmoji(alert.species)}</span>
                              <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold border ${getSeverityBadge(alert.severity)}`}>
                                {alert.severity}
                              </span>
                            </div>
                            <div>
                              <h4 className="font-extrabold text-slate-800 text-sm">
                                {alert.species || 'Animal'} ({alert.category})
                              </h4>
                              <p className="text-xs text-slate-500 flex items-center gap-0.5 mt-1 font-semibold">
                                <MapPin className="h-3.5 w-3.5 text-slate-400" /> {alert.area || alert.location_address?.split(',')[0]}
                              </p>
                              <p className="text-xs text-slate-450 flex items-center gap-0.5 mt-0.5 font-semibold">
                                <Clock className="h-3.5 w-3.5 text-slate-400" /> Reported {getTimeAgo(alert.created_at)}
                              </p>
                            </div>
                            <div className="pt-2 border-t flex justify-end gap-2">
                              <Button 
                                onClick={() => setDetailedRescueId(alert.id)}
                                variant="ghost" 
                                size="sm" 
                                className="text-[11px] font-bold text-slate-550"
                              >
                                Info
                              </Button>
                              <Button 
                                onClick={() => handleAcceptCase(alert.id)}
                                size="sm" 
                                className="bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold"
                              >
                                Accept Rescue
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* B. VIEW: FULL LIST OF ASSIGNED RESCUES */}
            {activeTab === 'work' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b pb-3">
                  <h2 className="text-lg font-bold text-slate-855">My Active Missions ({activeRescues.length})</h2>
                  <Button variant="ghost" size="sm" onClick={() => setActiveTab('dashboard')} className="text-xs text-blue-600 font-bold">
                    ← Back to Operations Room
                  </Button>
                </div>

                {activeRescues.length === 0 ? (
                  <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-slate-450">
                    <FileText className="h-10 w-10 mx-auto mb-3 text-slate-350" />
                    <p className="font-extrabold text-slate-700">No active rescue missions assigned</p>
                    <p className="text-xs text-slate-450 mt-1">Accept an alert on the operations desk to start a mission.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {activeRescues.map(mission => (
                      <Card key={mission.id} className="border border-slate-200 shadow-sm bg-white overflow-hidden hover:shadow transition-shadow">
                        <CardContent className="p-5 space-y-4">
                          <div className="flex justify-between items-start">
                            <div className="flex items-center gap-2">
                              <span className="text-2xl">{getAnimalEmoji(mission.species)}</span>
                              <div>
                                <h3 className="text-base font-bold text-slate-800">
                                  {mission.species || 'Animal'} ({mission.category})
                                </h3>
                                <span className="text-xs text-slate-400 font-semibold block">Priority: {mission.severity}</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold bg-blue-50 text-blue-707 border rounded px-2 py-0.5">
                                {mission.status}
                              </span>
                              <Button 
                                onClick={() => setDetailedRescueId(mission.id)}
                                variant="outline" 
                                size="sm" 
                                className="text-xs"
                              >
                                View File
                              </Button>
                            </div>
                          </div>
                          <p className="text-slate-605 text-sm">{mission.description}</p>
                          <hr />
                          <div className="flex justify-between items-center text-xs text-slate-400 font-semibold">
                            <span>Spot Location: {mission.location_address}</span>
                            <span>Assigned: {new Date(mission.updated_at || mission.created_at).toLocaleDateString()}</span>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* C. VIEW: FULL LIST OF AVAILABLE ALERTS */}
            {activeTab === 'alerts' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b pb-3">
                  <h2 className="text-lg font-bold text-slate-855">All Available Emergency Alerts ({nearbyAlerts.length})</h2>
                  <Button variant="ghost" size="sm" onClick={() => setActiveTab('dashboard')} className="text-xs text-blue-600 font-bold">
                    ← Back to Operations Room
                  </Button>
                </div>

                {nearbyAlerts.length === 0 ? (
                  <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-slate-455">
                    <Radio className="h-10 w-10 mx-auto mb-3 text-slate-350" />
                    <p className="font-extrabold text-slate-700">No unassigned alerts available</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {nearbyAlerts.map(alert => (
                      <Card key={alert.id} className="border border-slate-200 shadow-sm bg-white overflow-hidden hover:shadow transition-shadow">
                        <CardContent className="p-5 space-y-4">
                          <div className="flex justify-between items-start">
                            <div className="flex items-center gap-2">
                              <span className="text-2xl">{getAnimalEmoji(alert.species)}</span>
                              <div>
                                <h3 className="text-base font-bold text-slate-800">
                                  {alert.species || 'Animal'} ({alert.category})
                                </h3>
                                <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold border mt-0.5 ${getSeverityBadge(alert.severity)}`}>
                                  {alert.severity} Severity
                                </span>
                              </div>
                            </div>
                            <Button 
                              onClick={() => handleAcceptCase(alert.id)}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                            >
                              Accept Rescue
                            </Button>
                          </div>
                          <p className="text-slate-605 text-sm">{alert.description}</p>
                          <hr />
                          <div className="flex justify-between items-center text-xs text-slate-400 font-semibold">
                            <span>Area: {alert.location_address}</span>
                            <span>Reported: {getTimeAgo(alert.created_at)}</span>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* D. VIEW: RESOLVED HISTORY */}
            {activeTab === 'history' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b pb-3">
                  <h2 className="text-lg font-bold text-slate-855">Archived Case History ({completedRescues.length})</h2>
                  <Button variant="ghost" size="sm" onClick={() => setActiveTab('dashboard')} className="text-xs text-blue-600 font-bold">
                    ← Back to Operations Room
                  </Button>
                </div>

                {completedRescues.length === 0 ? (
                  <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-slate-455">
                    <CheckCircle2 className="h-10 w-10 mx-auto mb-3 text-slate-350" />
                    <p className="font-extrabold text-slate-700">No completed rescue cases recorded</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {completedRescues.map(mission => (
                      <Card key={mission.id} className="border border-slate-200 shadow-sm bg-white overflow-hidden hover:shadow transition-shadow">
                        <CardContent className="p-5 space-y-3">
                          <div className="flex justify-between items-center">
                            <h3 className="text-base font-bold text-slate-800">
                              {getAnimalEmoji(mission.species)} {mission.species || 'Animal'} ({mission.category})
                            </h3>
                            <div className="flex items-center gap-2">
                              <Badge className="bg-green-50 text-green-707 font-bold border-green-200">
                                {mission.successful ? 'Successful' : 'Resolved'}
                              </Badge>
                              <Button 
                                onClick={() => setDetailedRescueId(mission.id)}
                                variant="outline" 
                                size="sm" 
                                className="text-xs"
                              >
                                View Report
                              </Button>
                            </div>
                          </div>
                          <p className="text-slate-650 text-sm line-clamp-2">{mission.description}</p>
                          <div className="flex justify-between items-center text-xs text-slate-400 font-semibold border-t pt-3 mt-3">
                            <span>Area: {mission.location_address}</span>
                            <span>Date: {new Date(mission.updated_at).toLocaleDateString()}</span>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* E. VIEW: ANIMALS HELPED */}
            {activeTab === 'animals_helped' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center border-b pb-3">
                  <h2 className="text-lg font-bold text-slate-855">Saved Animal Registry ({animalsHelped})</h2>
                  <Button variant="ghost" size="sm" onClick={() => setActiveTab('dashboard')} className="text-xs text-blue-600 font-bold">
                    ← Back to Operations Room
                  </Button>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center">
                  <div>
                    <span className="text-3xl font-extrabold text-slate-850">
                      {completedRescues.filter(c => c.species?.toLowerCase() === 'dog').length}
                    </span>
                    <span className="text-xs text-slate-450 block uppercase font-bold tracking-wider mt-1">Dogs Saved</span>
                  </div>
                  <div>
                    <span className="text-3xl font-extrabold text-slate-850">
                      {completedRescues.filter(c => c.species?.toLowerCase() === 'cat').length}
                    </span>
                    <span className="text-xs text-slate-455 block uppercase font-bold tracking-wider mt-1">Cats Saved</span>
                  </div>
                  <div>
                    <span className="text-3xl font-extrabold text-slate-850">
                      {completedRescues.filter(c => c.species?.toLowerCase() === 'bird').length}
                    </span>
                    <span className="text-xs text-slate-455 block uppercase font-bold tracking-wider mt-1">Birds Saved</span>
                  </div>
                  <div>
                    <span className="text-3xl font-extrabold text-slate-850">
                      {completedRescues.filter(c => !['dog', 'cat', 'bird'].includes(c.species?.toLowerCase())).length}
                    </span>
                    <span className="text-xs text-slate-455 block uppercase font-bold tracking-wider mt-1">Others Saved</span>
                  </div>
                </div>

                {completedRescues.length === 0 ? (
                  <p className="text-slate-400 text-center py-6 text-sm">No registry entries available.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {completedRescues.map(mission => (
                      <Card key={mission.id} className="border border-slate-200 p-4 flex gap-3 items-center">
                        <div className="w-14 h-14 bg-slate-100 border rounded-lg flex items-center justify-center text-3xl">
                          {getAnimalEmoji(mission.species)}
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-855 text-sm">
                            {mission.species || 'Unknown'} - {mission.category}
                          </h4>
                          <span className="text-xs text-slate-400 block">Rescued: {new Date(mission.updated_at).toLocaleDateString()}</span>
                          <span className="text-xs text-emerald-600 font-semibold block mt-0.5">Outcome: {mission.final_condition || 'Healthy Recovery'}</span>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* F. VIEW: ANALYTICS CHARTS */}
            {activeTab === 'insights' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b pb-3">
                  <h2 className="text-lg font-bold text-slate-855">Duty Operations Analytics</h2>
                  <Button variant="ghost" size="sm" onClick={() => setActiveTab('dashboard')} className="text-xs text-blue-600 font-bold">
                    ← Back to Operations Room
                  </Button>
                </div>
                <VolunteerCharts />
              </div>
            )}

            {/* G. VIEW: RADAR MAP */}
            {activeTab === 'map' && (
              <div className="space-y-4 h-[500px]">
                <div className="flex justify-between items-center border-b pb-3">
                  <h2 className="text-lg font-bold text-slate-855">Operational Area Radar Map</h2>
                  <Button variant="ghost" size="sm" onClick={() => setActiveTab('dashboard')} className="text-xs text-blue-600 font-bold">
                    ← Back to Operations Room
                  </Button>
                </div>
                <div className="w-full h-full border border-slate-200 rounded-2xl overflow-hidden shadow-inner bg-slate-100">
                  <VolunteerMap
                    volunteer={volunteer}
                    nearbyAlerts={nearbyAlerts}
                    assignedCases={activeRescues}
                    onAcceptCase={handleAcceptCase}
                    onCaseClick={(c) => setDetailedRescueId(c.id)}
                  />
                </div>
              </div>
            )}
          </div>

          {/* RIGHT 1/3 COLUMN: Location Radar sidebar */}
          <div className="space-y-6">
            
            {/* SUPPORTING RADAR MAP (SMALL) */}
            {activeTab !== 'map' && (
              <Card className="border border-slate-200 shadow-sm overflow-hidden rounded-2xl bg-white">
                <CardHeader className="bg-slate-50 border-b border-slate-100 py-2.5 px-4 flex flex-row items-center justify-between">
                  <CardTitle className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Navigation className="h-4 w-4 text-blue-500" /> Location Radar Map
                  </CardTitle>
                  <Badge variant="outline" className="text-[9px] px-1.5">Radar</Badge>
                </CardHeader>
                <div className="h-56 bg-slate-100 border-b relative">
                  <VolunteerMap
                    volunteer={volunteer}
                    nearbyAlerts={nearbyAlerts}
                    assignedCases={activeRescues}
                    onAcceptCase={handleAcceptCase}
                    onCaseClick={(c) => setDetailedRescueId(c.id)}
                  />
                </div>
              </Card>
            )}

            {/* RECENT DUTY ACTIVITIES LOG */}
            <Card className="border border-slate-200 shadow-sm rounded-2xl bg-white">
              <CardHeader className="bg-slate-50 border-b border-slate-100 py-2.5 px-4">
                <CardTitle className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Activity className="h-4.5 w-4.5 text-emerald-500" /> Recent Activity Log
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                {assignedCases.length === 0 ? (
                  <p className="text-slate-400 text-xs text-center py-4 italic">No logged duties yet</p>
                ) : (
                  <div className="relative border-l border-slate-150 pl-4.5 ml-2.5 space-y-4">
                    {assignedCases.slice(0, 5).map(c => (
                      <div key={c.id} className="relative text-xs">
                        <div className={`absolute -left-[24.5px] top-0.5 w-2 h-2 rounded-full border border-white bg-green-500`}></div>
                        <p className="font-bold text-slate-800">
                          {c.status === 'Resolved' ? '✓' : '•'} {c.species || 'Animal'} {c.status === 'Resolved' ? 'rescued.' : `marked as ${c.status}.`}
                        </p>
                        <p className="text-[10px] text-slate-400 mt-0.5 font-medium">
                          {c.area || 'Nearby'} Area — {new Date(c.updated_at || c.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* VOLUNTEER RADAR SUMMARY */}
            <Card className="border border-slate-200 shadow-sm rounded-2xl bg-white p-4">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Emergency Ops Info</h4>
              <div className="text-xs text-slate-505 space-y-1.5 leading-relaxed font-medium">
                <p>💡 Click KPI cards or tabs to filter the central workspace between missions, unassigned alerts, history, and registry statistics.</p>
                <p>💡 Keep duty status updated. Real-time checklist progression is synchronized instantly with citizen and NGO accounts.</p>
              </div>
            </Card>

          </div>

        </div>

      </div>

      {/* EMBEDDED RESCUE COMPLETION FORM MODAL */}
      {showCompletionForm && completionRescueId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl border max-w-md w-full overflow-hidden">
            <div className="bg-slate-50 border-b p-4">
              <h3 className="text-lg font-bold text-slate-800">Rescue Completion Report</h3>
              <p className="text-xs text-slate-505">Provide details on the final outcome of the rescue</p>
            </div>
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                handleUpdateStatus(completionRescueId, 'Resolved', completionData);
              }}
              className="p-4 space-y-4"
            >
              <div>
                <label className="text-xs font-bold text-slate-500 block uppercase tracking-wider mb-1">Rescue Successful?</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input 
                      type="radio" 
                      name="successful" 
                      value="yes"
                      checked={completionData.successful === 'yes'}
                      onChange={(e) => setCompletionData({...completionData, successful: e.target.value})}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm font-medium text-slate-700">Yes</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input 
                      type="radio" 
                      name="successful" 
                      value="no"
                      checked={completionData.successful === 'no'}
                      onChange={(e) => setCompletionData({...completionData, successful: e.target.value})}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm font-medium text-slate-700">No</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 block uppercase tracking-wider mb-1">Animal Condition</label>
                <input 
                  type="text" 
                  placeholder="e.g. Minor fracture, stable, recovery ready" 
                  required
                  value={completionData.finalCondition}
                  onChange={(e) => setCompletionData({...completionData, finalCondition: e.target.value})}
                  className="w-full text-sm border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-505 block uppercase tracking-wider mb-1">Shelter Name / Transfer Location</label>
                <input 
                  type="text" 
                  placeholder="e.g. Animal Welfare Care Center" 
                  value={completionData.shelterName}
                  onChange={(e) => setCompletionData({...completionData, shelterName: e.target.value})}
                  className="w-full text-sm border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-505 block uppercase tracking-wider mb-1">Remarks / Comments</label>
                <textarea 
                  placeholder="Additional details regarding rescue operations, first-aid, etc."
                  rows="3"
                  value={completionData.remarks}
                  onChange={(e) => setCompletionData({...completionData, remarks: e.target.value})}
                  className="w-full text-sm border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-0"
                ></textarea>
              </div>

              <div className="flex justify-end gap-2 border-t pt-3">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setShowCompletionForm(false)}
                  disabled={submittingCompletion}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="bg-green-600 hover:bg-green-700 text-white font-bold"
                  disabled={submittingCompletion}
                >
                  {submittingCompletion ? 'Submitting...' : 'Submit Report'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default VolunteerDashboard;
