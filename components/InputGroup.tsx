import React from 'react';

interface InputGroupProps {
  label: string;
  value: number;
  onChange: (val: number) => void;
  unit?: string;
  step?: number;
  min?: number;
  max?: number;
  icon?: React.ReactNode;
  helperText?: string;
  symbol?: string; // e.g. "x1"
}

export const InputGroup: React.FC<InputGroupProps> = ({
  label,
  value,
  onChange,
  unit,
  step = 0.1,
  min = 0,
  max,
  icon,
  helperText,
  symbol
}) => {
  return (
    <div className="flex flex-row items-center justify-between py-1.5 border-b border-slate-100 last:border-0">
      <div className="flex flex-col flex-1 pr-2">
        <div className="flex items-baseline gap-2">
          {symbol && <span className="text-xs font-bold text-blue-700 w-6 font-mono">{symbol}</span>}
          <label className="text-xs font-medium text-slate-700 whitespace-nowrap">
            {label}
          </label>
        </div>
        {helperText && <p className="text-[10px] text-slate-400 pl-8">{helperText}</p>}
      </div>
      
      <div className="flex items-center w-32">
        <div className="relative w-full">
          <input
            type="number"
            value={value}
            onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
            step={step}
            min={min}
            max={max}
            className="w-full bg-white border border-slate-300 text-slate-800 text-xs font-semibold rounded-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500 block px-2 py-1 text-right shadow-sm"
          />
        </div>
        {unit && (
          <span className="text-slate-500 text-[10px] font-medium w-10 pl-1 truncate">
            {unit}
          </span>
        )}
      </div>
    </div>
  );
};