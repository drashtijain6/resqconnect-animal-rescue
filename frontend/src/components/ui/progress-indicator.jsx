import React from "react";
import { Clock, CheckCircle, Loader, XCircle } from "lucide-react";

const ProgressIndicator = ({ currentStep = 1, steps = [] }) => {
  const stepConfig = [
    {
      id: 1,
      label: "Reported",
      icon: Clock,
      color: "bg-yellow-100 text-yellow-700",
    },
    {
      id: 2,
      label: "Accepted",
      icon: Loader,
      color: "bg-blue-100 text-blue-700",
    },
    {
      id: 3,
      label: "En Route",
      icon: Loader,
      color: "bg-purple-100 text-purple-700",
    },
    {
      id: 4,
      label: "Resolved",
      icon: CheckCircle,
      color: "bg-green-100 text-green-700",
    },
  ];

  return (
    <div className="w-full">
      <div className="flex justify-between items-center">
        {stepConfig.map((step, index) => {
          const Icon = step.icon;
          const isActive = step.id === currentStep;
          const isCompleted = step.id < currentStep;

          return (
            <React.Fragment key={step.id}>
              {/* Step Circle */}
              <div
                className={`
                  flex items-center justify-center h-14 w-14 rounded-full font-bold text-sm
                  transition-all duration-300
                  ${isCompleted ? "bg-green-500 text-white" : ""}
                  ${
                    isActive
                      ? `${step.color} ring-2 ring-offset-2 ring-blue-500`
                      : ""
                  }
                  ${
                    !isActive && !isCompleted ? "bg-gray-200 text-gray-600" : ""
                  }
                `}
              >
                {isCompleted ? (
                  <CheckCircle className="h-6 w-6" />
                ) : (
                  <Icon className="h-6 w-6" />
                )}
              </div>

              {/* Connector Line */}
              {index < stepConfig.length - 1 && (
                <div
                  className={`
                    flex-1 h-1 mx-2 rounded-full transition-all duration-300
                    ${step.id < currentStep ? "bg-green-500" : "bg-gray-300"}
                  `}
                ></div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Step Labels */}
      <div className="flex justify-between mt-4 text-sm font-semibold">
        {stepConfig.map((step) => (
          <span
            key={step.id}
            className={`
              ${step.id <= currentStep ? "text-gray-900" : "text-gray-400"}
              text-center flex-1
            `}
          >
            {step.label}
          </span>
        ))}
      </div>
    </div>
  );
};

export default ProgressIndicator;
