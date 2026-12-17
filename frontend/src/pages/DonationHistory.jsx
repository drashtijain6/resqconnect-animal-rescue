import React, { useState, useEffect } from 'react';
import { DollarSign, Inbox, Search, TrendingUp, Calendar, CreditCard, User, Heart } from 'lucide-react';
import NgoLayout from '../components/layout/NgoLayout';
import { getDonations } from '../services/ngoService';
import { toast } from 'sonner';

const DonationHistory = () => {
    const [donations, setDonations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ total: 0, count: 0, avg: 0 });

    const fetchDonations = async () => {
        try {
            setLoading(true);
            const data = await getDonations();
            const list = data.donations || [];
            setDonations(list);
            
            // Calculate real-time stats
            const total = list.reduce((sum, d) => sum + parseFloat(d.amount), 0);
            setStats({
                total: total,
                count: list.length,
                avg: list.length > 0 ? (total / list.length).toFixed(2) : 0
            });
        } catch (err) {
            toast.error("Failed to fetch donation history");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDonations();
    }, []);

    return (
        <NgoLayout>
            <div className="p-6 bg-[#F8FAFC] min-h-screen">
                <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-black text-gray-900">Financial Impact</h1>
                        <p className="text-gray-500 font-medium">Tracking real-time contributions across your NGO</p>
                    </div>
                    <div className="flex gap-4">
                        <div className="bg-white p-4 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4">
                            <div className="bg-emerald-50 p-2 rounded-xl text-emerald-600">
                                <DollarSign className="w-5 h-5" />
                            </div>
                            <div>
                                <div className="text-xl font-black text-gray-900">₹{stats.total.toLocaleString()}</div>
                                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Total Raised</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Impact Metrics Row */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    {[
                        { label: "Total Contributors", val: stats.count, icon: User, color: "blue" },
                        { label: "Average Amount", val: `₹${stats.avg}`, icon: TrendingUp, color: "indigo" },
                        { label: "Recent Contributions", val: donations.slice(0, 3).length, icon: Calendar, color: "amber" }
                    ].map((m, i) => (
                        <div key={i} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center justify-between group hover:shadow-xl transition-all">
                             <div>
                                <div className="text-2xl font-black text-gray-900 mb-1">{m.val}</div>
                                <div className="text-xs font-bold text-gray-400 uppercase tracking-widest">{m.label}</div>
                             </div>
                             <div className={`p-4 rounded-2xl bg-${m.color}-50 text-${m.color}-600 group-hover:scale-110 transition-transform`}>
                                <m.icon className="w-6 h-6" />
                             </div>
                        </div>
                    ))}
                </div>

                {/* Donation Table */}
                <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-gray-100 overflow-hidden">
                    <div className="flex items-center justify-between mb-8">
                        <h3 className="text-xl font-black text-gray-900 flex items-center gap-2">
                            <Heart className="w-6 h-6 text-rose-500" />
                            Contribution Ledger
                        </h3>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input 
                                type="text" 
                                placeholder="Search by donor..." 
                                className="pl-10 pr-4 py-2 bg-gray-50 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-blue-100 border border-transparent focus:border-blue-200 transition-all"
                            />
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 border-b border-gray-50">
                                <tr>
                                    <th className="pb-5 pl-4">Donor Information</th>
                                    <th className="pb-5">Contribution Type</th>
                                    <th className="pb-5">Amount (INR)</th>
                                    <th className="pb-5">Date & Time</th>
                                    <th className="pb-5">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {loading ? (
                                    [1, 2, 3].map(i => (
                                        <tr key={i} className="animate-pulse">
                                            <td colSpan="5" className="py-6 h-20 bg-gray-50 rounded-xl mb-2"></td>
                                        </tr>
                                    ))
                                ) : donations.length > 0 ? (
                                    donations.map((d) => (
                                        <tr key={d.id} className="group hover:bg-gray-50/80 transition-all">
                                            <td className="py-6 pl-4">
                                                <div className="flex items-center gap-4">
                                                    <div className="bg-gray-100 w-10 h-10 rounded-xl flex items-center justify-center font-bold text-gray-600">
                                                        {d.donor_name ? d.donor_name[0] : 'A'}
                                                    </div>
                                                    <div>
                                                        <div className="font-bold text-gray-900">{d.donor_name || "Anonymous Donor"}</div>
                                                        <div className="text-[10px] text-gray-400 font-black uppercase tracking-widest">{d.donor_email || "contact@resq.org"}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-6">
                                                <div className="flex items-center gap-2 text-xs font-bold text-gray-600">
                                                    <CreditCard className="w-4 h-4 text-blue-500" />
                                                    {d.donation_type}
                                                </div>
                                            </td>
                                            <td className="py-6">
                                                <span className="font-black text-gray-900">₹{parseFloat(d.amount).toLocaleString()}</span>
                                            </td>
                                            <td className="py-6 text-xs font-bold text-gray-500">
                                                {new Date(d.date).toLocaleString()}
                                            </td>
                                            <td className="py-6">
                                                <span className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${
                                                    d.status === 'Completed' ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'
                                                }`}>
                                                    {d.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="5" className="py-20 text-center">
                                            <Inbox className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                                            <p className="text-gray-400 font-bold uppercase tracking-widest text-sm">No donation data found in system ledger</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </NgoLayout>
    );
};

export default DonationHistory;
