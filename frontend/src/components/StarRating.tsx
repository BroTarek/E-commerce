import React from 'react';
import { StarIcon as StarSolid } from '@heroicons/react/24/solid';
import { StarIcon as StarOutline } from '@heroicons/react/24/outline';

interface StarRatingProps {
  rating: number;
  count?: number;
}

const StarRating = ({ rating, count }: StarRatingProps) => {
  const rounded = Math.round(rating);

  return (
    <div className="flex items-center gap-1" aria-label={`${rating.toFixed(1)} out of 5 stars`}>
      <div className="flex text-[#FF9900]">
        {[...Array(5)].map((_, i) =>
          i < rounded ? (
            <StarSolid key={i} className="h-4 w-4" />
          ) : (
            <StarOutline key={i} className="h-4 w-4" />
          )
        )}
      </div>
      {count !== undefined && (
        <span className="text-xs text-[#007185] ml-1 font-medium">
          ({count.toLocaleString('en-US')})
        </span>
      )}
    </div>
  );
};

export default StarRating;
