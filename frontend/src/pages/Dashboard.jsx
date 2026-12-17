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
import NgoLayout from '../components/layout/NgoLayout';
import { getDashboardSummary } from '../services/ngoService';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(new Date().toLocaleTimeString());

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await getDashboardSummary();
      if (response.status === 'success') {
        setData(response.data);
        setLastUpdated(new Date().toLocaleTimeString());
      }
    } catch (err) {
      console.error("Dashboard Fetch Error:", err);
      setError(err.message || "Failed to sync mission control data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="animate-pulse flex flex-col items-center">
          <PawPrint className="w-12 h-12 text-blue-500 mb-4 animate-bounce" />
          <p className="text-gray-500 font-medium tracking-wide text-lg">Initializing High-Fidelity Command Center...</p>
        </div>
      </div>
    );
  }

  return (
    <NgoLayout>
      <div className="min-h-screen bg-[#F8FAFC] p-4 lg:p-8 font-sans text-gray-900">
        {/* 1. Header Section */}
        <header className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="bg-blue-600 p-2 rounded-xl text-white shadow-lg shadow-blue-200">
                <PawPrint className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-black tracking-tight text-gray-900 leading-none">{data.ngo.name}</h1>
                <p className="text-xs font-bold text-blue-600 uppercase tracking-[0.2em] mt-1">Operational Command Center</p>
              </div>
            </div>
            <p className="text-gray-500 flex items-center gap-2 text-xs font-medium mt-3 bg-white px-3 py-1 rounded-full border border-gray-100 w-fit">
              <Clock className="w-3 h-3" /> 
              Last refreshed: {lastUpdated}
            </p>
          </div>
          
          <div className="flex items-center gap-4">
            <button className="relative p-3 bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all group active:scale-95">
              <Bell className="w-5 h-5 text-gray-600 group-hover:text-blue-600" />
              {data.notifications.unreadCount > 0 && (
                <span className="absolute top-2 right-2 bg-red-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center border-2 border-white font-bold animate-bounce">
                  {data.notifications.unreadCount}
                </span>
              )}
            </button>
            <div className="h-10 w-[1px] bg-gray-200 mx-1 hidden md:block"></div>
            <button className="flex items-center gap-3 bg-white p-2 pr-4 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all active:scale-95">
              <div className="bg-gradient-to-br from-blue-500 to-indigo-600 w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold shadow-md shadow-blue-100">
                {data.ngo.name[0]}
              </div>
              <div className="text-left hidden sm:block">
                <div className="font-bold text-sm text-gray-900">NGO Administrator</div>
                <div className="text-[10px] font-bold text-gray-400 uppercase">Verified Account</div>
              </div>
            </button>
          </div>
        </header>

        {/* 2. Welcome Banner */}
        <div className="relative overflow-hidden bg-gradient-to-br from-gray-900 via-blue-900 to-indigo-900 rounded-[2.5rem] p-10 mb-10 text-white shadow-2xl shadow-blue-900/20 group">
          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/20 text-xs font-bold uppercase tracking-widest mb-6">
              <Activity className="w-3 h-3 text-green-400" /> Live Operations
            </div>
            <h2 className="text-4xl font-black mb-4 leading-tight">Welcome back, Team {data.ngo.name.split(' ')[0]}!</h2>
            <p className="text-blue-100/80 text-lg mb-8 leading-relaxed max-w-xl">
              Your impact is growing. You've resolved <span className="text-white font-black underline decoration-blue-400 decoration-2">{data.summary.resolvedThisMonth} cases</span> this month. 
              Efficiency is up <span className="text-green-400 font-bold">12%</span> from last week.
            </p>
            <div className="flex flex-wrap gap-4">
              <button className="bg-blue-600 text-white px-8 py-3.5 rounded-2xl font-black text-sm shadow-xl shadow-blue-600/40 hover:bg-blue-500 hover:-translate-y-1 transition-all flex items-center gap-3 active:scale-95">
                Dispatch Team <ArrowRight className="w-4 h-4" />
              </button>
              <button className="bg-white/10 backdrop-blur-md text-white border border-white/20 px-8 py-3.5 rounded-2xl font-bold text-sm hover:bg-white/20 transition-all active:scale-95">
                View Reports
              </button>
            </div>
          </div>
          {/* Abstract aesthetic element */}
          <div className="absolute top-[-20%] right-[-10%] opacity-[0.03] group-hover:opacity-[0.05] transition-opacity duration-700">
            <PawPrint size={600} strokeWidth={0.5} />
          </div>
          <div className="absolute bottom-10 right-10 flex gap-2">
            {[1, 2, 3].map(i => <div key={i} className="w-2 h-2 rounded-full bg-white/20"></div>)}
          </div>
        </div>

        {/* 3. KPI Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-10">
          {[
            { label: "Active Rescues", val: data.summary.activeCases, icon: LifeBuoy, color: "blue", trend: "+4 this week" },
            { label: "Critical Alerts", val: data.summary.urgentCases, icon: ShieldAlert, color: "rose", trend: "Admin attention" },
            { label: "Monthly Impact", val: data.summary.monthlyDonations.toLocaleString(), icon: DollarSign, color: "emerald", trend: "+15% vs month avg" },
            { label: "Fleet Status", val: data.summary.volunteersAvailable, icon: Users, color: "indigo", trend: "12 units ready" }
          ].map((kpi, idx) => (
            <div key={idx} className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 hover:shadow-xl hover:border-blue-100 transition-all group overflow-hidden relative">
              <div className={`absolute top-0 right-0 w-24 h-24 bg-${kpi.color}-50 rounded-bl-[4rem] -mr-10 -mt-10 opacity-50 group-hover:scale-150 transition-transform duration-500`}></div>
              
              <div className="relative z-10">
                <div className={`p-3 rounded-2xl bg-${kpi.color}-50 text-${kpi.color}-600 inline-block mb-4 shadow-sm border border-${kpi.color}-100`}>
                  <kpi.icon className="w-6 h-6" />
                </div>
                <div className="text-3xl font-black text-gray-900 mb-1">{kpi.val}</div>
                <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">{kpi.label}</div>
                <div className={`text-[10px] font-bold text-${kpi.color}-600 flex items-center gap-1 bg-${kpi.color}-50 w-fit px-2 py-0.5 rounded-full`}>
                  <TrendingUp className="w-3 h-3" /> {kpi.trend}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 4. Operations Hub */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 mb-10">
          {/* Main Table Panel */}
          <div className="xl:col-span-2 bg-white rounded-[2.5rem] p-8 shadow-sm border border-gray-100 overflow-hidden">
            <div className="flex flex-col sm:flex-row items-center justify-between mb-8 gap-4">
              <div className="flex items-center gap-3">
                <div className="bg-rose-50 p-3 rounded-2xl text-rose-500">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-gray-900">Urgent Field Cases</h3>
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">Immediate response required</p>
                </div>
              </div>
              <button className="text-xs font-black text-blue-600 bg-blue-50 px-4 py-2 rounded-xl hover:bg-blue-600 hover:text-white transition-all uppercase tracking-widest border border-blue-100">
                Manage All Cases
              </button>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-gray-400 text-[10px] font-black uppercase tracking-[0.2em] border-b border-gray-50">
                    <th className="pb-5 pl-4">Rescue Subject</th>
                    <th className="pb-5">Priority Status</th>
                    <th className="pb-5">Operations</th>
                    <th className="pb-5">Location</th>
                    <th className="pb-5 text-right pr-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {data.urgentCases.map((c) => (
                    <tr key={c.id} className="group hover:bg-gray-50/80 transition-all rounded-2xl">
                      <td className="py-6 pl-4">
                        <div className="flex items-center gap-4">
                          <div className="bg-gray-100 p-3 rounded-2xl group-hover:bg-white group-hover:shadow-md transition-all">
                            <PawPrint className="w-6 h-6 text-gray-400 group-hover:text-blue-500" />
                          </div>
                          <div>
                            <div className="font-black text-gray-900">{c.species} <span className="text-gray-400 text-xs font-bold uppercase ml-2 px-2 py-0.5 bg-gray-50 rounded-md">#{c.id}</span></div>
                            <div className="text-[10px] text-gray-400 font-black uppercase tracking-widest mt-1 flex items-center gap-2">
                               <span className="text-blue-500">{c.category}</span>
                               <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                               {c.time}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-6">
                        <span className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-sm ${
                          c.severity === 'Critical' ? 'bg-rose-100 text-rose-600 border border-rose-200' : 
                          c.severity === 'High' ? 'bg-orange-100 text-orange-600 border border-orange-200' : 'bg-blue-100 text-blue-600 border border-blue-200'
                        }`}>
                          {c.severity}
                        </span>
                      </td>
                      <td className="py-6">
                        <div className="flex items-center gap-2 text-xs font-black text-gray-600 uppercase tracking-tighter">
                          <div className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse shadow-[0_0_8px_rgba(59,130,246,0.5)]"></div>
                          {c.status}
                        </div>
                      </td>
                      <td className="py-6 text-xs font-bold text-gray-500">{c.location}</td>
                      <td className="py-6 text-right pr-4">
                        <button className="p-3 bg-gray-50 rounded-2xl hover:bg-blue-600 hover:text-white transition-all shadow-sm active:scale-90">
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Sidebar Area */}
          <div className="space-y-8">
            {/* Quick Actions */}
            <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-gray-100">
              <h3 className="text-xl font-black mb-6 flex items-center gap-2">
                <Activity className="w-6 h-6 text-blue-600" /> Dispatch Center
              </h3>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: "New Rescue", icon: Plus, color: "blue" },
                  { label: "Call Backup", icon: Users, color: "indigo" },
                  { label: "Supplies", icon: Warehouse, color: "amber" },
                  { label: "Team Sync", icon: MessageSquare, color: "emerald" }
                ].map((act, i) => (
                  <button key={i} className="flex flex-col items-center justify-center p-5 rounded-3xl border-2 border-transparent bg-gray-50 hover:bg-white hover:border-blue-100 hover:shadow-xl transition-all group active:scale-95">
                    <div className={`p-3 rounded-2xl bg-white shadow-sm mb-3 group-hover:scale-110 transition-transform text-${act.color}-500`}>
                      <act.icon className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest group-hover:text-blue-600 transition-colors text-center">{act.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Smart Feed Snippet */}
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[2.5rem] p-8 text-white shadow-xl shadow-blue-200">
              <h4 className="text-lg font-black mb-4 flex items-center gap-2">
                <Clock className="w-6 h-6" /> Operations Feed
              </h4>
              <div className="space-y-6">
                {data.activityFeed.slice(0, 3).map((act, i) => (
                  <div key={i} className="flex gap-4">
                     <div className="bg-white/20 p-2 rounded-xl h-fit">
                       <act.icon className="w-4 h-4" />
                     </div>
                     <div>
                       <p className="text-xs font-bold leading-relaxed">{act.message}</p>
                       <p className="text-[10px] font-black text-white/50 uppercase mt-1 tracking-widest">{act.time}</p>
                     </div>
                  </div>
                ))}
              </div>
              <button className="w-full mt-8 bg-white/10 hover:bg-white/20 border border-white/20 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all active:scale-95">
                Full Activity History
              </button>
            </div>
          </div>
        </div>

        {/* 5. Analytics Row */}
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-8">
           {/* Growth Chart */}
           <div className="xl:col-span-3 bg-white rounded-[2.5rem] p-8 shadow-sm border border-gray-100 overflow-hidden relative">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-xl font-black text-gray-900">Donation Trajectory</h3>
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">Performance over 6 months</p>
                </div>
                <div className="bg-emerald-50 text-emerald-600 px-4 py-2 rounded-2xl text-xs font-black flex items-center gap-2 border border-emerald-100">
                  <TrendingUp className="w-4 h-4" /> +14.5%
                </div>
              </div>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.donationTrend}>
                    <defs>
                      <linearGradient id="colorAmt" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94A3B8', fontWeight: 800}} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94A3B8', fontWeight: 800}} />
                    <RechartsTooltip 
                      contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '16px' }}
                    />
                    <Area type="monotone" dataKey="amount" stroke="#3B82F6" strokeWidth={5} fillOpacity={1} fill="url(#colorAmt)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
           </div>

           {/* Metrics Distribution */}
           <div className="xl:col-span-2 bg-white rounded-[2.5rem] p-8 shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center">
              <h3 className="text-xl font-black text-gray-900 mb-2">Resource Allocation</h3>
              <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mb-8">Active inventory usage</p>
              
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.resourceDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={8}
                      dataKey="value"
                      stroke="none"
                    >
                      {data.resourceDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} cornerRadius={10} />
                      ))}
                    </Pie>
                    <RechartsTooltip 
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              
              <div className="flex flex-wrap justify-center gap-6 mt-6">
                {data.resourceDistribution.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                    <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">{item.name}</span>
                  </div>
                ))}
              </div>
           </div>
        </div>

        {/* Floating dispatch button for aesthetic/utility */}
        <button className="fixed bottom-10 right-10 bg-blue-600 text-white p-5 rounded-3xl shadow-2xl shadow-blue-400 hover:scale-110 active:scale-95 transition-all group z-50">
          <Plus className="w-8 h-8 group-hover:rotate-90 transition-transform" />
          <span className="absolute right-full mr-4 top-1/2 -translate-y-1/2 bg-gray-900 text-white text-[10px] font-black uppercase tracking-widest py-2 px-4 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-xl">New Rescue Dispatch</span>
        </button>

        {/* Footer Polish */}
        <div className="mt-20 text-center relative">
          <div className="absolute top-1/2 left-0 right-0 h-[1px] bg-gray-100 -z-10"></div>
          <div className="bg-[#F8FAFC] px-6 inline-flex items-center gap-3">
             <Heart className="w-5 h-5 text-rose-300" />
             <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.4em]">ResQConnect Core Operations • Mission Ready</span>
          </div>
        </div>
      </div>
    </NgoLayout>
  );
};

export default Dashboard;