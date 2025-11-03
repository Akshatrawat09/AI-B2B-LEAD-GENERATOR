
import React from 'react';

interface ScoreBadgeProps {
  score: number;
}

export const ScoreBadge: React.FC<ScoreBadgeProps> = ({ score }) => {
  const getScoreColor = () => {
    if (score > 80) return 'bg-green-500 text-green-100';
    if (score > 60) return 'bg-yellow-500 text-yellow-100';
    return 'bg-red-500 text-red-100';
  };

  return (
    <span className={`px-3 py-1 text-sm font-bold rounded-full ${getScoreColor()}`}>
      {score}
    </span>
  );
};
   