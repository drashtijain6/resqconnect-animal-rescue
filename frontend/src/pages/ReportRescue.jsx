import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { Camera, MapPin, Upload, AlertCircle, Check, Sparkles, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { categories, severityLevels } from "../mock";
import { apiRequest, API_BASE_URL } from "../lib/api";
import { getVeterinaryFirstAid } from "../utils/firstAidHelper";

const ReportRescue = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [reportedCaseGuide, setReportedCaseGuide] = useState(null);
  const [analyzingImage, setAnalyzingImage] = useState(false);

  const [address, setAddress] = useState("");
  const [area, setArea] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [pincode, setPincode] = useState("");

  const [formData, setFormData] = useState({
    category: "",
    species: "",
    severity: "",
    description: "",
    image: null,
    location: {
      latitude: null,
      longitude: null,
    },
  });

  const analyzeImage = async (file) => {
    setAnalyzingImage(true);
    toast.info("ResQConnect AI is analyzing the uploaded image...");

    try {
      const fd = new FormData();
      fd.append("image", file);

      const result = await apiRequest("/rescues/analyze-image", {
        method: "POST",
        body: fd,
      });

      console.log("AI analysis response:", result);

      if (result) {
        setFormData((prev) => ({
          ...prev,
          category: result.category || prev.category,
          species: result.species || prev.species,
          severity: result.severity || prev.severity,
          description: result.description || prev.description,
        }));
        toast.success("AI successfully detected species and auto-filled the details!");
      }
    } catch (err) {
      console.error("AI image analysis error:", err);
      toast.error(err.message || "Failed to analyze image, but you can enter details manually.");
    } finally {
      setAnalyzingImage(false);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({ ...formData, image: file });
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
      analyzeImage(file);
    }
  };

  const getCurrentLocation = () => {
    setLocationLoading(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setFormData({
            ...formData,
            location: {
              latitude,
              longitude,
              address: `Lat: ${latitude.toFixed(6)}, Lng: ${longitude.toFixed(
                6
              )}`,
            },
          });
          setLocationLoading(false);
          toast.success("Location captured successfully!");
        },
        (error) => {
          setLocationLoading(false);
          toast.error(
            "Failed to get location. Please enable location services."
          );
        }
      );
    } else {
      setLocationLoading(false);
      toast.error("Geolocation is not supported by your browser.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
  
    if (!formData.image) {
      toast.error("Please upload an image");
      return;
    }
  
    if (!address) {
      toast.error("Please capture location");
      return;
    }
  
    if (!formData.category || !formData.severity) {
      toast.error("Select category and severity");
      return;
    }
  
    setLoading(true);

    try {
      const fd = new FormData();

      fd.append("description", formData.description || "");
      fd.append("category", formData.category);
      fd.append("severity", formData.severity);
      fd.append("species", formData.species || "Unknown");
      fd.append("image", formData.image);
      fd.append("address", address);
      
      // Include latitude and longitude if available
      if (formData.location?.latitude) {
        fd.append("latitude", formData.location.latitude);
      }
      if (formData.location?.longitude) {
        fd.append("longitude", formData.location.longitude);
      }

      // Include extra address metadata if available
      if (formData.location?.area) {
        fd.append("area", formData.location.area);
      }
      if (formData.location?.city) {
        fd.append("city", formData.location.city);
      }
      if (formData.location?.state) {
        fd.append("state", formData.location.state);
      }
      if (formData.location?.pincode) {
        fd.append("pincode", formData.location.pincode);
      }

      const response = await apiRequest("/rescues/report", {
        method: "POST",
        body: fd,
      });

      toast.success("Rescue reported successfully!");
      
      const guide = getVeterinaryFirstAid(formData.species, formData.category, formData.description);
      setReportedCaseGuide(guide);

    } catch (err) {
      console.error("SUBMIT ERROR:", err);
      toast.error(err.message || "Failed to submit rescue");
    } finally {
      setLoading(false);
    }
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation not supported");
      return;
    }
  
    setLocationLoading(true);
  
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
  
        try {
          const baseUrl = API_BASE_URL.replace('/api/v1', '');
          const res = await fetch(
            `${baseUrl}/api/v1/location/reverse?lat=${lat}&lon=${lon}`
          );
  
          const data = await res.json();
  
          const addr = data.address || {};
  
          setAddress(data.display_name || "");
          setArea(addr.suburb || addr.village || "");
          setCity(addr.city || addr.town || "");
          setStateName(addr.state || "");
          setPincode(addr.postcode || "");
  
          setFormData(prev => ({
            ...prev,
            location: {
              latitude: lat,
              longitude: lon,
              address: data.display_name || "",
              area: addr.suburb || addr.village || "",
              city: addr.city || addr.town || "",
              state: addr.state || "",
              pincode: addr.postcode || ""
            }
          }));
  
          toast.success("Location captured successfully");
        } catch (err) {
          toast.error("Failed to fetch address");
        } finally {
          setLocationLoading(false);
        }
      },
      () => {
        toast.error("Location permission denied");
        setLocationLoading(false);
      }
    );
  };
  


  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-center">
              <AlertCircle className="inline-block mr-2 h-8 w-8 text-orange-500" />
              Report Animal Rescue
            </CardTitle>
            <CardDescription className="text-center">
              Help us save a life by providing details about the injured animal
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Image Upload */}
              <div className="space-y-2">
                <Label htmlFor="image">Photo of Animal *</Label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-green-500 transition-colors relative">
                  {imagePreview ? (
                    <div className="relative inline-block w-full">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="max-h-64 mx-auto rounded-lg border border-gray-200"
                      />
                      {analyzingImage && (
                        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm rounded-lg flex flex-col items-center justify-center text-white space-y-2 animate-fade-in z-10">
                          <Loader2 className="h-8 w-8 text-green-400 animate-spin" />
                          <p className="text-sm font-bold tracking-wide animate-pulse">
                            🤖 ResQConnect AI is analyzing injuries...
                          </p>
                        </div>
                      )}
                      {!analyzingImage && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="mt-4"
                          onClick={() => {
                            setImagePreview(null);
                            setFormData({ ...formData, image: null });
                          }}
                        >
                          Change Image
                        </Button>
                      )}
                    </div>
                  ) : (
                    <div>
                      <Camera className="mx-auto h-12 w-12 text-gray-400" />
                      <div className="mt-4">
                        <Label htmlFor="image" className="cursor-pointer">
                          <span className="mt-2 block text-sm font-medium text-gray-900">
                            Click to upload or drag and drop
                          </span>
                          <span className="mt-1 block text-xs text-gray-500">
                            PNG, JPG, JPEG up to 10MB
                          </span>
                        </Label>
                        <Input
                          id="image"
                          type="file"
                          accept="image/*"
                          capture="environment"
                          className="hidden"
                          onChange={handleImageChange}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Category and Severity */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category" className="flex items-center justify-between">
                    <span>Category *</span>
                    {analyzingImage && (
                      <span className="text-[10px] text-green-600 font-semibold animate-pulse flex items-center gap-0.5">
                        <Sparkles className="h-3 w-3 animate-spin text-green-500" /> Detecting...
                      </span>
                    )}
                  </Label>
                  <Select
                    value={formData.category}
                    disabled={analyzingImage}
                    onValueChange={(value) =>
                      setFormData({ ...formData, category: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat.value} value={cat.value}>
                          {cat.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="severity" className="flex items-center justify-between">
                    <span>Severity *</span>
                    {analyzingImage && (
                      <span className="text-[10px] text-green-600 font-semibold animate-pulse flex items-center gap-0.5">
                        <Sparkles className="h-3 w-3 animate-spin text-green-500" /> Estimating...
                      </span>
                    )}
                  </Label>
                  <Select
                    value={formData.severity}
                    disabled={analyzingImage}
                    onValueChange={(value) =>
                      setFormData({ ...formData, severity: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select severity" />
                    </SelectTrigger>
                    <SelectContent>
                      {severityLevels.map((level) => (
                        <SelectItem key={level.value} value={level.value}>
                          <span
                            className={`inline-block h-2 w-2 mr-2 rounded-full ${
                              level.value === "critical"
                                ? "bg-red-400"
                                : level.value === "high"
                                ? "bg-orange-400"
                                : level.value === "medium"
                                ? "bg-yellow-400"
                                : "bg-green-400"
                            }`}
                          />
                          {level.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Species */}
              <div className="space-y-2">
                <Label htmlFor="species" className="flex items-center justify-between">
                  <span>Species (Optional)</span>
                  {analyzingImage && (
                    <span className="text-[10px] text-green-600 font-semibold animate-pulse flex items-center gap-0.5">
                      <Sparkles className="h-3 w-3 animate-spin text-green-500" /> Identifying...
                    </span>
                  )}
                </Label>
                <Input
                  id="species"
                  placeholder="e.g., Pigeon, Dog, Cat, Cow"
                  value={formData.species}
                  disabled={analyzingImage}
                  onChange={(e) =>
                    setFormData({ ...formData, species: e.target.value })
                  }
                />
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description" className="flex items-center justify-between">
                  <span>Description *</span>
                  {analyzingImage && (
                    <span className="text-[10px] text-green-600 font-semibold animate-pulse flex items-center gap-0.5">
                      <Sparkles className="h-3 w-3 animate-spin text-green-500" /> Auto-drafting...
                    </span>
                  )}
                </Label>
                <Textarea
                  id="description"
                  placeholder="Describe the condition and situation of the animal..."
                  rows={4}
                  value={formData.description}
                  disabled={analyzingImage}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  required
                />
              </div>

              {/* Location / Address Manual Fallback */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <Label htmlFor="address">Location / Address *</Label>
                  <span className="text-xs text-gray-500">(Required)</span>
                </div>

                <div className="flex gap-2">
                  <Input
                    id="address"
                    placeholder="Enter street name, building, landmark, area manually..."
                    value={address}
                    onChange={(e) => {
                      setAddress(e.target.value);
                      setFormData(prev => ({
                        ...prev,
                        location: {
                          ...prev.location,
                          address: e.target.value
                        }
                      }));
                    }}
                    required
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    onClick={handleUseCurrentLocation}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold flex items-center gap-1.5 px-4 shadow-sm"
                    disabled={locationLoading}
                  >
                    {locationLoading ? (
                      "Locating..."
                    ) : (
                      <>
                        <MapPin className="h-4 w-4 animate-bounce" />
                        <span>Pin GPS</span>
                      </>
                    )}
                  </Button>
                </div>

                {formData.location.latitude && (
                  <div className="p-4 bg-green-50 rounded-lg border border-green-200 space-y-1 animate-fade-in">
                    <p className="text-sm font-bold text-green-900 flex items-center gap-1.5">
                      <Check className="h-4 w-4 text-green-600" /> GPS Geolocation Active
                    </p>
                    <p className="text-xs text-green-700 font-medium">
                      Lat: {formData.location.latitude.toFixed(6)}, Lng: {formData.location.longitude.toFixed(6)}
                    </p>
                    {formData.location.area && (
                      <p className="text-xs text-green-600">
                        Detected: {formData.location.area}, {formData.location.city}, {formData.location.state} {formData.location.pincode}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full bg-orange-500 hover:bg-orange-600 text-white py-6 text-lg font-bold"
                disabled={loading || analyzingImage}
              >
                {loading ? (
                  "Submitting Report..."
                ) : analyzingImage ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    AI Analyzing details...
                  </span>
                ) : (
                  <>
                    <Upload className="mr-2 h-5 w-5" />
                    Submit Rescue Report
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Immediate First Aid Recommendation Modal overlay */}
      {reportedCaseGuide && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden border border-gray-100 animate-pop my-8">
            
            {/* Header */}
            <div className="bg-gradient-to-r from-green-600 to-emerald-600 p-6 text-white text-center relative">
              <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-3 border border-white/20">
                <span className="text-3xl">🆘</span>
              </div>
              <h2 className="text-2xl font-extrabold">Immediate Actions Required!</h2>
              <p className="text-green-50 text-sm mt-1">
                While a rescue volunteer is en route, please perform these immediate care instructions.
              </p>
            </div>

            {/* Content */}
            <div className="p-8 space-y-6">
              <div className="flex items-center justify-between border-b border-gray-100 pb-4 flex-wrap gap-2">
                <h3 className="font-extrabold text-lg text-gray-900">
                  {reportedCaseGuide.title}
                </h3>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                  reportedCaseGuide.urgency === "CRITICAL"
                    ? "bg-red-100 text-red-800"
                    : reportedCaseGuide.urgency === "HIGH"
                    ? "bg-orange-100 text-orange-850"
                    : "bg-yellow-100 text-yellow-850"
                }`}>
                  {reportedCaseGuide.urgency} URGENCY
                </span>
              </div>

              <div className="space-y-4">
                <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">
                  Follow these steps carefully:
                </p>
                <ul className="space-y-4">
                  {reportedCaseGuide.steps.map((step, idx) => (
                    <li key={idx} className="flex gap-3 text-sm text-gray-700 leading-relaxed font-semibold">
                      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-green-100 text-green-700 text-xs font-extrabold flex-shrink-0 mt-0.5 border border-green-200 shadow-inner">
                        {idx + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {reportedCaseGuide.warning && (
                <div className="p-4 bg-red-50 border border-red-100 text-red-850 rounded-xl text-xs flex gap-2.5 items-start font-semibold leading-relaxed">
                  <AlertCircle className="h-5 w-5 text-red-650 flex-shrink-0 mt-0.5 animate-pulse" />
                  <span><strong>VETERINARY WARNING:</strong> {reportedCaseGuide.warning}</span>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="bg-gray-50 px-8 py-5 border-t border-gray-150 flex justify-end">
              <Button
                onClick={() => {
                  setReportedCaseGuide(null);
                  navigate("/rescues");
                }}
                className="bg-green-600 hover:bg-green-700 text-white font-bold px-6 py-2.5 rounded-xl shadow-md flex items-center gap-2"
              >
                <span>I Have Stabilised the Animal</span>
                <Check className="h-4 w-4" />
              </Button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};


export default ReportRescue;
