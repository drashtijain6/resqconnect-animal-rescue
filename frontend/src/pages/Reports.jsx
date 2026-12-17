import React from 'react';
import { FileText, Download, Filter, Calendar } from 'lucide-react';
import NgoLayout from '../components/layout/NgoLayout';

const Reports = () => {
    return (
        <NgoLayout>
            <div className="p-8 bg-[#F8FAFC] min-h-screen">
                <div className="mb-8 flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-black text-gray-900">Operational Reports</h1>
                        <p className="text-gray-500 font-medium">Generate and export mission data</p>
                    </div>
                    <button className="bg-blue-600 text-white px-6 py-2.5 rounded-xl font-bold text-sm shadow-xl shadow-blue-200 flex items-center gap-2">
                        <Download className="w-4 h-4" /> Export All Data
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {[
                        { title: "Rescue Efficiency", desc: "Monthly breakdown of rescue response times.", icon: FileText },
                        { title: "Donation Growth", desc: "Financial trends and contributor demographics.", icon: FileText },
                        { title: "Volunteer Impact", desc: "Hours logged and cases resolved per volunteer.", icon: FileText },
                        { title: "Resource Logistics", desc: "Inventory turnover and low-stock alerts.", icon: FileText }
                    ].map((r, i) => (
                        <div key={i} className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-xl transition-all group">
                             <div className="bg-blue-50 w-12 h-12 rounded-2xl flex items-center justify-center text-blue-600 mb-6 group-hover:scale-110 transition-transform">
                                <r.icon className="w-6 h-6" />
                             </div>
                             <h3 className="text-xl font-black text-gray-900 mb-2">{r.title}</h3>
                             <p className="text-gray-500 text-sm mb-6 leading-relaxed">{r.desc}</p>
                             <div className="flex gap-4">
                                <button className="flex-1 bg-gray-50 text-gray-600 py-3 rounded-xl font-bold text-xs hover:bg-gray-100 transition-colors">Preview</button>
                                <button className="flex-1 border-2 border-blue-600 text-blue-600 py-3 rounded-xl font-bold text-xs hover:bg-blue-50 transition-colors">Download PDF</button>
                             </div>
                        </div>
                    ))}
                </div>
            </div>
        </NgoLayout>
    );
};

export default Reports;
