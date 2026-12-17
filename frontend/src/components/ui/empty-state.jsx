import React from "react";
import { AlertCircle, FileX, Heart, MapPin } from "lucide-react";
import Button from "./button-improved";

const EmptyState = ({
  type = "no-data",
  title = "No Data Found",
  description = "No items to display right now.",
  actionText = "Get Started",
  onAction = null,
  icon: Icon = FileX,
  className = "",
}) => {
  const emptyStates = {
    "no-rescues": {
      icon: Heart,
      title: "No Rescue Reports Yet",
      description: "Be the first to report a rescue. Help an animal in need!",
      actionText: "Report a Rescue",
    },
    "no-volunteers": {
      icon: AlertCircle,
      title: "No Volunteers Available",
      description: "No volunteers are registered in your area yet.",
      actionText: "Become a Volunteer",
    },
    "no-ngos": {
      icon: MapPin,
      title: "No NGOs Found",
      description: "No NGOs are available in your service area.",
      actionText: "Register as NGO",
    },
    "no-donations": {
      icon: Heart,
      title: "No Donations Yet",
      description: "Support this rescue by making a donation today!",
      actionText: "Donate Now",
    },
    error: {
      icon: AlertCircle,
      title: "Something Went Wrong",
      description: "An error occurred while loading data. Please try again.",
      actionText: "Retry",
    },
    offline: {
      icon: AlertCircle,
      title: "You are Offline",
      description: "Please check your internet connection.",
      actionText: null,
    },
  };

  const state = emptyStates[type] || emptyStates["no-data"];
  const IconComponent = state.icon || Icon;

  return (
    <div
      className={`
        flex flex-col items-center justify-center py-12 px-4
        rounded-lg border-2 border-dashed border-gray-200
        bg-gray-50
        ${className}
      `}
    >
      <IconComponent className="h-16 w-16 text-gray-300 mb-4" />

      <h3 className="text-lg font-semibold text-gray-900 mb-2">
        {state.title}
      </h3>

      <p className="text-gray-600 text-center max-w-sm mb-6">
        {state.description}
      </p>

      {state.actionText && onAction && (
        <Button variant="primary" onClick={onAction}>
          {state.actionText}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;
