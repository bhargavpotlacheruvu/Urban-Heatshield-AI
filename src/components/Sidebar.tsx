import React from 'react';
import { CityMetadata, MapLayerType } from '../types';
import { Layers, Flame, CheckCircle2, Building, TreePine, Wind, Droplets, AlertTriangle } from 'lucide-react';

interface SidebarProps {
  cities: CityMetadata[];
  selectedCity: CityMetadata;
  onSelectCity: (city: CityMetadata) => void;
  activeLayer: MapLayerType;
  setActiveLayer: (layer: MapLayerType) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  cities,
  selectedCity,
  onSelectCity,
  activeLayer,
  setActiveLayer
}) => {
  const layers: { id: MapLayerType; label: string; icon: any; color: string }[] = [
    { id: 'lst', label: 'Land Surface Temp (LST)', icon: Flame, color: 'text-red-400' },
    { id: 'heatStress', label: 'Heat Stress Index (HSI)', icon: AlertTriangle, color: 'text-orange-400' },
    { id: 'vegetation', label: 'NDVI Vegetation Canopy', icon: TreePine, color: 'text-emerald-400' },
    { id: 'buildingDensity', label: 'Building Thermal Mass', icon: Building, color: 'text-slate-400' },
    { id: 'pollution', label: 'Aerosol Pollution (PM2.5)', icon: Wind, color: 'text-purple-400' },
    { id: 'popDensity', label: 'Vulnerable Pop Density', icon: Droplets, color: 'text-blue-400' }
  ];

  return (
    <aside className="w-64 bg-[#111c3a] border-r border-slate-900 flex flex-col p-4 shrink-0 overflow-y-auto select-none z-10 text-slate-100">
      {/* City Selector */}
      <div className="mb-6">
        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 block font-mono">
          Municipality Description
        </label>
        <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-900 text-xs text-slate-400 leading-relaxed font-sans">
          {selectedCity.description}
        </div>
      </div>

      {/* Active Map Layers */}
      <div className="mb-6">
        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5 font-mono">
          <Layers className="w-3.5 h-3.5 text-cyan-400" /> Geospatial AI Layers
        </label>
        <div className="space-y-1.5">
          {layers.map((l) => {
            const Icon = l.icon;
            const isChecked = activeLayer === l.id;
            return (
              <div
                key={l.id}
                onClick={() => setActiveLayer(l.id)}
                className={`flex items-center justify-between p-2.5 rounded-lg text-xs transition-all cursor-pointer border ${
                  isChecked
                    ? 'bg-cyan-500/10 border-cyan-500/30 font-bold text-cyan-400 shadow-sm'
                    : 'hover:bg-slate-900/40 border-transparent text-slate-400'
                }`}
              >
                <span className="flex items-center gap-2 truncate">
                  <Icon className={`w-4 h-4 ${isChecked ? 'text-cyan-400' : l.color}`} />
                  {l.label}
                </span>
                <input
                  type="radio"
                  checked={isChecked}
                  onChange={() => {}}
                  className="accent-cyan-400 cursor-pointer"
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Severity Legend */}
      <div className="mb-6 bg-slate-950/60 p-3.5 rounded-xl border border-slate-900">
        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2.5 block font-mono">
          Hotspot Classification
        </label>
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs font-semibold">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse"></span>
              <span className="text-slate-300">Extreme (&gt;45°C)</span>
            </div>
            <span className="text-[10px] font-mono text-red-400 font-bold bg-red-500/10 px-1.5 py-0.2 rounded">HSI &gt; 80</span>
          </div>
          <div className="flex items-center justify-between text-xs font-semibold">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-500"></span>
              <span className="text-slate-300">High (41-45°C)</span>
            </div>
            <span className="text-[10px] font-mono text-orange-400 font-bold bg-orange-500/10 px-1.5 py-0.2 rounded">HSI 68-80</span>
          </div>
          <div className="flex items-center justify-between text-xs font-semibold">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-yellow-400"></span>
              <span className="text-slate-300">Moderate (37-41°C)</span>
            </div>
            <span className="text-[10px] font-mono text-yellow-400 font-bold bg-yellow-500/10 px-1.5 py-0.2 rounded">HSI 52-68</span>
          </div>
          <div className="flex items-center justify-between text-xs font-semibold">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
              <span className="text-slate-300">Low Refuge (&lt;37°C)</span>
            </div>
            <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.2 rounded">HSI &lt; 52</span>
          </div>
        </div>
      </div>

      {/* AI Model Footer Badge */}
      <div className="mt-auto border-t border-slate-900 pt-4">
        <div className="bg-[#0b1329] text-white p-3.5 rounded-xl shadow-lg border border-slate-900">
          <div className="flex justify-between items-center mb-2">
            <span className="text-[11px] font-bold tracking-tight flex items-center gap-1 text-slate-300">
              <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" /> Physics Verify
            </span>
            <span className="text-xs font-mono text-cyan-400 font-black">99.4%</span>
          </div>
          <div className="w-full bg-slate-950 h-1 rounded-full overflow-hidden mb-2 border border-slate-900">
            <div className="bg-gradient-to-r from-cyan-500 to-emerald-400 h-full" style={{ width: '99.4%' }}></div>
          </div>
          <p className="text-[9px] text-slate-500 leading-relaxed font-mono">
            Engine: Physics-Constrained XGBoost (Landsat 8 + ERA5 + OSM)
          </p>
        </div>
      </div>
    </aside>
  );
};
