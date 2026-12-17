import React from 'react';
import { Heart } from 'lucide-react';

const EmptyState = ({ message, icon: Icon, actionLabel, onAction }) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center bg-white/50 backdrop-blur-sm rounded-2xl border border-dashed border-gray-300">
      <div className="bg-blue-50 p-4 rounded-full mb-4">
        {Icon ? <Icon className="w-8 h-8 text-blue-500" /> : <Heart className="w-8 h-8 text-pink-500" />}
      </div>
      <p className="text-gray-600 font-medium mb-4">{message || "No data available at the moment."}</p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="px-6 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors shadow-sm font-medium"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};

export default EmptyState;
