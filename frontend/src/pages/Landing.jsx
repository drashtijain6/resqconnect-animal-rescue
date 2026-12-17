import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  AlertCircle,
  Heart,
  MapPin,
  Users,
  TrendingUp,
  Phone,
  Camera,
  CheckCircle,
  Zap,
  Shield,
  ChevronDown,
  Video,
} from "lucide-react";
import NGOCarousel from "../components/NGOCarousel";

const Landing = () => {
  const [activeFaq, setActiveFaq] = useState(null);

  const toggleFaq = (id) => {
    setActiveFaq(activeFaq === id ? null : id);
  };

  const stats = [
    { label: "Animals Rescued", value: "2,847", icon: Heart },
    { label: "Active Volunteers", value: "341", icon: Users },
    { label: "NGO Partners", value: "48", icon: Shield },
    { label: "Success Rate", value: "94%", icon: TrendingUp },
  ];

  const features = [
    {
      icon: AlertCircle,
      title: "Quick Reporting",
      description:
        "Report injured animals with photos and location in seconds.",
    },
    {
      icon: MapPin,
      title: "Real-time Map",
      description:
        "See active rescues on an interactive map with instant notifications.",
    },
    {
      icon: Users,
      title: "Volunteer Network",
      description: "Connect with trained volunteers and NGOs near you.",
    },
    {
      icon: Heart,
      title: "Post-Care Support",
      description: "Adoption assistance and rehabilitation tracking.",
    },
  ];

  const faqItems = [
    {
      id: 1,
      q: "How do I report an injured animal?",
      a: 'Simply click "Report Rescue", upload a photo, describe the animal\'s condition, and provide your location. Our volunteer network will be notified immediately.',
      icon: <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0" />
    },
    {
      id: 2,
      q: "Are all volunteers verified?",
      a: "Yes, all volunteers on ResQConnect undergo background checks and training to ensure animal safety and proper rescue procedures.",
      icon: <Shield className="h-5 w-5 text-blue-600 flex-shrink-0" />
    },
    {
      id: 3,
      q: "What happens after an animal is rescued?",
      a: "Rescued animals receive medical care at partner facilities, rehabilitation if needed, and are tracked for adoption or return to the wild.",
      icon: <Heart className="h-5 w-5 text-blue-600 flex-shrink-0" />
    },
    {
      id: 4,
      q: "Can I adopt a rescued animal?",
      a: "Yes! We have an adoption program where you can browse available animals and complete the adoption process online.",
      icon: <Users className="h-5 w-5 text-blue-600 flex-shrink-0" />
    },
    {
      id: 5,
      q: "How can I volunteer?",
      a: "Visit our volunteer page to see current opportunities, from field rescues to administrative support. Training is provided for all volunteer roles.",
      icon: <TrendingUp className="h-5 w-5 text-blue-600 flex-shrink-0" />
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-green-50 to-orange-50"></div>
        <div className="relative max-w-7xl mx-auto px-4 py-12">
          {/* Full-width carousel hero */}
          <div className="mb-6">
            <NGOCarousel />
            <p className="text-xs text-center text-gray-500 mt-3">
              Images from Unsplash (diverse species & rescue scenes) — credit to
              contributors.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6 lg:space-y-8">
              <div>
                <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 leading-tight mb-3">
                  ResQ<span className="text-emerald-600">Connect</span>
                </h1>
                <p className="text-xl md:text-2xl text-gray-700 font-medium">
                  Lifeline for the Voiceless
                </p>
              </div>

              <p className="text-base md:text-lg text-gray-700 leading-relaxed">
                Every injured animal deserves a second chance. Connect with
                nearby NGOs and volunteers to rescue, rehabilitate, and rehome
                animals in need. Together, we can make a difference.
              </p>

              <div className="flex flex-wrap gap-4">
                <Link to="/report">
                  <Button className="bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white px-6 py-3 text-base md:text-lg font-semibold shadow-lg focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2">
                    <AlertCircle className="mr-2 h-5 w-5" />
                    Report Rescue
                  </Button>
                </Link>
                <Link to="/rescues">
                  <Button className="bg-white text-emerald-700 hover:bg-emerald-50 border-2 border-emerald-600 px-6 py-3 text-base md:text-lg font-semibold shadow-lg focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2">
                    <MapPin className="mr-2 h-5 w-5 text-emerald-600" />
                    View Rescues
                  </Button>
                </Link>
              </div>

              {/* Stats Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-8 border-t border-gray-200">
                {stats.map((stat, idx) => {
                  const Icon = stat.icon;
                  return (
                    <div key={idx} className="flex items-center gap-4">
                      <div className="bg-emerald-100 p-3 rounded-lg">
                        <Icon className="h-6 w-6 text-emerald-600" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-gray-900">
                          {stat.value}
                        </p>
                        <p className="text-sm text-gray-600">{stat.label}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Video card to the right of text on large screens */}
            <div className="hidden lg:flex items-center justify-center rounded-2xl shadow-lg overflow-hidden bg-black/5 w-full">
              <div className="relative w-full max-w-4xl">
                {/* 16:9 Aspect Ratio Container */}
                <div className="relative pt-[56.25%]"> {/* 16:9 Aspect Ratio (height/width = 9/16 = 0.5625) */}
                  <video
                    ref={(el) => {
                      if (!el) return;
                      
                      // Ensure video is muted before attempting to play
                      el.muted = true;
                      el.playsInline = true;
                      
                      // Use a small timeout to ensure the video element is ready
                      setTimeout(() => {
                        const playPromise = el.play();
                        
                        if (playPromise !== undefined) {
                          playPromise
                            .then(() => {
                              console.log('Video playback started successfully');
                            })
                            .catch((error) => {
                              console.log('Video play was prevented:', error);
                              // If autoplay fails, add click handler to play on user interaction
                              const playOnInteraction = () => {
                                el.play().then(() => {
                                  console.log('Video playback started after user interaction');
                                  document.removeEventListener('click', playOnInteraction);
                                  document.removeEventListener('touchstart', playOnInteraction);
                                }).catch(e => {
                                  console.log('Video play after interaction failed:', e);
                                });
                              };
                              
                              document.addEventListener('click', playOnInteraction);
                              document.addEventListener('touchstart', playOnInteraction);
                            });
                        }
                      }, 100);
                    }}
                    loop
                    muted
                    playsInline
                    controls
                    className="absolute top-0 left-0 w-full h-full object-contain rounded-2xl"
                    poster="/images/video-poster.jpg"
                    aria-label="Animal rescue and adoption video"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      const fallback = e.target.parentElement.parentElement.querySelector('.video-fallback');
                      if (fallback) fallback.style.display = 'flex';
                    }}
                  >
                    <source src="/images/adopt1.mp4" type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                  <div className="video-fallback hidden absolute inset-0 bg-gradient-to-br from-blue-500 to-green-500 flex items-center justify-center rounded-2xl">
                    <div className="text-center p-6">
                      <div className="bg-white/20 backdrop-blur-sm rounded-full p-4 inline-block mb-4">
                        <Video className="h-10 w-10 text-white" />
                      </div>
                      <h3 className="text-xl font-semibold text-white mb-2">Video Not Available</h3>
                      <p className="text-white/90 max-w-md">We're having trouble loading the video. Please try again later or contact support.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-gray-600">
              Simple, fast, and effective animal rescue platform
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <Card key={idx} className="text-center">
                  <CardContent className="flex flex-col items-center justify-center min-h-full p-6">
                    <div className="bg-blue-100 p-4 rounded-full mb-4">
                      <Icon className="h-8 w-8 text-blue-600" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-gray-600 text-sm">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-24 bg-gradient-to-br from-blue-50 to-green-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Why Choose ResQConnect?
            </h2>
            <p className="text-xl text-gray-600">
              Trusted by thousands of animal lovers
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: Zap,
                title: "Lightning Fast Response",
                description:
                  "Get help within minutes. Our network of volunteers ensures rapid response to rescue calls.",
              },
              {
                icon: Shield,
                title: "Professional Network",
                description:
                  "Verified NGOs and trained volunteers provide expert rescue and rehabilitation services.",
              },
              {
                icon: Heart,
                title: "Complete Care",
                description:
                  "From rescue to rehabilitation to adoption, we support every step of the animal's journey.",
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <Card key={idx} className="transition-all duration-300 hover:shadow-lg hover:border-blue-200 cursor-pointer">
                  <CardContent className="flex flex-col items-center text-center p-6">
                    <div className="bg-green-100 p-4 rounded-full mb-4">
                      <Icon className="h-8 w-8 text-green-600" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3">
                      {item.title}
                    </h3>
                    <p className="text-gray-600">{item.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-r from-blue-600 to-green-600">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            Ready to Make a Difference?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Whether you're reporting a rescue, volunteering your time, or
            donating to support our mission, every action helps save lives.
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/report">
              <Button className="bg-white text-blue-600 hover:bg-gray-100 px-8 py-3 text-lg font-semibold">
                Report a Rescue
              </Button>
            </Link>
            <Link to="/rescues">
              <Button className="border-2 border-white text-white hover:bg-white hover:bg-opacity-10 px-8 py-3 text-lg font-semibold">
                Browse Rescues
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 text-sm font-semibold text-blue-600 bg-blue-100 rounded-full mb-4">
              Need Help?
            </span>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Find answers to common questions about our rescue process and how you can help.
            </p>
          </div>

          <div className="space-y-3">
            {faqItems.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-300 border cursor-pointer overflow-hidden"
                onClick={() => toggleFaq(item.id)}
              >
                <div className="p-6 flex items-start gap-4">
                  <div>
                    {item.icon}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors duration-200">
                        {item.q}
                      </h3>
                      <div className={`transform transition-transform duration-300 ${activeFaq === item.id ? 'rotate-180' : ''}`}>
                        <ChevronDown className="h-5 w-5 text-gray-400" />
                      </div>
                    </div>
                    
                    {activeFaq === item.id && (
                      <div className="overflow-hidden">
                        <p className="pt-4 text-gray-600 leading-relaxed">
                          {item.a}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-12 text-center">
            <p className="text-gray-600 mb-6">
              Still have questions? We're here to help!
            </p>
            <div>
              <a href="mailto:support@resq-ngo.com">
                <Button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-medium transition-all duration-200">
                  Contact Support
                  <Phone className="ml-2 h-4 w-4" />
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Landing;