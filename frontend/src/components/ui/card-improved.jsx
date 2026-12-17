import React from "react";

const Card = ({
  children,
  className = "",
  hover = true,
  onClick = null,
  padding = true,
}) => {
  return (
    <div
      onClick={onClick}
      className={`
        bg-white rounded-xl border border-gray-100
        ${padding ? "p-6" : ""}
        transition-all duration-300
        ${
          hover
            ? "hover:shadow-lg hover:border-blue-200 cursor-pointer"
            : "shadow-md"
        }
        ${className}
      `}
    >
      {children}
    </div>
  );
};

export const CardHeader = ({ children, className = "" }) => (
  <div className={`mb-4 ${className}`}>{children}</div>
);

export const CardTitle = ({ children, className = "" }) => (
  <h3 className={`text-xl font-bold text-gray-900 ${className}`}>{children}</h3>
);

export const CardDescription = ({ children, className = "" }) => (
  <p className={`text-sm text-gray-600 mt-1 ${className}`}>{children}</p>
);

export const CardContent = ({ children, className = "" }) => (
  <div className={`space-y-4 ${className}`}>{children}</div>
);

export const CardFooter = ({ children, className = "" }) => (
  <div className={`flex gap-3 mt-6 pt-6 border-t border-gray-100 ${className}`}>
    {children}
  </div>
);

export default Card;
