import React, { useState } from "react";
import api, { API_ENDPOINTS, API_BASE_URL } from "../lib/api";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Checkbox } from "../components/ui/checkbox";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  Phone,
  MapPin,
  Building,
} from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "../lib/api";
import { validateEmail, validateName, validatePhone, checkPasswordStrength } from "../utils/validation";
import PasswordStrength from "../components/PasswordStrength";

const Register = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [activeTab, setActiveTab] = useState("user");
  const [loading, setLoading] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [userErrors, setUserErrors] = useState({});
  const [ngoErrors, setNgoErrors] = useState({});
  
  const [userForm, setUserForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [ngoForm, setNgoForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    ngoName: "",
    address: "",
    serviceRadius: 10,
    latitude: "",
    longitude: "",
  });

  const validateUserForm = () => {
    const errors = {};
    
    if (!userForm.name.trim()) {
      errors.name = "Full name is required";
    } else if (!validateName(userForm.name)) {
      errors.name = "Name should contain only letters and spaces (2-100 characters)";
    }
    
    if (!userForm.email) {
      errors.email = "Email is required";
    } else if (!validateEmail(userForm.email)) {
      errors.email = "Please enter a valid email address";
    }
    
    if (!userForm.phone) {
      errors.phone = "Phone number is required";
    } else if (!validatePhone(userForm.phone)) {
      errors.phone = "Please enter a valid phone number";
    }
    
    if (!userForm.password) {
      errors.password = "Password is required";
    } else {
      const strength = checkPasswordStrength(userForm.password);
      if (strength.level === "weak") {
        errors.password = "Password is too weak. Please use a stronger password.";
      }
    }
    
    if (!userForm.confirmPassword) {
      errors.confirmPassword = "Please confirm your password";
    } else if (userForm.password !== userForm.confirmPassword) {
      errors.confirmPassword = "Passwords do not match";
    }
    
    if (!acceptedTerms) {
      errors.terms = "You must accept the Terms and Conditions";
    }
    
    setUserErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleUserSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateUserForm()) {
      return;
    }
    
    setLoading(true);
    setUserErrors({});
    
    try {
      // Determine role based on active tab
      const role = activeTab === 'volunteer' ? 'volunteer' : 'citizen';
      
      const userData = {
        name : userForm.name,
        email: userForm.email,
        phone: userForm.phone,
        password: userForm.password,
        role: role
      };

      
      // Ensure we're using the correct API endpoint
      const registerUrl = API_ENDPOINTS.REGISTER;
      const baseURL = API_BASE_URL;
      
      // Ensure the axios instance has the correct baseURL
      if (api.defaults.baseURL !== baseURL) {
        api.defaults.baseURL = baseURL;
      }
      
      const fullUrl = `${baseURL}${registerUrl}`;
      
      const response = await api.post(registerUrl, userData);
      const responseData = response.data;
      
      if (responseData.status === 'success') {
        toast.success('Registration successful! Please log in.');
        navigate('/login');
      } else {
        throw new Error(responseData.message || 'Registration failed');
      }
    } catch (err) {
      
      const errorMessage = err.response?.data?.message || err.message || 'Registration failed. Please check your details and try again.';
      
      // Handle validation errors from the server
      if (errorMessage.includes('already registered') || errorMessage.includes('already exists') || errorMessage.includes('Email already')) {
        setUserErrors(prev => ({
          ...prev,
          email: 'This email is already registered. Please use a different email or log in.'
        }));
      }
      
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const validateNgoForm = () => {
    const errors = {};
    
    if (!ngoForm.ngoName.trim()) {
      errors.ngoName = "NGO name is required";
    }
    
    if (!ngoForm.name.trim()) {
      errors.name = "Contact person name is required";
    } else if (!validateName(ngoForm.name)) {
      errors.name = "Name should contain only letters and spaces";
    }
    
    if (!ngoForm.email) {
      errors.email = "Email is required";
    } else if (!validateEmail(ngoForm.email)) {
      errors.email = "Please enter a valid email address";
    }
    
    if (!ngoForm.phone) {
      errors.phone = "Phone number is required";
    } else if (!validatePhone(ngoForm.phone)) {
      errors.phone = "Please enter a valid phone number";
    }
    
    if (!ngoForm.address.trim()) {
      errors.address = "Address is required";
    }
    
    if (!ngoForm.latitude || isNaN(parseFloat(ngoForm.latitude))) {
      errors.latitude = "Valid latitude is required";
    }
    
    if (!ngoForm.longitude || isNaN(parseFloat(ngoForm.longitude))) {
      errors.longitude = "Valid longitude is required";
    }
    
    if (!ngoForm.password) {
      errors.password = "Password is required";
    } else {
      const strength = checkPasswordStrength(ngoForm.password);
      if (strength.level === "weak") {
        errors.password = "Password is too weak. Please use a stronger password.";
      }
    }
    
    if (!ngoForm.confirmPassword) {
      errors.confirmPassword = "Please confirm your password";
    } else if (ngoForm.password !== ngoForm.confirmPassword) {
      errors.confirmPassword = "Passwords do not match";
    }
    
    if (!acceptedTerms) {
      errors.terms = "You must accept the Terms and Conditions";
    }
    
    setNgoErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNgoSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateNgoForm()) {
      return;
    }
    
    setLoading(true);
    setNgoErrors({});
    
    try {
      const ngoData = {
        name: ngoForm.name,
        email: ngoForm.email,
        phone: ngoForm.phone,
        password: ngoForm.password,
        role: 'ngo',
        ngoName: ngoForm.ngoName,
        address: ngoForm.address,
        serviceRadius: ngoForm.serviceRadius,
        latitude: ngoForm.latitude || null,
        longitude: ngoForm.longitude || null
      };
      
      const response = await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify(ngoData)
      });
      
      if (response?.status === 'success') {
        toast.success('NGO registration submitted for approval! You will be notified once your account is approved.');
        navigate('/login');
      } else {
        throw new Error(response?.message || 'NGO registration failed. Please try again.');
      }
    } catch (err) {
      console.error('NGO registration error:', err);
      
      // Handle specific error cases
      if (err.message.includes('email')) {
        setNgoErrors(prev => ({
          ...prev,
          email: 'This email is already registered. Please use a different email or log in.'
        }));
      } else if (err.message.includes('ngo')) {
        setNgoErrors(prev => ({
          ...prev,
          ngoName: 'An NGO with this name is already registered.'
        }));
      }
      
      toast.error(err.message || 'NGO registration failed. Please check your details and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-orange-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <Card className="w-full max-w-2xl">
        <CardHeader className="space-y-1">
          <CardTitle className="text-3xl font-bold text-center">Create Account</CardTitle>
          <CardDescription className="text-center">
            Join ResQConnect and start making a difference
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="user">Citizen</TabsTrigger>
              <TabsTrigger value="ngo">NGO</TabsTrigger>
              <TabsTrigger value="volunteer">Volunteer</TabsTrigger>
            </TabsList>

            {/* Citizen Registration */}
            <TabsContent value="user">
              <form onSubmit={handleUserSubmit} className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="user-name">Full Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="user-name"
                      type="text"
                      placeholder="John Doe"
                      className={`pl-10 ${userErrors.name ? 'border-red-500' : ''}`}
                      value={userForm.name}
                      onChange={(e) => {
                        setUserForm({ ...userForm, name: e.target.value });
                        if (userErrors.name) setUserErrors({ ...userErrors, name: null });
                      }}
                      maxLength={100}
                      autoComplete="name"
                      required
                    />
                  </div>
                  {userErrors.name && (
                    <p className="text-sm text-red-500 mt-1">{userErrors.name}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="user-email">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="user-email"
                        type="email"
                        placeholder="your@email.com"
                        className={`pl-10 ${userErrors.email ? 'border-red-500' : ''}`}
                        value={userForm.email}
                        onChange={(e) => {
                          setUserForm({ ...userForm, email: e.target.value });
                          if (userErrors.email) setUserErrors({ ...userErrors, email: null });
                        }}
                        onBlur={() => {
                          if (userForm.email && !validateEmail(userForm.email)) {
                            setUserErrors({ ...userErrors, email: "Please enter a valid email address" });
                          }
                        }}
                        maxLength={254}
                        autoComplete="email"
                        required
                      />
                    </div>
                    {userErrors.email && (
                      <p className="text-sm text-red-500 mt-1">{userErrors.email}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="user-phone">Phone Number</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="user-phone"
                        type="tel"
                        placeholder="+91-XXXXXXXXXX"
                        className={`pl-10 ${userErrors.phone ? 'border-red-500' : ''}`}
                        value={userForm.phone}
                        onChange={(e) => {
                          setUserForm({ ...userForm, phone: e.target.value });
                          if (userErrors.phone) setUserErrors({ ...userErrors, phone: null });
                        }}
                        autoComplete="tel"
                        required
                      />
                    </div>
                    {userErrors.phone && (
                      <p className="text-sm text-red-500 mt-1">{userErrors.phone}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="user-password">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="user-password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Create password"
                        className={`pl-10 ${userErrors.password ? 'border-red-500' : ''}`}
                        value={userForm.password}
                        onChange={(e) => {
                          setUserForm({ ...userForm, password: e.target.value });
                          if (userErrors.password) setUserErrors({ ...userErrors, password: null });
                        }}
                        autoComplete="new-password"
                        required
                      />
                    </div>
                    <PasswordStrength password={userForm.password} />
                    {userErrors.password && (
                      <p className="text-sm text-red-500 mt-1">{userErrors.password}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="user-confirm-password">Confirm Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="user-confirm-password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Confirm password"
                        className={`pl-10 pr-10 ${userErrors.confirmPassword ? 'border-red-500' : ''}`}
                        value={userForm.confirmPassword}
                        onChange={(e) => {
                          setUserForm({ ...userForm, confirmPassword: e.target.value });
                          if (userErrors.confirmPassword) setUserErrors({ ...userErrors, confirmPassword: null });
                        }}
                        autoComplete="new-password"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {userErrors.confirmPassword && (
                      <p className="text-sm text-red-500 mt-1">{userErrors.confirmPassword}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-start space-x-2">
                    <Checkbox
                      id="user-terms"
                      checked={acceptedTerms}
                      onCheckedChange={(checked) => {
                        setAcceptedTerms(checked);
                        if (userErrors.terms) setUserErrors({ ...userErrors, terms: null });
                      }}
                      className="mt-1"
                    />
                    <Label
                      htmlFor="user-terms"
                      className="text-sm font-normal cursor-pointer leading-relaxed"
                    >
                      I agree to the{" "}
                      <Link to="/terms" target="_blank" className="text-green-600 hover:text-green-700 underline">
                        Terms and Conditions
                      </Link>{" "}
                      and{" "}
                      <Link to="/privacy" target="_blank" className="text-green-600 hover:text-green-700 underline">
                        Privacy Policy
                      </Link>
                    </Label>
                  </div>
                  {userErrors.terms && (
                    <p className="text-sm text-red-500">{userErrors.terms}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  className="w-full bg-green-600 hover:bg-green-700 text-white"
                  disabled={loading || !acceptedTerms}
                >
                  {loading ? 'Creating Account...' : 'Create Account'}
                </Button>
              </form>
            </TabsContent>

            {/* NGO Registration */}
            <TabsContent value="ngo">
              <form onSubmit={handleNgoSubmit} className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="ngo-name">NGO Name</Label>
                  <div className="relative">
                    <Building className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="ngo-name"
                      type="text"
                      placeholder="Your organization name"
                      className={`pl-10 ${ngoErrors.ngoName ? 'border-red-500' : ''}`}
                      value={ngoForm.ngoName}
                      onChange={(e) => {
                        setNgoForm({ ...ngoForm, ngoName: e.target.value });
                        if (ngoErrors.ngoName) setNgoErrors({ ...ngoErrors, ngoName: null });
                      }}
                      maxLength={255}
                      required
                    />
                  </div>
                  {ngoErrors.ngoName && (
                    <p className="text-sm text-red-500 mt-1">{ngoErrors.ngoName}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="ngo-contact-name">Contact Person Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="ngo-contact-name"
                      type="text"
                      placeholder="Contact person full name"
                      className={`pl-10 ${ngoErrors.name ? 'border-red-500' : ''}`}
                      value={ngoForm.name}
                      onChange={(e) => {
                        setNgoForm({ ...ngoForm, name: e.target.value });
                        if (ngoErrors.name) setNgoErrors({ ...ngoErrors, name: null });
                      }}
                      maxLength={100}
                      autoComplete="name"
                      required
                    />
                  </div>
                  {ngoErrors.name && (
                    <p className="text-sm text-red-500 mt-1">{ngoErrors.name}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="ngo-email">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="ngo-email"
                        type="email"
                        placeholder="ngo@email.com"
                        className={`pl-10 ${ngoErrors.email ? 'border-red-500' : ''}`}
                        value={ngoForm.email}
                        onChange={(e) => {
                          setNgoForm({ ...ngoForm, email: e.target.value });
                          if (ngoErrors.email) setNgoErrors({ ...ngoErrors, email: null });
                        }}
                        onBlur={() => {
                          if (ngoForm.email && !validateEmail(ngoForm.email)) {
                            setNgoErrors({ ...ngoErrors, email: "Please enter a valid email address" });
                          }
                        }}
                        maxLength={254}
                        autoComplete="email"
                        required
                      />
                    </div>
                    {ngoErrors.email && (
                      <p className="text-sm text-red-500 mt-1">{ngoErrors.email}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="ngo-phone">Phone Number</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="ngo-phone"
                        type="tel"
                        placeholder="+91-XXXXXXXXXX"
                        className={`pl-10 ${ngoErrors.phone ? 'border-red-500' : ''}`}
                        value={ngoForm.phone}
                        onChange={(e) => {
                          setNgoForm({ ...ngoForm, phone: e.target.value });
                          if (ngoErrors.phone) setNgoErrors({ ...ngoErrors, phone: null });
                        }}
                        autoComplete="tel"
                        required
                      />
                    </div>
                    {ngoErrors.phone && (
                      <p className="text-sm text-red-500 mt-1">{ngoErrors.phone}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="ngo-address">Address</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="ngo-address"
                      type="text"
                      placeholder="NGO address"
                      className={`pl-10 ${ngoErrors.address ? 'border-red-500' : ''}`}
                      value={ngoForm.address}
                      onChange={(e) => {
                        setNgoForm({ ...ngoForm, address: e.target.value });
                        if (ngoErrors.address) setNgoErrors({ ...ngoErrors, address: null });
                      }}
                      autoComplete="street-address"
                      required
                    />
                  </div>
                  {ngoErrors.address && (
                    <p className="text-sm text-red-500 mt-1">{ngoErrors.address}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="ngo-latitude">Latitude</Label>
                    <Input
                      id="ngo-latitude"
                      type="number"
                      step="0.000001"
                      placeholder="12.9716"
                      className={ngoErrors.latitude ? 'border-red-500' : ''}
                      value={ngoForm.latitude}
                      onChange={(e) => {
                        setNgoForm({ ...ngoForm, latitude: e.target.value });
                        if (ngoErrors.latitude) setNgoErrors({ ...ngoErrors, latitude: null });
                      }}
                      required
                    />
                    {ngoErrors.latitude && (
                      <p className="text-sm text-red-500 mt-1">{ngoErrors.latitude}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ngo-longitude">Longitude</Label>
                    <Input
                      id="ngo-longitude"
                      type="number"
                      step="0.000001"
                      placeholder="77.5946"
                      className={ngoErrors.longitude ? 'border-red-500' : ''}
                      value={ngoForm.longitude}
                      onChange={(e) => {
                        setNgoForm({ ...ngoForm, longitude: e.target.value });
                        if (ngoErrors.longitude) setNgoErrors({ ...ngoErrors, longitude: null });
                      }}
                      required
                    />
                    {ngoErrors.longitude && (
                      <p className="text-sm text-red-500 mt-1">{ngoErrors.longitude}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="service-radius">Service Radius (km)</Label>
                  <Input
                    id="service-radius"
                    type="number"
                    min="1"
                    max="100"
                    value={ngoForm.serviceRadius}
                    onChange={(e) => setNgoForm({ ...ngoForm, serviceRadius: parseInt(e.target.value) })}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="ngo-password">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="ngo-password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Create password"
                        className={`pl-10 ${ngoErrors.password ? 'border-red-500' : ''}`}
                        value={ngoForm.password}
                        onChange={(e) => {
                          setNgoForm({ ...ngoForm, password: e.target.value });
                          if (ngoErrors.password) setNgoErrors({ ...ngoErrors, password: null });
                        }}
                        autoComplete="new-password"
                        required
                      />
                    </div>
                    <PasswordStrength password={ngoForm.password} />
                    {ngoErrors.password && (
                      <p className="text-sm text-red-500 mt-1">{ngoErrors.password}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="ngo-confirm-password">Confirm Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="ngo-confirm-password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Confirm password"
                        className={`pl-10 pr-10 ${ngoErrors.confirmPassword ? 'border-red-500' : ''}`}
                        value={ngoForm.confirmPassword}
                        onChange={(e) => {
                          setNgoForm({ ...ngoForm, confirmPassword: e.target.value });
                          if (ngoErrors.confirmPassword) setNgoErrors({ ...ngoErrors, confirmPassword: null });
                        }}
                        autoComplete="new-password"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {ngoErrors.confirmPassword && (
                      <p className="text-sm text-red-500 mt-1">{ngoErrors.confirmPassword}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-start space-x-2">
                    <Checkbox
                      id="ngo-terms"
                      checked={acceptedTerms}
                      onCheckedChange={(checked) => {
                        setAcceptedTerms(checked);
                        if (ngoErrors.terms) setNgoErrors({ ...ngoErrors, terms: null });
                      }}
                      className="mt-1"
                    />
                    <Label
                      htmlFor="ngo-terms"
                      className="text-sm font-normal cursor-pointer leading-relaxed"
                    >
                      I agree to the{" "}
                      <Link to="/terms" target="_blank" className="text-orange-600 hover:text-orange-700 underline">
                        Terms and Conditions
                      </Link>{" "}
                      and{" "}
                      <Link to="/privacy" target="_blank" className="text-orange-600 hover:text-orange-700 underline">
                        Privacy Policy
                      </Link>
                    </Label>
                  </div>
                  {ngoErrors.terms && (
                    <p className="text-sm text-red-500">{ngoErrors.terms}</p>
                  )}
                </div>

                <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                  <p className="text-sm text-yellow-800">
                    <strong>Note:</strong> Your NGO registration will be reviewed by our admin team. You'll receive an email once approved.
                  </p>
                </div>

                <Button
                  type="submit"
                  className="w-full bg-orange-600 hover:bg-orange-700 text-white"
                  disabled={loading || !acceptedTerms}
                >
                  {loading ? 'Submitting...' : 'Register NGO'}
                </Button>
              </form>
            </TabsContent>

            {/* Volunteer Registration */}
            <TabsContent value="volunteer">
              <form onSubmit={handleUserSubmit} className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="vol-name">Full Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="vol-name"
                      type="text"
                      placeholder="John Doe"
                      className={`pl-10 ${userErrors.name ? 'border-red-500' : ''}`}
                      value={userForm.name}
                      onChange={(e) => {
                        setUserForm({ ...userForm, name: e.target.value });
                        if (userErrors.name) setUserErrors({ ...userErrors, name: null });
                      }}
                      maxLength={100}
                      autoComplete="name"
                      required
                    />
                  </div>
                  {userErrors.name && (
                    <p className="text-sm text-red-500 mt-1">{userErrors.name}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="vol-email">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="vol-email"
                        type="email"
                        placeholder="your@email.com"
                        className={`pl-10 ${userErrors.email ? 'border-red-500' : ''}`}
                        value={userForm.email}
                        onChange={(e) => {
                          setUserForm({ ...userForm, email: e.target.value });
                          if (userErrors.email) setUserErrors({ ...userErrors, email: null });
                        }}
                        onBlur={() => {
                          if (userForm.email && !validateEmail(userForm.email)) {
                            setUserErrors({ ...userErrors, email: "Please enter a valid email address" });
                          }
                        }}
                        maxLength={254}
                        autoComplete="email"
                        required
                      />
                    </div>
                    {userErrors.email && (
                      <p className="text-sm text-red-500 mt-1">{userErrors.email}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="vol-phone">Phone Number</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="vol-phone"
                        type="tel"
                        placeholder="+91-XXXXXXXXXX"
                        className={`pl-10 ${userErrors.phone ? 'border-red-500' : ''}`}
                        value={userForm.phone}
                        onChange={(e) => {
                          setUserForm({ ...userForm, phone: e.target.value });
                          if (userErrors.phone) setUserErrors({ ...userErrors, phone: null });
                        }}
                        autoComplete="tel"
                        required
                      />
                    </div>
                    {userErrors.phone && (
                      <p className="text-sm text-red-500 mt-1">{userErrors.phone}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="vol-password">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="vol-password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Create password"
                        className={`pl-10 ${userErrors.password ? 'border-red-500' : ''}`}
                        value={userForm.password}
                        onChange={(e) => {
                          setUserForm({ ...userForm, password: e.target.value });
                          if (userErrors.password) setUserErrors({ ...userErrors, password: null });
                        }}
                        autoComplete="new-password"
                        required
                      />
                    </div>
                    <PasswordStrength password={userForm.password} />
                    {userErrors.password && (
                      <p className="text-sm text-red-500 mt-1">{userErrors.password}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="vol-confirm-password">Confirm Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="vol-confirm-password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Confirm password"
                        className={`pl-10 pr-10 ${userErrors.confirmPassword ? 'border-red-500' : ''}`}
                        value={userForm.confirmPassword}
                        onChange={(e) => {
                          setUserForm({ ...userForm, confirmPassword: e.target.value });
                          if (userErrors.confirmPassword) setUserErrors({ ...userErrors, confirmPassword: null });
                        }}
                        autoComplete="new-password"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {userErrors.confirmPassword && (
                      <p className="text-sm text-red-500 mt-1">{userErrors.confirmPassword}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-start space-x-2">
                    <Checkbox
                      id="vol-terms"
                      checked={acceptedTerms}
                      onCheckedChange={(checked) => {
                        setAcceptedTerms(checked);
                        if (userErrors.terms) setUserErrors({ ...userErrors, terms: null });
                      }}
                      className="mt-1"
                    />
                    <Label
                      htmlFor="vol-terms"
                      className="text-sm font-normal cursor-pointer leading-relaxed"
                    >
                      I agree to the{" "}
                      <Link to="/terms" target="_blank" className="text-blue-600 hover:text-blue-700 underline">
                        Terms and Conditions
                      </Link>{" "}
                      and{" "}
                      <Link to="/privacy" target="_blank" className="text-blue-600 hover:text-blue-700 underline">
                        Privacy Policy
                      </Link>
                    </Label>
                  </div>
                  {userErrors.terms && (
                    <p className="text-sm text-red-500">{userErrors.terms}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                  disabled={loading || !acceptedTerms}
                >
                  {loading ? 'Creating Account...' : 'Create Account'}
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          <div className="mt-6 text-center text-sm">
            <p className="text-gray-600">
              Already have an account?{' '}
              <Link to="/auth/login" className="text-green-600 hover:text-green-700 font-semibold">
                Login
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Register;
