import React from "react";

export const SkeletonCard = () => (
  <div className="bg-white rounded-lg p-6 shadow-md space-y-4">
    <div className="h-6 bg-gray-200 rounded w-3/4 shimmer"></div>
    <div className="h-4 bg-gray-200 rounded w-full shimmer"></div>
    <div className="h-4 bg-gray-200 rounded w-5/6 shimmer"></div>
    <div className="flex gap-3 pt-2">
      <div className="h-10 bg-gray-200 rounded w-24 shimmer"></div>
      <div className="h-10 bg-gray-200 rounded w-24 shimmer"></div>
    </div>
  </div>
);

export const SkeletonList = ({ count = 3 }) => (
  <div className="space-y-4">
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonCard key={i} />
    ))}
  </div>
);

export const SkeletonAvatar = () => (
  <div className="h-12 w-12 rounded-full bg-gray-200 animate-pulse"></div>
);

export const SkeletonText = ({ lines = 3 }) => (
  <div className="space-y-2">
    {Array.from({ length: lines }).map((_, i) => (
      <div
        key={i}
        className="h-4 bg-gray-200 rounded animate-pulse"
        style={{ width: i === lines - 1 ? "70%" : "100%" }}
      ></div>
    ))}
  </div>
);

export const SkeletonImage = () => (
  <div className="aspect-square bg-gray-200 rounded-lg animate-pulse"></div>
);
