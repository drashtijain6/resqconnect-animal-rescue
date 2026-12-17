import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  DollarSign, 
  Heart, 
  Info, 
  LayoutDashboard, 
  LifeBuoy, 
  MessageSquare, 
  Plus, 
  ShieldAlert, 
  Users, 
  Warehouse,
  ArrowRight,
  TrendingUp,
  PawPrint,
  MoreVertical,
  Bell
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import EmptyState from '../components/common/EmptyState';
// import { getDashboardSummary } from '../services/ngoService'; // Assume this exists or mock for now

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

const NgoDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date().toLocaleTimeString());

  useEffect(() => {
    // Mocking the API response for development preview
    const mockData = {
      ngo: { name: "PawCare Rescue", city: "Mumbai" },
      summary: {
        activeCases: 24,
        urgentCases: 5,
        volunteersAvailable: 12,
        monthlyDonations: 32000,
        lowStockAlerts: 3,
        resolvedThisMonth: 18
      },
      notifications: {
        unreadCount: 5,
        pendingVolunteerApprovals: 2,
        urgentUnassignedCases: 3
      },
      urgentCases: [
        { id: 1, species: "Dog", category: "Injury", severity: "Critical", status: "New", location: "Andheri West", time: "2h ago" },
        { id: 2, species: "Cat", category: "Rescue", severity: "High", status: "Under Review", location: "Bandra East", time: "4h ago" },
        { id: 3, species: "Bird", category: "Medical", severity: "Medium", status: "Assigned", location: "Juhu", time: "5h ago" },
      ],
      todaysPriorities: [
        { type: "CRITICAL", message: "3 critical cases need immediate assignment.", severity: "Critical", icon: ShieldAlert },
        { type: "APPROVAL", message: "2 new volunteers pending verification.", severity: "Warning", icon: Users },
        { type: "STOCK", message: "Medical kits are running low in central hub.", severity: "Warning", icon: Warehouse }
      ],
      activityFeed: [
        { type: "ASSIGNED", message: "Volunteer Amit assigned to Case #102", time: "12m ago", icon: Users },
        { type: "RESOLVED", message: "Case #98 (Injured Cat) marked as Resolved", time: "45m ago", icon: CheckCircle2 },
        { type: "DONATION", message: "Received ₹5000 donation from Sneha K.", time: "1h ago", icon: DollarSign },
        { type: "RESOURCE", message: "New stock of 50 Food Packets added", time: "2h ago", icon: Warehouse }
      ],
      donationTrend: [
        { name: 'Oct', amount: 4500 },
        { name: 'Nov', amount: 3200 },
        { name: 'Dec', amount: 5800 },
        { name: 'Jan', amount: 4100 },
        { name: 'Feb', amount: 7200 },
        { name: 'Mar', amount: 32000 }
      ],
      resourceDistribution: [
        { name: 'Food', value: 400 },
        { name: 'Medicine', value: 300 },
        { name: 'Blankets', value: 300 },
        { name: 'Kits', value: 200 },
      ]
    };

    setTimeout(() => {
      setData(mockData);
      setLoading(false);
    }, 1000);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="animate-pulse flex flex-col items-center">
          <PawPrint className="w-12 h-12 text-blue-500 mb-4 animate-bounce" />
          <p className="text-gray-500 font-medium tracking-wide">Initializing Command Center...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-6 lg:p-10 font-sans text-gray-900">
      {/* 1. Header Section */}
      <header className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <PawPrint className="text-blue-600 w-6 h-6" />
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">{data.ngo.name} Dashboard</h1>
          </div>
          <p className="text-gray-500 flex items-center gap-2 text-sm">
            <Clock className="w-4 h-4" /> 
            Last updated: {lastUpdated} • Mission Control center
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <button className="relative p-2 bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all group">
            <Bell className="w-5 h-5 text-gray-600 group-hover:text-blue-600" />
            {data.notifications.unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center border-2 border-white font-bold">
                {data.notifications.unreadCount}
              </span>
            )}
          </button>
          <div className="h-8 w-[1px] bg-gray-200 mx-2 hidden md:block"></div>
          <button className="flex items-center gap-3 bg-white p-1.5 pr-4 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all">
            <div className="bg-blue-100 w-8 h-8 rounded-lg flex items-center justify-center text-blue-600 font-bold">
              {data.ngo.name[0]}
            </div>
            <span className="font-medium text-sm text-gray-700 hidden sm:inline">NGO Administrator</span>
          </button>
        </div>
      </header>

      {/* 2. Welcome Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl p-8 mb-8 text-white shadow-xl shadow-blue-200/50">
        <div className="relative z-10 max-w-2xl">
          <h2 className="text-3xl font-bold mb-3">Welcome back, Team {data.ngo.name.split(' ')[0]}!</h2>
          <p className="text-blue-50 opacity-90 text-lg mb-6 leading-relaxed">
            You've resolved <span className="font-bold underline">18 cases</span> this month. 
            There are currently <span className="font-bold underline">{data.summary.urgentCases} critical alerts</span> that need your immediate attention.
          </p>
          <button className="bg-white text-blue-700 px-6 py-2.5 rounded-xl font-bold text-sm shadow-lg hover:bg-blue-50 transition-colors flex items-center gap-2">
            View Urgent Tasks <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        {/* Abstract background element */}
        <div className="absolute top-[-20%] right-[-10%] opacity-10">
          <PawPrint size={400} strokeWidth={0.5} />
        </div>
      </div>

      {/* 3. KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-6 gap-4 mb-8">
        {[
          { label: "Active Cases", val: data.summary.activeCases, icon: LifeBuoy, color: "blue" },
          { label: "Urgent Alerts", val: data.summary.urgentCases, icon: ShieldAlert, color: "red" },
          { label: "Volunteers", val: data.summary.volunteersAvailable, icon: Users, color: "green" },
          { label: "Donations (₹)", val: data.summary.monthlyDonations.toLocaleString(), icon: DollarSign, color: "amber" },
          { label: "Resolved Month", val: data.summary.resolvedThisMonth, icon: CheckCircle2, color: "indigo" },
          { label: "Low Stock", val: data.summary.lowStockAlerts, icon: Warehouse, color: "rose" }
        ].map((kpi, idx) => (
          <div key={idx} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 hover:border-blue-200 transition-colors">
            <div className={`p-2 rounded-lg bg-${kpi.color}-50 text-${kpi.color}-600 inline-block mb-3`}>
              <kpi.icon className="w-5 h-5" />
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1">{kpi.val}</div>
            <div className="text-gray-500 text-xs font-semibold uppercase tracking-wider">{kpi.label}</div>
          </div>
        ))}
      </div>

      {/* 4. Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 mb-8">
        {/* Urgent Rescue Cases (Left/Middle) */}
        <div className="xl:col-span-2 bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <LifeBuoy className="w-6 h-6 text-red-500" />
              Critical Rescue Cases
            </h3>
            <button className="text-sm font-semibold text-blue-600 hover:text-blue-700">View all cases</button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-gray-400 text-xs font-bold uppercase tracking-widest border-b border-gray-50">
                  <th className="pb-4">Case Details</th>
                  <th className="pb-4">Severity</th>
                  <th className="pb-4">Status</th>
                  <th className="pb-4">Location</th>
                  <th className="pb-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {data.urgentCases.map((c) => (
                  <tr key={c.id} className="group hover:bg-gray-50/50 transition-colors">
                    <td className="py-4">
                      <div className="flex items-center gap-3">
                        <div className="bg-gray-100 p-2 rounded-lg">
                          <PawPrint className="w-5 h-5 text-gray-500" />
                        </div>
                        <div>
                          <div className="font-bold text-gray-900">{c.species} {c.category}</div>
                          <div className="text-[10px] text-gray-400 font-medium tracking-tight">ID: #{c.id} • {c.time}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4">
                      <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${
                        c.severity === 'Critical' ? 'bg-red-100 text-red-600' : 
                        c.severity === 'High' ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'
                      }`}>
                        {c.severity}
                      </span>
                    </td>
                    <td className="py-4">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-600 uppercase tracking-tighter">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                        {c.status}
                      </div>
                    </td>
                    <td className="py-4 text-xs font-medium text-gray-500">{c.location}</td>
                    <td className="py-4 text-right">
                      <button className="p-2 bg-gray-50 rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-all">
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Today's Priorities (Right) */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-xl font-bold flex items-center gap-2 mb-6">
            <CheckCircle2 className="w-6 h-6 text-green-500" />
            Today's Priorities
          </h3>
          <div className="space-y-4">
            {data.todaysPriorities.map((p, idx) => (
              <div key={idx} className="flex gap-4 p-4 rounded-2xl bg-gray-50 border border-gray-100 hover:shadow-md transition-shadow cursor-pointer group">
                <div className={`p-3 rounded-xl ${
                  p.severity === 'Critical' ? 'bg-red-100 text-red-600' : 'bg-orange-100 text-orange-600'
                }`}>
                  <p.icon className="w-5 h-5 transition-transform group-hover:scale-110" />
                </div>
                <div>
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-widest leading-none mb-1">{p.type}</div>
                  <div className="text-sm font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">{p.message}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Actions Panel */}
          <div className="mt-8">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Quick Operations</h4>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "New Case", icon: Plus, color: "blue" },
                { label: "Assign", icon: Users, color: "indigo" },
                { label: "Resource", icon: Warehouse, color: "amber" },
                { label: "Post Update", icon: MessageSquare, color: "emerald" }
              ].map((act, i) => (
                <button key={i} className="flex flex-col items-center justify-center p-4 rounded-xl border border-gray-100 bg-white hover:border-blue-200 hover:shadow-sm transition-all">
                  <act.icon className={`w-5 h-5 text-${act.color}-500 mb-2`} />
                  <span className="text-xs font-bold text-gray-600">{act.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 5. Analytics & Activity Feed */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Donation Trends Chart */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold">Donation Growth</h3>
              <p className="text-xs text-gray-400 font-medium">Tracking financial support over 6 months</p>
            </div>
            <div className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> +14.5%
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.donationTrend}>
                <defs>
                  <linearGradient id="colorAmt" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94A3B8'}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94A3B8'}} />
                <RechartsTooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Area type="monotone" dataKey="amount" stroke="#3B82F6" strokeWidth={3} fillOpacity={1} fill="url(#colorAmt)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity Feed */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold">Live Activity Feed</h3>
            <button className="text-xs font-bold text-blue-600">View History</button>
          </div>
          <div className="space-y-6">
            {data.activityFeed.map((act, i) => (
              <div key={i} className="flex gap-4 relative">
                {/* Connector line */}
                {i !== data.activityFeed.length - 1 && (
                  <div className="absolute left-6 top-10 bottom-[-1.5rem] w-[1px] bg-gray-100"></div>
                )}
                <div className="bg-blue-50 text-blue-600 p-3 rounded-xl z-10 shrink-0">
                  <act.icon className="w-5 h-5" />
                </div>
                <div className="pt-1">
                  <p className="text-sm font-bold text-gray-800 mb-0.5">{act.message}</p>
                  <div className="flex items-center gap-2 text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                    <span>{act.type}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {act.time}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {/* Floating Action Button (Optional secondary) */}
      <button className="fixed bottom-8 right-8 bg-blue-600 text-white p-4 rounded-full shadow-2xl shadow-blue-400 hover:scale-110 transition-transform active:scale-95 group">
        <Plus className="w-6 h-6 group-hover:rotate-90 transition-transform" />
      </button>

      {/* Aesthetic Accents */}
      <div className="mt-12 text-center opacity-40">
        <Heart className="w-5 h-5 text-gray-400 inline-block mr-2" />
        <span className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em]">PawCare Rescue Control Panel • Est. 2024</span>
      </div>
    </div>
  );
};

export default NgoDashboard;
