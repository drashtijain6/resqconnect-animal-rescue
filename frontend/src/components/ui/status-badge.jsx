import React from "react";
import { CheckCircle, Clock, AlertCircle, XCircle, Loader } from "lucide-react";

const StatusBadge = ({ status, className = "" }) => {
  const statusConfig = {
    reported: {
      bg: "bg-yellow-50",
      text: "text-yellow-800",
      label: "Reported",
      icon: Clock,
      color: "#EFAF24",
    },
    new: {
      bg: "bg-yellow-50",
      text: "text-yellow-800",
      label: "New",
      icon: Clock,
      color: "#EFAF24",
    },
    pending: {
      bg: "bg-yellow-50",
      text: "text-yellow-800",
      label: "Pending",
      icon: Clock,
      color: "#F59E0B",
    },
    "under review": {
      bg: "bg-amber-50",
      text: "text-amber-800",
      label: "Under Review",
      icon: Clock,
      color: "#F59E0B",
    },
    accepted: {
      bg: "bg-blue-50",
      text: "text-blue-800",
      label: "Accepted",
      icon: Loader,
      color: "#3478F6",
    },
    assigned: {
      bg: "bg-blue-50",
      text: "text-blue-800",
      label: "Assigned",
      icon: Loader,
      color: "#3478F6",
    },
    in_transit: {
      bg: "bg-purple-50",
      text: "text-purple-800",
      label: "En Route",
      icon: Loader,
      color: "#8B5CF6",
    },
    "in progress": {
      bg: "bg-purple-50",
      text: "text-purple-800",
      label: "In Progress",
      icon: Loader,
      color: "#8B5CF6",
    },
    reached: {
      bg: "bg-indigo-50",
      text: "text-indigo-800",
      label: "Reached Location",
      icon: Loader,
      color: "#6366F1",
    },
    secured: {
      bg: "bg-teal-50",
      text: "text-teal-800",
      label: "Animal Secured",
      icon: CheckCircle,
      color: "#14B8A6",
    },
    rescued: {
      bg: "bg-green-50",
      text: "text-green-800",
      label: "Rescued",
      icon: CheckCircle,
      color: "#3BB273",
    },
    resolved: {
      bg: "bg-green-50",
      text: "text-green-800",
      label: "Resolved",
      icon: CheckCircle,
      color: "#10B981",
    },
    rejected: {
      bg: "bg-red-50",
      text: "text-red-800",
      label: "Rejected",
      icon: XCircle,
      color: "#DA3E52",
    },
    closed: {
      bg: "bg-red-50",
      text: "text-red-800",
      label: "Closed",
      icon: XCircle,
      color: "#DA3E52",
    },
  };

  const statusKey = (status || "").toLowerCase().trim();
  const config = statusConfig[statusKey] || statusConfig.pending;
  const Icon = config.icon;

  return (
    <span
      className={`
        inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full
        text-sm font-semibold
        ${config.bg} ${config.text}
        ${className}
      `}
    >
      <Icon className="h-4 w-4" />
      {config.label}
    </span>
  );
};

export default StatusBadge;
