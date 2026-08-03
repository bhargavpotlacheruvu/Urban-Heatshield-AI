import React from 'react';
import { CityMetadata } from '../types';
import { ShieldAlert, MapPin } from 'lucide-react';

interface HeaderProps {
  cities: CityMetadata[];
  selectedCity: CityMetadata;
  onSelectCity: (city: CityMetadata) => void;
}

export const Header: React.FC<HeaderProps> = ({ cities, selectedCity, onSelectCity }) => {
  return (
    <header className="h-16 bg-[#0b1329] text-white flex items-center justify-between px-6 border-b border-slate-800 shrink-0 select-none z-20">
      {/* Logo and Brand */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 bg-orange-500 rounded-lg flex items-center justify-center shadow-lg shadow-orange-900/40 border border-orange-400/30">
          <ShieldAlert className="w-5 h-5 text-white animate-pulse" />
        </div>
        <div>
          <h1 className="text-sm md:text-base font-black tracking-tight leading-none flex items-center gap-2 text-white">
            Urban HeatShield AI
            <span className="text-[9px] bg-cyan-500/20 text-cyan-400 px-2 py-0.5 rounded border border-cyan-500/30 font-mono">
              v3.2 PHYSICS-AI
            </span>
          </h1>
          <p className="text-[9px] text-slate-500 uppercase tracking-widest mt-1">
            Physics-Informed Geospatial Platform for India
          </p>
        </div>
      </div>

      {/* Global City Selector & Pin */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 bg-[#111c3a] px-3.5 py-1.5 rounded-xl border border-slate-850 shadow-sm">
          <MapPin className="w-4 h-4 text-cyan-400 shrink-0" />
          <select
            value={selectedCity.id}
            onChange={(e) => {
              const found = cities.find(c => c.id === e.target.value);
              if (found) onSelectCity(found);
            }}
            className="bg-transparent border-none text-xs font-bold text-slate-200 focus:outline-none cursor-pointer pr-4"
          >
            {cities.map((c) => (
              <option key={c.id} value={c.id} className="bg-[#0b1329] text-slate-200">
                {c.name} ({c.state})
              </option>
            ))}
          </select>
          <span className="w-2 h-2 rounded-full bg-green-400 animate-ping ml-1" title="Live Physics Stream Connected"></span>
        </div>
      </div>
    </header>
  );
};
