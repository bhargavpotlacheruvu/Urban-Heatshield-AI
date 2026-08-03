import React, { useEffect } from 'react';
import { CityMetadata, WardGeoData, MapLayerType } from '../types';
import { MapContainer, TileLayer, Polygon, Popup, useMap, Tooltip as LeafletTooltip } from 'react-leaflet';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Brain, Flame, Layers, ShieldCheck, Info, Check, ArrowUpRight, TrendingDown } from 'lucide-react';

interface OverviewViewProps {
  selectedCity: CityMetadata;
  wards: WardGeoData[];
  onSelectWard: (ward: WardGeoData) => void;
  selectedWard: WardGeoData | null;
}

// Helper component to re-center Leaflet map when city changes
function MapCenterController({ lat, lng, zoom }: { lat: number; lng: number; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], zoom);
  }, [lat, lng, zoom, map]);
  return null;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  selectedCity,
  wards,
  onSelectWard,
  selectedWard
}) => {
  // Cooling Potential Strategy Data (from the image)
  const strategyData = [
    { name: 'Cool Roofs', cooling: 12.4, color: '#3b82f6' },
    { name: 'Cool Pavements', cooling: 9.8, color: '#06b6d4' },
    { name: 'High Albedo Paint', cooling: 6.3, color: '#eab308' },
    { name: 'Green Roofs', cooling: 7.1, color: '#84cc16' },
    { name: 'Urban Greening', cooling: 5.4, color: '#22c55e' }
  ];

  // Material Performance Data (from the image)
  const materialData = [
    { material: 'Conventional Asphalt', albedo: '0.08', temp: '62.3', cooling: '—', cost: '₹450', durability: '7-10' },
    { material: 'Cool Pavement (Light)', albedo: '0.45', temp: '44.7', cooling: '9.8', cost: '₹650', durability: '10-15' },
    { material: 'Cool Pavement (Dark)', albedo: '0.28', temp: '50.2', cooling: '6.1', cost: '₹600', durability: '10-15' },
    { material: 'White Reflective Roof', albedo: '0.78', temp: '38.6', cooling: '12.4', cost: '₹500', durability: '10-20' },
    { material: 'Green Roof', albedo: '0.65', temp: '35.1', cooling: '7.1', cost: '₹1200', durability: '15-25' }
  ];

  // Neighborhood prioritization (from wards list, sorted by heat stress index)
  const sortedWardsForPrioritization = [...wards]
    .sort((a, b) => b.heatStressIndex - a.heatStressIndex)
    .slice(0, 7);

  // Define heat color mapping for wards on the overview dark-mode map
  const getWardColor = (lst: number) => {
    if (lst > 45) return '#ef4444'; // Red
    if (lst > 42) return '#f97316'; // Orange
    if (lst > 39) return '#f59e0b'; // Yellow-Orange
    if (lst > 36) return '#eab308'; // Yellow
    return '#10b981'; // Green
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-[#0b1329] text-slate-100 space-y-6">
      
      {/* City Stats / Quick Overview Row */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900/40 p-4 rounded-xl border border-slate-800 backdrop-blur-xs">
        <div>
          <span className="text-[10px] text-cyan-400 font-mono tracking-widest uppercase block">Selected Municipality Status</span>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            {selectedCity.name} <span className="text-xs font-normal text-slate-400">({selectedCity.state})</span>
          </h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full md:w-auto text-xs font-mono">
          <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
            <span className="text-slate-500 block text-[9px] uppercase">Peak LST Temp</span>
            <span className="text-red-400 font-bold text-sm">{selectedCity.avgCurrentLST}°C</span>
          </div>
          <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
            <span className="text-slate-500 block text-[9px] uppercase">Tree Canopy</span>
            <span className="text-emerald-400 font-bold text-sm">{selectedCity.treeCoverPct}%</span>
          </div>
          <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
            <span className="text-slate-500 block text-[9px] uppercase">Built Mass</span>
            <span className="text-blue-400 font-bold text-sm">{selectedCity.buildingDensityPct}%</span>
          </div>
          <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
            <span className="text-slate-500 block text-[9px] uppercase">Aerosol PM2.5</span>
            <span className="text-purple-400 font-bold text-sm">{selectedCity.pm25} µg/m³</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Match Image Dashboard Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Map & Materials (lg:col-span-7 or 8) */}
        <div className="lg:col-span-7 space-y-6 flex flex-col">
          
          {/* Card 1: Urban Heat Map (Surface Temperature) */}
          <div className="bg-[#111c3a] rounded-2xl border border-slate-800 overflow-hidden shadow-2xl relative flex flex-col h-[460px]">
            {/* Header */}
            <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/60 shrink-0">
              <div className="flex items-center gap-2">
                <span className="p-1.5 bg-red-500/10 rounded-lg text-red-400">
                  <Flame className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                    Urban Heat Map (Surface Temperature)
                    <Info className="w-3.5 h-3.5 text-slate-500 cursor-help" title="Landsat 8 Thermal Infrared Sensor (TIRS) LST calibrate" />
                  </h3>
                </div>
              </div>
              <span className="text-[10px] font-mono bg-red-500/10 text-red-400 px-2.5 py-0.5 rounded-full border border-red-500/20 uppercase tracking-widest">
                Thermal Scan
              </span>
            </div>

            {/* Map Element */}
            <div className="flex-1 relative bg-slate-950">
              {/* Legend scale inside Map */}
              <div className="absolute bottom-4 right-4 z-[400] bg-slate-950/90 backdrop-blur-md p-3 rounded-lg border border-slate-800 text-[10px] font-mono flex flex-col gap-1 w-28">
                <span className="text-slate-400 font-bold mb-1 uppercase tracking-wider block text-center">Surface Temp</span>
                <div className="h-2 w-full rounded bg-gradient-to-r from-blue-500 via-yellow-400 to-red-600 mb-1"></div>
                <div className="flex justify-between text-slate-400">
                  <span>20°C</span>
                  <span>40°C</span>
                  <span>60°C</span>
                </div>
              </div>

              {/* Real-time Ward badges overlay */}
              <div className="absolute top-4 left-4 z-[400] bg-slate-950/95 backdrop-blur-md px-3 py-2 rounded-xl border border-slate-800 text-xs flex flex-col gap-1 pointer-events-none max-w-[200px]">
                <span className="text-[10px] text-cyan-400 font-mono tracking-wider uppercase block">Hotspot Highlight</span>
                <div className="font-bold text-white truncate">
                  {selectedWard ? selectedWard.name : 'Click a ward to inspect'}
                </div>
                {selectedWard && (
                  <div className="text-[11px] text-slate-400 font-mono mt-0.5 space-y-0.5">
                    <div className="flex justify-between gap-4"><span>LST:</span><span className="text-red-400 font-bold">{selectedWard.lst}°C</span></div>
                    <div className="flex justify-between gap-4"><span>Canopy:</span><span>{selectedWard.vegetationCover}%</span></div>
                    <div className="flex justify-between gap-4"><span>PM2.5:</span><span>{selectedWard.pm25} µg/m³</span></div>
                  </div>
                )}
              </div>

              <MapContainer
                center={[selectedCity.lat, selectedCity.lng]}
                zoom={selectedCity.zoom}
                scrollWheelZoom={true}
                className="w-full h-full"
              >
                <MapCenterController lat={selectedCity.lat} lng={selectedCity.lng} zoom={selectedCity.zoom} />
                <TileLayer
                  attribution='Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
                  url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                />
                {wards.map((ward) => {
                  const fillColor = getWardColor(ward.lst);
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
                          onSelectWard(ward);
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
                          <div className={`text-[11px] font-mono font-black px-2 py-0.5 rounded-md border shadow-sm ${
                            ward.lst > 45 
                              ? 'bg-red-950/90 text-red-400 border-red-500/40' 
                              : ward.lst > 42 
                                ? 'bg-orange-950/90 text-orange-400 border-orange-500/40' 
                                : ward.lst > 39
                                  ? 'bg-yellow-950/90 text-yellow-400 border-yellow-500/30'
                                  : 'bg-emerald-950/90 text-emerald-400 border-emerald-500/30'
                          }`}>
                            {ward.lst}°C
                          </div>
                        </div>
                      </LeafletTooltip>
                      <Popup>
                        <div className="p-1 font-sans text-slate-900 min-w-[160px]">
                          <h4 className="font-bold text-sm text-slate-900 border-b pb-1 mb-1.5">{ward.name}</h4>
                          <div className="space-y-1 text-xs">
                            <div className="flex justify-between"><span>LST Temp:</span><span className="font-black text-red-600">{ward.lst}°C</span></div>
                            <div className="flex justify-between"><span>Heat Stress:</span><span>{ward.heatStressIndex}/100</span></div>
                            <div className="flex justify-between"><span>Canopy:</span><span>{ward.vegetationCover}%</span></div>
                            <div className="flex justify-between"><span>PM2.5:</span><span>{ward.pm25} µg/m³</span></div>
                          </div>
                        </div>
                      </Popup>
                    </Polygon>
                  );
                })}
              </MapContainer>
            </div>
          </div>

          {/* Card 2: Material Performance Comparison */}
          <div className="bg-[#111c3a] rounded-2xl border border-slate-800 p-5 shadow-2xl flex flex-col justify-between">
            <div className="mb-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-cyan-400" /> Material Performance Comparison
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Empirical albedo reflectance coefficients and cooling benchmarks</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-[11px] border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider text-[9px] bg-slate-900/30">
                    <th className="p-2.5">Material</th>
                    <th className="p-2.5">Albedo</th>
                    <th className="p-2.5 text-center">Surface Temp</th>
                    <th className="p-2.5 text-center">Daytime Cooling</th>
                    <th className="p-2.5 text-right">Cost (₹/m²)</th>
                    <th className="p-2.5 text-right">Durability (yrs)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40">
                  {materialData.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-900/40 text-slate-300">
                      <td className="p-2.5 font-sans font-bold text-white text-[12px]">{row.material}</td>
                      <td className={`p-2.5 font-bold ${Number(row.albedo) > 0.4 ? 'text-cyan-400' : 'text-rose-400'}`}>
                        {row.albedo}
                      </td>
                      <td className="p-2.5 text-center text-red-400 font-bold">{row.temp}°C</td>
                      <td className="p-2.5 text-center text-emerald-400 font-bold">
                        {row.cooling !== '—' ? `-${row.cooling}°C` : '—'}
                      </td>
                      <td className="p-2.5 text-right text-slate-300 font-semibold">{row.cost}</td>
                      <td className="p-2.5 text-right text-slate-400">{row.durability} yrs</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>

        {/* Right Column: AIML Insights, Cooling Potential, Neighborhood Priority (lg:col-span-5) */}
        <div className="lg:col-span-5 space-y-6 flex flex-col justify-between">
          
          {/* Card 3: AIML Insights */}
          <div className="bg-[#111c3a] rounded-2xl border border-slate-800 p-5 shadow-2xl flex flex-col md:flex-row lg:flex-col gap-4">
            
            {/* Neural Brain SVG Visualization Card */}
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-3">
                <Brain className="w-5 h-5 text-cyan-400 animate-pulse shrink-0" />
                <h3 className="text-sm font-bold text-white">AIML Insights</h3>
              </div>
              <p className="text-xs text-slate-400 mb-4">
                AI neural analysis of municipal thermal trends, spatial cooling interventions, and atmospheric physics boundary limits.
              </p>

              {/* Checked bullet items matching image */}
              <div className="space-y-2.5 text-xs text-slate-300">
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5 bg-cyan-400/10 p-0.5 rounded" />
                  <p>High surface temps driven by low-albedo concrete roofs &amp; dark pavements.</p>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5 bg-cyan-400/10 p-0.5 rounded" />
                  <p>
                    <span className="font-bold text-white">{sortedWardsForPrioritization[0]?.name || 'Downtown'}</span> and{' '}
                    <span className="font-bold text-white">{sortedWardsForPrioritization[1]?.name || 'Northview'}</span> are high priority zones.
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5 bg-cyan-400/10 p-0.5 rounded" />
                  <p>Cool reflective pavement coatings can reduce active runway/asphalt peak temps by 8-14°C.</p>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5 bg-cyan-400/10 p-0.5 rounded" />
                  <p>Solar-reflective white roofs (SRI &gt; 85) reduce peak internal building temperatures by 2-4°C.</p>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5 bg-cyan-400/10 p-0.5 rounded" />
                  <p>
                    <span className="font-semibold text-emerald-400">Recommendation:</span> Implement cool white roofs across 65% of dense sectors to maximize cooling rate.
                  </p>
                </div>
              </div>
            </div>

            {/* Glowing Brain visualizer block */}
            <div className="w-full md:w-36 lg:w-full h-32 bg-slate-950/60 rounded-xl border border-slate-800/80 flex items-center justify-center relative overflow-hidden shrink-0">
              <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/10 to-transparent"></div>
              {/* Brain pulsing background icon */}
              <Brain className="w-16 h-16 text-cyan-500/20 absolute animate-pulse" />
              {/* Custom SVG line grid representing neural nodes */}
              <svg className="w-full h-full opacity-40 absolute" viewBox="0 0 200 100">
                <circle cx="40" cy="50" r="3" fill="#22d3ee" />
                <circle cx="80" cy="20" r="3" fill="#38bdf8" />
                <circle cx="80" cy="80" r="3" fill="#38bdf8" />
                <circle cx="120" cy="30" r="3" fill="#60a5fa" />
                <circle cx="120" cy="70" r="3" fill="#60a5fa" />
                <circle cx="160" cy="50" r="3" fill="#a855f7" />
                <line x1="40" y1="50" x2="80" y2="20" stroke="#0891b2" strokeWidth="1" />
                <line x1="40" y1="50" x2="80" y2="80" stroke="#0891b2" strokeWidth="1" />
                <line x1="80" y1="20" x2="120" y2="30" stroke="#0284c7" strokeWidth="1" strokeDasharray="2,2" />
                <line x1="80" y1="80" x2="120" y2="70" stroke="#0284c7" strokeWidth="1" />
                <line x1="120" y1="30" x2="160" y2="50" stroke="#2563eb" strokeWidth="1" />
                <line x1="120" y1="70" x2="160" y2="50" stroke="#7c3aed" strokeWidth="1" />
              </svg>
              <div className="text-[10px] font-mono text-cyan-400 bg-slate-900/90 px-2 py-1 rounded border border-cyan-500/30 z-10 flex items-center gap-1.5 shadow-md">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> ACTIVE FEEDBACK CONTROL
              </div>
            </div>
          </div>

          {/* Card 4: Cooling Potential by Strategy Bar Chart */}
          <div className="bg-[#111c3a] rounded-2xl border border-slate-800 p-5 shadow-2xl flex flex-col justify-between">
            <div className="mb-3">
              <h3 className="text-sm font-bold text-white">Cooling Potential by Strategy</h3>
              <p className="text-xs text-slate-400 mt-0.5">Potential peak surface cooling effect in Celsius (°C)</p>
            </div>

            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={strategyData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                  <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} unit="°" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px', color: '#fff', fontSize: '11px' }}
                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  />
                  <Bar dataKey="cooling" radius={[6, 6, 0, 0]}>
                    {strategyData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Card 5: Neighborhood Prioritization Table */}
          <div className="bg-[#111c3a] rounded-2xl border border-slate-800 p-5 shadow-2xl flex flex-col justify-between">
            <div className="mb-3 flex justify-between items-center">
              <div>
                <h3 className="text-sm font-bold text-white">Neighborhood Prioritization</h3>
                <p className="text-xs text-slate-400 mt-0.5">Highest thermal vulnerability zones requiring immediate green budget</p>
              </div>
              <span className="text-[10px] bg-amber-500/10 text-amber-400 font-mono border border-amber-500/20 px-2 py-0.5 rounded">
                7 Wards Priority
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-500 font-bold uppercase tracking-wider text-[9px] bg-slate-900/30">
                    <th className="p-2">Neighborhood</th>
                    <th className="p-2">Heat Risk</th>
                    <th className="p-2 text-right">Population</th>
                    <th className="p-2 text-right">Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40 text-slate-300">
                  {sortedWardsForPrioritization.map((ward, idx) => {
                    const isHigh = ward.heatStressIndex >= 80;
                    const isMed = ward.heatStressIndex >= 65;
                    const barColor = isHigh ? 'bg-red-500' : isMed ? 'bg-orange-500' : 'bg-yellow-400';
                    const riskValue = (ward.heatStressIndex / 10).toFixed(1);
                    return (
                      <tr key={ward.id} className="hover:bg-slate-900/30">
                        <td className="p-2 font-bold text-white">{ward.name}</td>
                        <td className="p-2 flex items-center gap-2">
                          <span className="font-mono text-[11px] font-bold w-6">{riskValue}</span>
                          <div className="w-16 bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-800 shrink-0">
                            <div className={`h-full ${barColor}`} style={{ width: `${ward.heatStressIndex}%` }}></div>
                          </div>
                        </td>
                        <td className="p-2 text-right font-mono text-[11px] text-slate-400">
                          {ward.popDensity.toLocaleString()}
                        </td>
                        <td className="p-2 text-right">
                          <span className="font-mono font-bold bg-slate-950 px-2 py-0.5 rounded border border-slate-800 text-cyan-400">
                            {ward.heatStressIndex}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
