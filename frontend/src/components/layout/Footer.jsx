  import React, { useState, useEffect, useRef } from "react";import { Link } from "react-router-dom";  import "./Footer.css";
import { FaFacebookF, FaTwitter, FaInstagram, FaYoutube, FaMapMarkerAlt } from "react-icons/fa";
  const Footer = () => {
  const [isVisible, setIsVisible] = useState(false);
  const footerRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      });
    });

    if (footerRef.current) {
      observer.observe(footerRef.current);
    }

    return () => {
      if (footerRef.current) {
        observer.unobserve(footerRef.current);
      }
    };
  }, []);

  return (
      <footer ref={footerRef} className={`footer-wrapper ${isVisible ? 'fade-in' : ''}`}>
        {/* DOGS */}
        <ul className="Fdog_sec" aria-hidden>
          {[ "dog1.png", "dog4.png", "dog8.png", "dog1.png", "dog4.png", "dog8.png", "dog1.png", "dog4.png" ].map((dog, i) => (
            <li key={i}>
              <img
                src={`https://www.peopleforanimalsindia.org/front/img/${dog}`}
                alt=""
              />
            </li>
          ))}
        </ul>

        {/* WAVE */}
        <div className="footer-wave">
          <svg viewBox="0 0 1440 90" preserveAspectRatio="none">
            <path
              d="M0,40 C120,60 240,80 360,70 480,60 600,30 720,30 840,30 960,60 1080,70 1200,80 1320,60 1440,40 L1440,0 L0,0 Z"
              fill="#ffffff"
            />
          </svg>
        </div>

        {/* FOOTER CONTENT */}
        <div className="footer">
          <div className="container footer-inner">
            <div className="footer-grid">
              {/* LEFT */}
              <div className="footer-col left">
<div className="flex items-center">
    <a className="flex items-center space-x-2 hover:opacity-80 transition-opacity" href="/">
        <div className="bg-gradient-to-br from-blue-600 to-green-600 p-2 rounded-lg">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="white" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-heart h-6 w-6 text-white" aria-hidden="true">
                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path>
            </svg>
        </div>
        <div>
            <span className="text-2xl font-bold text-gray-900">ResQ</span>
            <span className="text-2xl font-bold text-green-600">Connect</span>
            <p className="text-xs text-gray-500 leading-none">Animal Rescue</p>
        </div>
    </a>
</div>
                <p>
                  Lifeline for the Voiceless. Connecting rescuers, NGOs, and
                  caring citizens to save injured animals and birds.
                </p>
              </div>

              {/* QUICK LINKS */}
              <div className="footer-col center">
                <h6>Quick Links</h6>
                <ul>
                  <li><Link to="/rescues">View Rescues</Link></li>
                  <li><Link to="/donate">Donate</Link></li>
                  <li><Link to="/report-rescue">Report a Rescue</Link></li>
                </ul>
              </div>

              {/* FOR ORGANIZATIONS */}
              <div className="footer-col organizations">
                <h6>For Organizations</h6>
                <ul>
                  <li><Link to="/signup">Register as NGO</Link></li>
                  <li><Link to="/signup">Become a Volunteer</Link></li>
                  <li><Link to="/login">NGO Dashboard</Link></li>
                </ul>
              </div>

              {/* FIND US */}
              <div className="footer-col right">
                <h6>Find Us</h6>
                <p className="contact">
                  <FaMapMarkerAlt />
                  <span>
                    Bhayander East, Mumbai,
                    <br />
                    Maharashtra, India
                  </span>
                </p>

                <h6 className="social-title">Social Media</h6>
                <div className="social_link">
  <a href="#"><FaFacebookF /></a>
  <a href="#"><FaTwitter /></a>
  <a href="#"><FaInstagram /></a>
  <a href="#"><FaYoutube /></a>
</div>
              </div>
            </div>

            <p className="copyright">
              ResQConnect © 2025. Terms & Condition and Privacy Policy
            </p>
          </div>
        </div>
      </footer>
    );
  };

  export default Footer;
