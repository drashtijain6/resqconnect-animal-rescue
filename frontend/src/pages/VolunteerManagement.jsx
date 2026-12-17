import React, { useState, useEffect } from 'react';
import { Users, CheckCircle, XCircle, Search, Mail, Phone, Calendar } from 'lucide-react';
import NgoLayout from '../components/layout/NgoLayout';
import { getVolunteers, updateVolunteerStatus } from '../services/ngoService';
import { toast } from 'sonner';

const VolunteerManagement = () => {
    const [volunteers, setVolunteers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('All');

    const fetchVolunteers = async () => {
        try {
            setLoading(true);
            const data = await getVolunteers();
            setVolunteers(data.volunteers || []);
        } catch (err) {
            toast.error("Failed to fetch volunteers");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchVolunteers();
    }, []);

    const handleStatusUpdate = async (id, newStatus) => {
        try {
            await updateVolunteerStatus(id, newStatus);
            toast.success(`Volunteer ${newStatus.toLowerCase()} successfully`);
            fetchVolunteers(); // Refresh list
        } catch (err) {
            toast.error("Failed to update status");
        }
    };

    const filteredVolunteers = volunteers.filter(v => 
        filter === 'All' ? true : v.status === filter
    );

    return (
        <NgoLayout>
            <div className="p-6 bg-[#F8FAFC] min-h-screen">
                <div className="mb-8">
                    <h1 className="text-3xl font-black text-gray-900">Volunteer Fleet</h1>
                    <p className="text-gray-500 font-medium">Manage and approve your rescue workforce</p>
                </div>

                {/* Filters */}
                <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                    {['All', 'Pending', 'Approved', 'Active', 'Inactive'].map(f => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                                filter === f ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'bg-white text-gray-500 border border-gray-100 hover:bg-gray-50'
                            }`}
                        >
                            {f}
                        </button>
                    ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {loading ? (
                        [1, 2, 3].map(i => (
                            <div key={i} className="bg-white h-48 rounded-3xl animate-pulse border border-gray-100"></div>
                        ))
                    ) : filteredVolunteers.length > 0 ? (
                        filteredVolunteers.map(v => (
                            <div key={v.id} className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 hover:shadow-xl transition-all group">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 font-bold text-xl">
                                            {v.full_name[0]}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-gray-900">{v.full_name}</h3>
                                            <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md ${
                                                v.status === 'Pending' ? 'bg-amber-100 text-amber-600' : 
                                                v.status === 'Approved' ? 'bg-emerald-100 text-emerald-600' : 'bg-blue-100 text-blue-600'
                                            }`}>
                                                {v.status}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-3 mb-6">
                                    <div className="flex items-center gap-3 text-sm text-gray-500 font-medium">
                                        <Mail className="w-4 h-4 text-gray-400" /> {v.email}
                                    </div>
                                    <div className="flex items-center gap-3 text-sm text-gray-500 font-medium">
                                        <Phone className="w-4 h-4 text-gray-400" /> {v.phone || "Not provided"}
                                    </div>
                                    <div className="flex items-center gap-3 text-sm text-gray-500 font-medium">
                                        <Calendar className="w-4 h-4 text-gray-400" /> Joined {new Date(v.created_at).toLocaleDateString()}
                                    </div>
                                </div>

                                <div className="flex gap-2 pt-4 border-t border-gray-50">
                                    {v.status === 'Pending' && (
                                        <>
                                            <button 
                                                onClick={() => handleStatusUpdate(v.id, 'Approved')}
                                                className="flex-1 bg-emerald-600 text-white py-2 rounded-xl text-xs font-bold hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2"
                                            >
                                                <CheckCircle className="w-4 h-4" /> Approve
                                            </button>
                                            <button 
                                                onClick={() => handleStatusUpdate(v.id, 'Inactive')}
                                                className="flex-1 bg-gray-100 text-gray-600 py-2 rounded-xl text-xs font-bold hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
                                            >
                                                <XCircle className="w-4 h-4" /> Decline
                                            </button>
                                        </>
                                    )}
                                    {v.status === 'Approved' && (
                                        <button 
                                            onClick={() => handleStatusUpdate(v.id, 'Active')}
                                            className="w-full bg-blue-600 text-white py-2 rounded-xl text-xs font-bold hover:bg-blue-700 transition-colors"
                                        >
                                            Mark as Active
                                        </button>
                                    )}
                                    {(v.status === 'Active' || v.status === 'Inactive') && (
                                        <button 
                                            className="w-full bg-gray-50 text-gray-400 py-2 rounded-xl text-xs font-bold cursor-not-allowed"
                                        >
                                            Manage Account
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="col-span-full">
                            <div className="bg-white rounded-[2rem] p-12 text-center border-2 border-dashed border-gray-100">
                                <Users className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                                <p className="text-gray-400 font-bold uppercase tracking-widest text-sm">No volunteers found in this category</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </NgoLayout>
    );
};

export default VolunteerManagement;
