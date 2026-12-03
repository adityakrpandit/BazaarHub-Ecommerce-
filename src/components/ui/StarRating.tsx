import React from 'react';
import { Star } from 'lucide-react';

interface StarRatingProps {
  rating: number;
  maxRating?: number;
  size?: number;
  showCount?: boolean;
  reviewCount?: number;
}

export default function StarRating({ rating, maxRating = 5, size = 14, showCount, reviewCount }: StarRatingProps) {
  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center gap-0.5">
        {Array.from({ length: maxRating }).map((_, i) => {
          const filled = i < Math.floor(rating);
          const partial = !filled && i < rating;
          return (
            <div key={i} className="relative" style={{ width: size, height: size }}>
              <Star size={size} className="text-gray-200 fill-gray-200" />
              {(filled || partial) && (
                <div
                  className="absolute inset-0 overflow-hidden"
                  style={{ width: partial ? `${(rating - Math.floor(rating)) * 100}%` : '100%' }}
                >
                  <Star size={size} className="text-amber-400 fill-amber-400" />
                </div>
              )}
            </div>
          );
        })}
      </div>
      {showCount && reviewCount !== undefined && (
        <span className="text-xs text-gray-500 font-medium">({reviewCount.toLocaleString('en-IN')})</span>
      )}
    </div>
  );
}
