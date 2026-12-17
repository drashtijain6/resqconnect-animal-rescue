import React from "react";
import { checkPasswordStrength } from "../utils/validation";

const PasswordStrength = ({ password }) => {
  if (!password) return null;

  const strength = checkPasswordStrength(password);
  const { level, checks } = strength;

  const getColor = () => {
    if (level === "weak") return "bg-red-500";
    if (level === "medium") return "bg-yellow-500";
    return "bg-green-500";
  };

  const getTextColor = () => {
    if (level === "weak") return "text-red-600";
    if (level === "medium") return "text-yellow-600";
    return "text-green-600";
  };

  return (
    <div className="mt-2 space-y-2">
      <div className="flex items-center gap-2">
        <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${getColor()}`}
            style={{ width: `${(strength.score / 5) * 100}%` }}
          />
        </div>
        <span className={`text-xs font-medium capitalize ${getTextColor()}`}>
          {level}
        </span>
      </div>
      <div className="text-xs text-gray-600 space-y-1">
        <p className="font-medium">Password must contain:</p>
        <ul className="space-y-0.5">
          <li className={checks.length ? "text-green-600" : "text-gray-400"}>
            {checks.length ? "✓" : "○"} At least 8 characters
          </li>
          <li className={checks.uppercase ? "text-green-600" : "text-gray-400"}>
            {checks.uppercase ? "✓" : "○"} One uppercase letter
          </li>
          <li className={checks.lowercase ? "text-green-600" : "text-gray-400"}>
            {checks.lowercase ? "✓" : "○"} One lowercase letter
          </li>
          <li className={checks.number ? "text-green-600" : "text-gray-400"}>
            {checks.number ? "✓" : "○"} One number
          </li>
          <li className={checks.special ? "text-green-600" : "text-gray-400"}>
            {checks.special ? "✓" : "○"} One special character
          </li>
        </ul>
      </div>
    </div>
  );
};

export default PasswordStrength;

