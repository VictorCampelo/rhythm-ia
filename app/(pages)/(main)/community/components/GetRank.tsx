'use client';
export const getRank = (
  score: number,
  accuracy: number
): { rank: string; color: string; bgColor: string } => {
  if (accuracy === 100 && score > 100000)
    return {
      rank: 'S+',
      color: 'text-yellow-400',
      bgColor: 'bg-gradient-to-br from-yellow-500/30 to-yellow-600/30',
    };
  if (accuracy > 98 && score > 90000)
    return {
      rank: 'S',
      color: 'text-yellow-400',
      bgColor: 'bg-gradient-to-br from-yellow-500/20 to-yellow-600/20',
    };
  if (accuracy > 95 && score > 75000)
    return {
      rank: 'A',
      color: 'text-green-400',
      bgColor: 'bg-gradient-to-br from-green-500/20 to-green-600/20',
    };
  if (accuracy > 90 && score > 50000)
    return {
      rank: 'B',
      color: 'text-blue-400',
      bgColor: 'bg-gradient-to-br from-blue-500/20 to-blue-600/20',
    };
  if (accuracy > 80 && score > 25000)
    return {
      rank: 'C',
      color: 'text-orange-400',
      bgColor: 'bg-gradient-to-br from-orange-500/20 to-orange-600/20',
    };
  if (accuracy > 70)
    return {
      rank: 'D',
      color: 'text-gray-400',
      bgColor: 'bg-gradient-to-br from-gray-500/20 to-gray-600/20',
    };
  return {
    rank: 'E',
    color: 'text-red-500',
    bgColor: 'bg-gradient-to-br from-red-500/20 to-red-600/20',
  };
};
