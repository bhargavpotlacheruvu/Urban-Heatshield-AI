import React, { useEffect } from 'react';
import { CityMetadata, WardGeoData, MapLayerType } from '../types';
import { MapContainer, TileLayer, Polygon, Popup, useMap, Tooltip as LeafletTooltip } from 'react-leaflet';
import { Flame, AlertCircle, TreePine, ShieldCheck, Info, Droplets } from 'lucide-react';

interface DashboardMapProps {
  city: CityMetadata;
  wards: WardGeoData[];
  activeLayer: MapLayerType;
  onSelectWard?: (ward: WardGeoData) => void;
  selectedWard?: WardGeoData | null;
}

// Helper component to re-center Leaflet map when city changes
function MapCenterController({ lat, lng, zoom }: { lat: number; lng: number; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], zoom);
  }, [lat, lng, zoom, map]);
  return null;
}

export const DashboardMap: React.FC<DashboardMapProps> = ({
  city,
  wards,
  activeLayer,
  onSelectWard,
  selectedWard
}) => {
  // Get custom styled badge for the active map layer tooltip
  const getLayerBadgeStyle = (ward: WardGeoData) => {
    switch (activeLayer) {
      case 'lst': {
        const val = ward.lst;
        if (val > 45) return { text: `${val}°C`, cls: 'bg-red-950/90 text-red-400 border-red-500/40' };
        if (val > 42) return { text: `${val}°C`, cls: 'bg-orange-950/90 text-orange-400 border-orange-500/40' };
        if (val > 39) return { text: `${val}°C`, cls: 'bg-yellow-950/90 text-yellow-400 border-yellow-500/30' };
        return { text: `${val}°C`, cls: 'bg-emerald-950/90 text-emerald-400 border-emerald-500/30' };
      }
      case 'heatStress': {
        const val = ward.heatStressIndex;
        if (val >= 80) return { text: `HSI ${val}`, cls: 'bg-red-950/90 text-red-400 border-red-500/40' };
        if (val >= 65) return { text: `HSI ${val}`, cls: 'bg-orange-950/90 text-orange-400 border-orange-500/40' };
        if (val >= 50) return { text: `HSI ${val}`, cls: 'bg-yellow-950/90 text-yellow-400 border-yellow-500/30' };
        return { text: `HSI ${val}`, cls: 'bg-emerald-950/90 text-emerald-400 border-emerald-500/30' };
      }
      case 'vegetation': {
        const val = ward.vegetationCover;
        if (val > 30) return { text: `Canopy ${val}%`, cls: 'bg-emerald-950/90 text-emerald-400 border-emerald-500/40' };
        if (val > 15) return { text: `Canopy ${val}%`, cls: 'bg-yellow-950/90 text-yellow-400 border-yellow-500/30' };
        return { text: `Canopy ${val}%`, cls: 'bg-orange-950/90 text-orange-400 border-orange-500/40' };
      }
      case 'buildingDensity': {
        const val = ward.buildingDensity;
        if (val > 75) return { text: `Build ${val}%`, cls: 'bg-slate-950/90 text-slate-300 border-slate-500/40' };
        if (val > 50) return { text: `Build ${val}%`, cls: 'bg-slate-900/90 text-slate-400 border-slate-600/30' };
        return { text: `Build ${val}%`, cls: 'bg-slate-950/80 text-slate-500 border-slate-700/30' };
      }
      case 'pollution': {
        const val = ward.pm25;
        if (val > 180) return { text: `PM2.5 ${val}`, cls: 'bg-purple-950/90 text-purple-400 border-purple-500/40' };
        if (val > 120) return { text: `PM2.5 ${val}`, cls: 'bg-fuchsia-950/90 text-fuchsia-400 border-fuchsia-500/30' };
        return { text: `PM2.5 ${val}`, cls: 'bg-blue-950/90 text-blue-400 border-blue-500/30' };
      }
      case 'popDensity': {
        const val = ward.popDensity;
        if (val > 18000) return { text: `${(val / 1000).toFixed(1)}k/km²`, cls: 'bg-indigo-950/90 text-indigo-400 border-indigo-500/40' };
        if (val > 12000) return { text: `${(val / 1000).toFixed(1)}k/km²`, cls: 'bg-blue-950/90 text-blue-400 border-blue-500/30' };
        return { text: `${(val / 1000).toFixed(1)}k/km²`, cls: 'bg-sky-950/90 text-sky-400 border-sky-500/30' };
      }
      default:
        return { text: `${ward.lst}°C`, cls: 'bg-red-950/90 text-red-400 border-red-500/40' };
    }
  };

  // Determine color scale for polygon based on active layer
  const getWardColor = (ward: WardGeoData) => {
    switch (activeLayer) {
      case 'lst':
        return ward.lst > 45 ? '#dc2626' : ward.lst > 42 ? '#f97316' : ward.lst > 39 ? '#eab308' : '#10b981';
      case 'heatStress':
        return ward.heatStressIndex >= 80 ? '#ef4444' : ward.heatStressIndex >= 65 ? '#f97316' : ward.heatStressIndex >= 50 ? '#eab308' : '#10b981';
      case 'vegetation':
        return ward.vegetationCover > 30 ? '#10b981' : ward.vegetationCover > 15 ? '#84cc16' : '#f59e0b';
      case 'buildingDensity':
        return ward.buildingDensity > 80 ? '#1e293b' : ward.buildingDensity > 60 ? '#475569' : '#94a3b8';
      case 'pollution':
        return ward.pm25 > 180 ? '#a855f7' : ward.pm25 > 130 ? '#c084fc' : '#3b82f6';
      case 'popDensity':
        return ward.popDensity > 18000 ? '#2563eb' : ward.popDensity > 12000 ? '#60a5fa' : '#93c5fd';
      default:
        return '#f97316';
    }
  };

  const getLayerUnit = () => {
    switch (activeLayer) {
      case 'lst': return '°C (Landsat 8 LST)';
      case 'heatStress': return '/ 100 (HSI Score)';
      case 'vegetation': return '% (NDVI Canopy)';
      case 'buildingDensity': return '% (OSM Footprint)';
      case 'pollution': return 'µg/m³ (CPCB PM2.5)';
      case 'popDensity': return 'persons/km²';
    }
  };

  const extremeCount = wards.filter(w => w.severity === 'Extreme').length;

  return (
    <div className="flex-1 flex flex-col p-6 overflow-hidden gap-6 min-h-0 bg-[#0b1329] text-slate-100">
      {/* Top Bento KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 shrink-0">
        
        {/* KPI 1 */}
        <div className="bg-[#111c3a] p-4 rounded-xl border border-slate-800 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/5 rounded-full blur-xl -mr-6 -mt-6"></div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1 font-mono">
            <Flame className="w-3.5 h-3.5 text-red-500 animate-pulse" /> City LST Average
          </p>
          <h3 className="text-2xl font-black text-white mt-1">{city.avgCurrentLST}°C</h3>
          <p className="text-[11px] text-red-400 font-semibold mt-1 flex items-center gap-1">
            +{ (city.avgCurrentLST - city.historicalBaseLST).toFixed(1) }°C vs ERA5 Baseline
          </p>
        </div>

        {/* KPI 2 */}
        <div className="bg-[#111c3a] p-4 rounded-xl border border-slate-800 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/5 rounded-full blur-xl -mr-6 -mt-6"></div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1 font-mono">
            <AlertCircle className="w-3.5 h-3.5 text-orange-500" /> Hotspot Wards
          </p>
          <h3 className="text-2xl font-black text-white mt-1">
            {extremeCount} <span className="text-xs font-normal text-slate-400">/ {wards.length} wards</span>
          </h3>
          <p className="text-[11px] text-orange-400 font-semibold mt-1">
            Extreme Thermal Canyon Trap
          </p>
        </div>

        {/* KPI 3 */}
        <div className="bg-[#111c3a] p-4 rounded-xl border border-slate-800 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-green-500/5 rounded-full blur-xl -mr-6 -mt-6"></div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1 font-mono">
            <TreePine className="w-3.5 h-3.5 text-emerald-500" /> Sentinel-2 Canopy
          </p>
          <h3 className="text-2xl font-black text-white mt-1">{city.treeCoverPct}%</h3>
          <p className="text-[11px] text-amber-400 font-semibold mt-1">
            {city.treeCoverPct < 12 ? 'Critical Urban Canopy Depletion' : 'Moderate Buffer Available'}
          </p>
        </div>

        {/* KPI 4 */}
        <div className="bg-gradient-to-br from-[#111c3a] to-slate-900 p-4 rounded-xl border border-slate-800 shadow-xl font-mono text-[11px] leading-tight flex flex-col justify-between text-slate-300">
          <div className="flex justify-between items-center pb-1 border-b border-slate-800">
            <span className="text-[10px] text-orange-400 font-bold flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" /> XGBoost Physics Engine
            </span>
            <span className="text-[9px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.2 rounded font-bold">VALIDATED</span>
          </div>
          <div className="space-y-1 my-1">
            <div className="flex justify-between"><span>RMSE Error:</span><span className="font-bold text-white">{city.rmse} °C</span></div>
            <div className="flex justify-between"><span>MAE Error:</span><span className="font-bold text-white">{city.mae} °C</span></div>
            <div className="flex justify-between"><span>R² Accuracy:</span><span className="font-bold text-orange-400">{city.r2}</span></div>
          </div>
        </div>
      </div>

      {/* Main Map & Ward Inspector Split */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6 min-h-0">
        {/* Leaflet Map Stage */}
        <div className="lg:col-span-3 bg-slate-950 rounded-2xl border border-slate-800 shadow-inner relative overflow-hidden flex flex-col h-full min-h-[400px]">
          
          {/* Floating map filter banner */}
          <div className="absolute top-3 left-3 z-[400] bg-slate-900/90 backdrop-blur-md px-3.5 py-2 rounded-xl border border-slate-800 shadow-xl flex items-center gap-2 text-xs">
            <Info className="w-4 h-4 text-cyan-400" />
            <span className="font-bold text-slate-200 uppercase font-mono">
              Layer: {activeLayer.toUpperCase()}
            </span>
            <span className="text-[11px] text-slate-400 font-mono">({getLayerUnit()})</span>
          </div>

          <MapContainer
            center={[city.lat, city.lng]}
            zoom={city.zoom}
            scrollWheelZoom={true}
            className="w-full h-full rounded-2xl"
          >
            <MapCenterController lat={city.lat} lng={city.lng} zoom={city.zoom} />
            <TileLayer
              attribution='Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            />
            {wards.map((ward) => {
              const fillColor = getWardColor(ward);
              const isSelected = selectedWard?.id === ward.id;
              return (
                <Polygon
                  key={ward.id}
                  positions={ward.bounds}
                  pathOptions={{
                    fillColor,
                    fillOpacity: isSelected ? 0.8 : 0.55,
                    color: isSelected ? '#22d3ee' : '#475569',
                    weight: isSelected ? 2.5 : 1
                  }}
                  eventHandlers={{
                    click: () => {
                      if (onSelectWard) onSelectWard(ward);
                    }
                  }}
                >
                  <LeafletTooltip
                    permanent
                    direction="center"
                    className="custom-map-tooltip"
                  >
                    <div className="flex flex-col items-center select-none leading-normal p-0.5">
                      <div className="text-[9px] font-sans font-bold text-white tracking-wide uppercase mb-1 drop-shadow-md">
                        {ward.name}
                      </div>
                      {(() => {
                        const style = getLayerBadgeStyle(ward);
                        return (
                          <div className={`text-[11px] font-mono font-black px-2 py-0.5 rounded-md border shadow-sm ${style.cls}`}>
                            {style.text}
                          </div>
                        );
                      })()}
                    </div>
                  </LeafletTooltip>
                  <Popup>
                    <div className="p-1 font-sans text-slate-900 min-w-[180px]">
                      <h4 className="font-bold text-sm text-slate-900 border-b pb-1 mb-1.5">{ward.name}</h4>
                      <div className="space-y-1 text-xs">
                        <div className="flex justify-between"><span className="text-slate-500">LST Temp:</span><span className="font-black text-red-600">{ward.lst} °C</span></div>
                        <div className="flex justify-between"><span className="text-slate-500">Heat Stress:</span><span className="font-bold">{ward.heatStressIndex}/100 ({ward.severity})</span></div>
                        <div className="flex justify-between"><span className="text-slate-500">Canopy:</span><span>{ward.vegetationCover}%</span></div>
                        <div className="flex justify-between"><span className="text-slate-500">Built Density:</span><span>{ward.buildingDensity}%</span></div>
                        <div className="flex justify-between"><span className="text-slate-500">PM2.5:</span><span>{ward.pm25} µg/m³</span></div>
                      </div>
                    </div>
                  </Popup>
                </Polygon>
              );
            })}
          </MapContainer>

          {/* Floating Ward Quick Summary overlay */}
          {selectedWard ? (
            <div className="absolute bottom-4 left-4 right-4 z-[400] bg-slate-900/95 backdrop-blur-md text-white p-4 rounded-xl border border-slate-800 shadow-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] text-cyan-400 font-mono tracking-widest uppercase block font-mono">Selected Ward Inspection</span>
                <h4 className="text-base font-bold text-white flex items-center gap-2">
                  {selectedWard.name} ({selectedWard.sector})
                  <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                    selectedWard.severity === 'Extreme' ? 'bg-red-600 text-white' :
                    selectedWard.severity === 'High' ? 'bg-orange-500 text-white' : 'bg-yellow-500 text-black'
                  }`}>
                    {selectedWard.severity.toUpperCase()} HOTSPOT
                  </span>
                </h4>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
                <div className="bg-slate-950 px-3 py-1.5 rounded border border-slate-800">
                  <span className="text-slate-500 block text-[9px] uppercase">LST Surface</span>
                  <span className="text-red-400 font-bold text-sm">{selectedWard.lst}°C</span>
                </div>
                <div className="bg-slate-950 px-3 py-1.5 rounded border border-slate-800">
                  <span className="text-slate-500 block text-[9px] uppercase">Air Temp</span>
                  <span className="text-amber-400 font-bold text-sm">{selectedWard.airTemp}°C</span>
                </div>
                <div className="bg-slate-950 px-3 py-1.5 rounded border border-slate-800">
                  <span className="text-slate-500 block text-[9px] uppercase">Humidity</span>
                  <span className="text-blue-300 font-bold text-sm">{selectedWard.humidity}%</span>
                </div>
                <div className="bg-slate-950 px-3 py-1.5 rounded border border-slate-800">
                  <span className="text-slate-500 block text-[9px] uppercase">Wind Speed</span>
                  <span className="text-emerald-300 font-bold text-sm">{selectedWard.windSpeed} km/h</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="absolute bottom-4 left-4 z-[400] bg-slate-900/90 backdrop-blur-md px-4 py-2 rounded-xl border border-slate-800 shadow-md text-xs text-slate-300 font-medium font-mono">
              💡 Click any ward polygon on the map to inspect micro-climate drivers
            </div>
          )}
        </div>

        {/* Right Rail: Hotspot Engine & Ward Leaderboard */}
        <div className="lg:col-span-1 flex flex-col gap-4 min-h-0">
          <div className="bg-[#111c3a] p-4 rounded-2xl border border-slate-800 shadow-xl flex-1 flex flex-col min-h-0">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center justify-between font-mono">
              <span>Hottest Wards ({city.name})</span>
              <span className="text-[10px] font-mono text-slate-500">LST °C</span>
            </h4>
            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {[...wards].sort((a, b) => b.lst - a.lst).map((w, idx) => (
                <div
                  key={w.id}
                  onClick={() => { if (onSelectWard) onSelectWard(w); }}
                  className={`p-2.5 rounded-xl border text-xs transition-all cursor-pointer flex items-center justify-between ${
                    selectedWard?.id === w.id
                      ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30 font-bold shadow-sm'
                      : 'bg-slate-950/40 hover:bg-slate-900/40 border-slate-800 text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate pr-2">
                    <span className="font-mono font-bold text-[10px] text-slate-500 w-4">{idx+1}.</span>
                    <span className="font-bold truncate">{w.name}</span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className={`font-mono font-black ${selectedWard?.id === w.id ? 'text-cyan-400' : 'text-red-400'}`}>
                      {w.lst}°
                    </span>
                    <span className={`w-2 h-2 rounded-full ${w.severity === 'Extreme' ? 'bg-red-500 animate-pulse' : w.severity === 'High' ? 'bg-orange-500' : 'bg-yellow-400'}`}></span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gradient-to-br from-cyan-900/50 to-blue-950 text-slate-300 p-4 rounded-2xl border border-slate-800 shadow-md">
            <h5 className="text-[10px] font-bold uppercase tracking-widest text-cyan-400 mb-1 font-mono">Compute Formula (Module 2)</h5>
            <p className="text-xs font-mono font-semibold bg-slate-950/80 p-2 rounded border border-slate-900 leading-relaxed text-cyan-300">
              HSI = f(LST, AirT, RH, Wind, PopDen, BuiltDen, NDVI)
            </p>
            <p className="text-[10px] text-slate-500 mt-2">
              Non-linear interaction penalizes high thermal mass wards with wind stagnation.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
