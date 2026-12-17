import React, { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { 
  ArrowLeft, MapPin, Clock, Phone, AlertCircle, Heart, User, CheckCircle2,
  Calendar, Info, AlertTriangle, ShieldAlert, BadgeInfo
} from 'lucide-react';
import { toast } from 'sonner';
import { getRescueWithMedia, updateCaseStatus } from '../../services/volunteerDashboard.service';
import StatusBadge from '../ui/status-badge';

const VolunteerRescueDetails = ({ rescueId, onBack, onStatusUpdated }) => {
  const [rescue, setRescue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enlargedImage, setEnlargedImage] = useState(null);
  const [showCompletionForm, setShowCompletionForm] = useState(false);
  const [submittingCompletion, setSubmittingCompletion] = useState(false);
  const [completionData, setCompletionData] = useState({
    successful: 'yes',
    finalCondition: '',
    shelterName: '',
    remarks: ''
  });

  const loadDetails = async () => {
    try {
      setLoading(true);
      const res = await getRescueWithMedia(rescueId);
      setRescue(res.data.rescue);
    } catch (err) {
      console.error("Error loading rescue details:", err);
      toast.error("Failed to load rescue details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (rescueId) {
      loadDetails();
    }
  }, [rescueId]);

  const handleUpdateStatus = async (status, completionPayload = null) => {
    try {
      if (status === 'Resolved' && !completionPayload) {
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
      toast.success(`Rescue status updated to ${status}`);
      setShowCompletionForm(false);
      await loadDetails();
      if (onStatusUpdated) onStatusUpdated();
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update rescue status');
    } finally {
      setSubmittingCompletion(false);
    }
  };

  const getSeverityColor = (severity) => {
    const colors = {
      'Critical': 'text-red-700 bg-red-100 border-red-200',
      'High': 'text-orange-700 bg-orange-100 border-orange-200',
      'Medium': 'text-yellow-700 bg-yellow-100 border-yellow-200',
      'Low': 'text-green-700 bg-green-100 border-green-200'
    };
    return colors[severity] || 'text-gray-700 bg-gray-100 border-gray-200';
  };

  if (loading) {
    return (
      <div className="py-12 text-center">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-slate-600">Loading rescue details...</p>
      </div>
    );
  }

  if (!rescue) {
    return (
      <div className="py-12 text-center">
        <AlertTriangle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
        <h3 className="text-lg font-bold text-slate-800">Rescue Case Not Found</h3>
        <Button onClick={onBack} className="mt-4">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
        </Button>
      </div>
    );
  }

  // Find images in rescue media
  const rescuePhotos = rescue.RescueMedia?.filter(m => m.media_url) || [];

  return (
    <div className="space-y-6">
      {/* HEADER ROW */}
      <div className="flex items-center justify-between border-b pb-4">
        <div className="flex items-center space-x-3">
          <Button variant="ghost" size="sm" onClick={onBack} className="p-0 h-8 w-8 rounded-full hover:bg-slate-100">
            <ArrowLeft className="h-5 w-5 text-slate-700" />
          </Button>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
              Rescue Detail #{rescue.id} 
              <StatusBadge status={rescue.status} />
            </h1>
            <p className="text-sm text-slate-500">Reported on {new Date(rescue.created_at).toLocaleDateString()}</p>
          </div>
        </div>

        {/* STATUS QUICK ACTIONS */}
        <div className="flex space-x-2">
          {rescue.status === 'Assigned' && (
            <Button
              onClick={() => handleUpdateStatus('In Progress')}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-sm transition-all"
            >
              Start Rescue (On The Way)
            </Button>
          )}
          {rescue.status === 'In Progress' && (
            <Button
              onClick={() => handleUpdateStatus('Reached')}
              className="bg-yellow-600 hover:bg-yellow-700 text-white font-medium shadow-sm transition-all"
            >
              Mark Reached Location
            </Button>
          )}
          {rescue.status === 'Reached' && (
            <Button
              onClick={() => handleUpdateStatus('Secured')}
              className="bg-purple-600 hover:bg-purple-700 text-white font-medium shadow-sm transition-all"
            >
              Mark Animal Secured
            </Button>
          )}
          {rescue.status === 'Secured' && (
            <Button
              onClick={() => handleUpdateStatus('Resolved')}
              className="bg-green-600 hover:bg-green-700 text-white font-medium shadow-sm transition-all"
            >
              Complete Rescue (Resolve)
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT COLUMN: Animal Details, Rescue Details, Citizen Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* ANIMAL INFORMATION */}
          <Card className="border border-slate-100 shadow-sm overflow-hidden">
            <CardHeader className="bg-slate-50 border-b border-slate-100 py-3">
              <CardTitle className="text-base font-bold text-slate-800 flex items-center gap-2">
                <Heart className="h-5 w-5 text-red-500 fill-red-500" /> Animal Information
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 grid grid-cols-2 md:grid-cols-3 gap-4">
              <div>
                <span className="text-xs text-slate-400 block uppercase font-bold tracking-wider">Animal Type</span>
                <span className="text-base font-semibold text-slate-800">{rescue.species || 'Unknown'}</span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block uppercase font-bold tracking-wider">Breed</span>
                <span className="text-base font-semibold text-slate-800">{rescue.breed || 'Mixed Breed/Unknown'}</span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block uppercase font-bold tracking-wider">Color</span>
                <span className="text-base font-semibold text-slate-800">{rescue.color || 'Unknown'}</span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block uppercase font-bold tracking-wider">Approx. Age</span>
                <span className="text-base font-semibold text-slate-800">{rescue.approximate_age || 'Unknown'}</span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block uppercase font-bold tracking-wider">Condition</span>
                <span className="text-base font-semibold text-slate-800">{rescue.category || 'Injured'}</span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block uppercase font-bold tracking-wider">Severity</span>
                <span className={`inline-flex px-2 py-0.5 mt-0.5 rounded-full text-xs font-semibold border ${getSeverityColor(rescue.severity)}`}>
                  {rescue.severity}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* RESCUE DETAIL DESCRIPTION */}
          <Card className="border border-slate-100 shadow-sm">
            <CardHeader className="bg-slate-50 border-b border-slate-100 py-3">
              <CardTitle className="text-base font-bold text-slate-800 flex items-center gap-2">
                <Info className="h-5 w-5 text-blue-500" /> Rescue Details
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div>
                <span className="text-xs text-slate-400 block uppercase font-bold tracking-wider mb-1">Description</span>
                <p className="text-slate-700 bg-slate-50 border border-slate-100 rounded-lg p-3 whitespace-pre-line text-sm">
                  {rescue.description}
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-start space-x-2">
                  <MapPin className="h-5 w-5 text-slate-400 mt-0.5" />
                  <div>
                    <span className="text-xs text-slate-400 block uppercase font-bold tracking-wider">Location Address</span>
                    <span className="text-sm font-medium text-slate-800">{rescue.location_address}</span>
                  </div>
                </div>
                <div className="flex items-start space-x-2">
                  <Clock className="h-5 w-5 text-slate-400 mt-0.5" />
                  <div>
                    <span className="text-xs text-slate-400 block uppercase font-bold tracking-wider">Report Date/Time</span>
                    <span className="text-sm font-medium text-slate-800">
                      {new Date(rescue.created_at).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* CITIZEN INFORMATION */}
          <Card className="border border-slate-100 shadow-sm">
            <CardHeader className="bg-slate-50 border-b border-slate-100 py-3">
              <CardTitle className="text-base font-bold text-slate-800 flex items-center gap-2">
                <User className="h-5 w-5 text-green-500" /> Reporter Information (Citizen)
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <span className="text-xs text-slate-400 block uppercase font-bold tracking-wider">Name</span>
                <span className="text-base font-semibold text-slate-800">{rescue.reporter?.full_name || 'Anonymous Citizen'}</span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block uppercase font-bold tracking-wider">Phone</span>
                {rescue.reporter?.phone ? (
                  <a href={`tel:${rescue.reporter.phone}`} className="text-base font-semibold text-blue-600 hover:underline flex items-center gap-1 mt-0.5">
                    <Phone className="h-4 w-4" /> {rescue.reporter.phone}
                  </a>
                ) : (
                  <span className="text-base font-semibold text-slate-500">Not Provided</span>
                )}
              </div>
              <div>
                <span className="text-xs text-slate-400 block uppercase font-bold tracking-wider">Email</span>
                <span className="text-sm font-semibold text-slate-800">{rescue.reporter?.email || 'Not Provided'}</span>
              </div>
            </CardContent>
          </Card>

          {/* PHOTOS GALLERY */}
          <Card className="border border-slate-100 shadow-sm">
            <CardHeader className="bg-slate-50 border-b border-slate-100 py-3">
              <CardTitle className="text-base font-bold text-slate-800 flex items-center gap-2">
                📷 Citizen Uploaded Images ({rescuePhotos.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              {rescuePhotos.length === 0 ? (
                <p className="text-slate-400 text-sm italic">No images uploaded for this report.</p>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {rescuePhotos.map((photo) => (
                    <div 
                      key={photo.id} 
                      className="group relative h-28 border border-slate-150 rounded-lg overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
                      onClick={() => setEnlargedImage(photo.media_url)}
                    >
                      <img 
                        src={photo.media_url.startsWith('http') ? photo.media_url : `http://localhost:5000${photo.media_url}`} 
                        alt="Rescue detail" 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                        onError={(e) => {
                          // fallback in case of local server path
                          if (!e.target.src.includes('http://localhost:5000')) {
                            e.target.src = `http://localhost:5000${photo.media_url}`;
                          }
                        }}
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                        <span className="text-white text-xs font-bold bg-black/60 px-2 py-1 rounded">View Larger</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* RIGHT COLUMN: Rescue Timeline, Completion Details */}
        <div className="space-y-6">
          {/* RESCUE TIMELINE */}
          <Card className="border border-slate-100 shadow-sm">
            <CardHeader className="bg-slate-50 border-b border-slate-100 py-3">
              <CardTitle className="text-base font-bold text-slate-800 flex items-center gap-2">
                <Clock className="h-5 w-5 text-indigo-500" /> Mission Timeline
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="relative border-l-2 border-slate-150 pl-4 ml-2 space-y-5">
                {/* 1. Reported */}
                <div className="relative">
                  <div className="absolute -left-[25px] top-1.5 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                  <span className="text-xs font-semibold text-slate-400 block">Report Created</span>
                  <span className="text-sm font-bold text-slate-800">Report Submitted</span>
                  <span className="text-xs text-slate-500 block">{new Date(rescue.created_at).toLocaleString()}</span>
                </div>

                {/* Timelines from Database */}
                {rescue.timelines && rescue.timelines.length > 0 ? (
                  rescue.timelines.map((log) => (
                    <div key={log.id} className="relative">
                      <div className="absolute -left-[25px] top-1.5 w-3 h-3 bg-blue-500 border-2 border-white rounded-full"></div>
                      <span className="text-xs font-semibold text-slate-400 block">Status Updated</span>
                      <span className="text-sm font-bold text-slate-800">{log.status}</span>
                      <span className="text-xs text-slate-500 block">{new Date(log.timestamp).toLocaleString()}</span>
                    </div>
                  ))
                ) : (
                  // Fallbacks based on current status if timelines table is empty
                  <>
                    {rescue.status !== 'New' && rescue.status !== 'Under Review' && (
                      <div className="relative">
                        <div className="absolute -left-[25px] top-1.5 w-3 h-3 bg-blue-500 border-2 border-white rounded-full"></div>
                        <span className="text-xs font-semibold text-slate-400 block">Volunteer Assigned</span>
                        <span className="text-sm font-bold text-slate-800">Assigned</span>
                        <span className="text-xs text-slate-500 block">{new Date(rescue.updated_at || rescue.created_at).toLocaleString()}</span>
                      </div>
                    )}
                    {['In Progress', 'Reached', 'Secured', 'Resolved'].includes(rescue.status) && (
                      <div className="relative">
                        <div className="absolute -left-[25px] top-1.5 w-3 h-3 bg-yellow-500 border-2 border-white rounded-full"></div>
                        <span className="text-xs font-semibold text-slate-400 block">Mission Started</span>
                        <span className="text-sm font-bold text-slate-800">In Progress (On The Way)</span>
                      </div>
                    )}
                    {['Reached', 'Secured', 'Resolved'].includes(rescue.status) && (
                      <div className="relative">
                        <div className="absolute -left-[25px] top-1.5 w-3 h-3 bg-purple-500 border-2 border-white rounded-full"></div>
                        <span className="text-xs font-semibold text-slate-400 block">Arrival</span>
                        <span className="text-sm font-bold text-slate-800">Reached Location</span>
                      </div>
                    )}
                    {['Secured', 'Resolved'].includes(rescue.status) && (
                      <div className="relative">
                        <div className="absolute -left-[25px] top-1.5 w-3 h-3 bg-indigo-500 border-2 border-white rounded-full"></div>
                        <span className="text-xs font-semibold text-slate-400 block">Rescue Action</span>
                        <span className="text-sm font-bold text-slate-800">Animal Secured</span>
                      </div>
                    )}
                    {rescue.status === 'Resolved' && (
                      <div className="relative">
                        <div className="absolute -left-[25px] top-1.5 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                        <span className="text-xs font-semibold text-slate-400 block">Completed</span>
                        <span className="text-sm font-bold text-slate-800">Rescue Completed</span>
                        <span className="text-xs text-slate-500 block">{new Date(rescue.updated_at).toLocaleString()}</span>
                      </div>
                    )}
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          {/* COMPLETION REPORT CARD (IF RESOLVED/COMPLETED) */}
          {rescue.status === 'Resolved' && rescue.shelter_name && (
            <Card className="border border-slate-100 shadow-sm overflow-hidden bg-green-50/30">
              <CardHeader className="bg-green-50 border-b border-green-150 py-3">
                <CardTitle className="text-base font-bold text-green-800 flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-600" /> Completion Report
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4 space-y-3 text-sm">
                <div>
                  <span className="text-xs text-green-700 font-bold block uppercase tracking-wider">Status Result</span>
                  <span className="font-semibold text-slate-800">
                    {rescue.successful ? '🎉 Successful Rescue' : 'Unsuccessful Rescue'}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-green-700 font-bold block uppercase tracking-wider">Final Condition</span>
                  <span className="font-semibold text-slate-800">{rescue.final_condition || 'Not Stated'}</span>
                </div>
                <div>
                  <span className="text-xs text-green-700 font-bold block uppercase tracking-wider">Shelter Name</span>
                  <span className="font-semibold text-slate-800">{rescue.shelter_name || 'Not Transferred'}</span>
                </div>
                <div>
                  <span className="text-xs text-green-700 font-bold block uppercase tracking-wider">Remarks</span>
                  <p className="text-slate-700 bg-white/60 p-2 border border-green-100 rounded mt-1 italic">
                    "{rescue.remarks || 'No remarks provided'}"
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* ENLARGED IMAGE MODAL */}
      {enlargedImage && (
        <div 
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 cursor-zoom-out"
          onClick={() => setEnlargedImage(null)}
        >
          <div className="relative max-w-4xl max-h-[85vh]">
            <img 
              src={enlargedImage.startsWith('http') ? enlargedImage : `http://localhost:5000${enlargedImage}`} 
              alt="Enlarged rescue report detail" 
              className="max-w-full max-h-[85vh] object-contain rounded-lg"
              onError={(e) => {
                if (!e.target.src.includes('http://localhost:5000')) {
                  e.target.src = `http://localhost:5000${enlargedImage}`;
                }
              }}
            />
            <Button 
              onClick={() => setEnlargedImage(null)}
              className="absolute top-4 right-4 bg-black/60 text-white rounded-full p-2 hover:bg-black/80"
              size="icon"
            >
              ×
            </Button>
          </div>
        </div>
      )}

      {/* RESCUE COMPLETION FORM MODAL */}
      {showCompletionForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl border max-w-md w-full overflow-hidden">
            <div className="bg-slate-50 border-b p-4">
              <h3 className="text-lg font-bold text-slate-800">Rescue Completion Report</h3>
              <p className="text-xs text-slate-500">Provide details on the final outcome of the rescue</p>
            </div>
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                handleUpdateStatus('Resolved', completionData);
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
                <label className="text-xs font-bold text-slate-500 block uppercase tracking-wider mb-1">Shelter Name / Transfer Location</label>
                <input 
                  type="text" 
                  placeholder="e.g. Animal Welfare Care Center" 
                  value={completionData.shelterName}
                  onChange={(e) => setCompletionData({...completionData, shelterName: e.target.value})}
                  className="w-full text-sm border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 block uppercase tracking-wider mb-1">Remarks / Comments</label>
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
                  className="bg-green-600 hover:bg-green-700 text-white"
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

export default VolunteerRescueDetails;
