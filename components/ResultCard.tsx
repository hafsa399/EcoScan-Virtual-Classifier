import React from 'react';
import { ClassificationResult, WasteColor } from '../types';
import { Recycle, Trash2, AlertTriangle, Leaf, Info } from 'lucide-react';

interface ResultCardProps {
  result: ClassificationResult;
}

const ResultCard: React.FC<ResultCardProps> = ({ result }) => {
  const { itemName, category, flagColor, disposalInstructions, reasoning, confidence } = result;

  const getColorTheme = (color: WasteColor) => {
    switch (color) {
      case WasteColor.GREEN:
        return {
          bg: 'bg-emerald-50',
          border: 'border-emerald-200',
          text: 'text-emerald-900',
          subText: 'text-emerald-800',
          iconBg: 'bg-emerald-100',
          iconColor: 'text-emerald-600',
          icon: Recycle,
          label: 'Recycle'
        };
      case WasteColor.YELLOW:
        return {
          bg: 'bg-yellow-50',
          border: 'border-yellow-200',
          text: 'text-yellow-900',
          subText: 'text-yellow-800',
          iconBg: 'bg-yellow-100',
          iconColor: 'text-yellow-600',
          icon: Leaf,
          label: 'Compost'
        };
      case WasteColor.RED:
        return {
          bg: 'bg-red-50',
          border: 'border-red-200',
          text: 'text-red-900',
          subText: 'text-red-800',
          iconBg: 'bg-red-100',
          iconColor: 'text-red-600',
          icon: AlertTriangle,
          label: 'Hazardous'
        };
      case WasteColor.BROWN:
      default:
        return {
          bg: 'bg-stone-50',
          border: 'border-stone-200',
          text: 'text-stone-900',
          subText: 'text-stone-800',
          iconBg: 'bg-stone-200',
          iconColor: 'text-stone-600',
          icon: Trash2,
          label: 'Trash'
        };
    }
  };

  const theme = getColorTheme(flagColor);
  const Icon = theme.icon;
  const percentage = Math.round(confidence * 100);

  return (
    <div className={`w-full h-full flex flex-col justify-between rounded-3xl overflow-hidden shadow-xl border-2 ${theme.border} ${theme.bg} p-6 sm:p-8 relative transition-transform hover:scale-[1.01] duration-300`}>
      
      {/* Confidence Badge */}
      <div className="absolute top-4 right-4 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/60 backdrop-blur-sm border border-white/50 text-xs font-semibold text-gray-600 shadow-sm z-10">
        <Info className="w-3.5 h-3.5" />
        <span>{percentage}%</span>
      </div>

      <div className="flex flex-col items-center text-center flex-grow">
        {/* Main Icon */}
        <div className={`w-16 h-16 ${theme.iconBg} ${theme.iconColor} rounded-full flex items-center justify-center mb-4 shadow-inner ring-4 ring-white shrink-0`}>
          <Icon className="w-8 h-8" strokeWidth={2.5} />
        </div>

        {/* Item Name & Category */}
        <h3 className="text-lg font-medium text-gray-500 uppercase tracking-wide mb-1 leading-tight min-h-[1.75rem]">
            {itemName}
        </h3>
        <h2 className={`text-3xl font-extrabold ${theme.text} mb-2 tracking-tight`}>
          {category}
        </h2>
        <span className={`inline-block px-4 py-1 rounded-full text-sm font-bold uppercase tracking-wide ${theme.iconBg} ${theme.iconColor} mb-6`}>
          {theme.label}
        </span>

        {/* Instructions */}
        <div className="w-full bg-white/60 backdrop-blur-sm rounded-2xl p-6 mb-4 text-left shadow-sm border border-white/50 flex-grow">
          <h3 className={`text-xs font-bold uppercase tracking-wider ${theme.iconColor} mb-2 flex items-center gap-2`}>
            Instructions
          </h3>
          <p className={`${theme.subText} font-medium text-lg leading-relaxed`}>
            {disposalInstructions}
          </p>
        </div>

        {/* Reasoning */}
        <div className="w-full text-left px-2 mt-auto">
           <p className="text-xs text-gray-500">
             <span className="font-semibold uppercase tracking-wider">Why:</span> {reasoning}
           </p>
        </div>
      </div>
    </div>
  );
};

export default ResultCard;