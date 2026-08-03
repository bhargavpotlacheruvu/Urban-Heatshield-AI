import React, { useState } from 'react';
import { CityMetadata, SimulationParams, SimulationResult } from '../types';
import { Sliders, RefreshCw, Sparkles, TreePine, Home, Sun, Compass, Droplets, ArrowDownRight } from 'lucide-react';

interface SimulatorViewProps {
  city: CityMetadata;
  onRunSimulation: (params: SimulationParams) => Promise<SimulationResult>;
}

export const SimulatorView: React.FC<SimulatorViewProps> = ({ city, onRunSimulation }) => {
  const [params, setParams] = useState<SimulationParams>({
    treeCoverIncrease: 20,
    coolRoofsPct: 50,
    reflectiveSurfacesPct: 25,
    urbanParksAdded: 5,
    waterBodiesAdded: 2
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SimulationResult | null>({
    currentTemp: city.avgCurrentLST,
    predictedTemp: Math.round((city.avgCurrentLST - 5.5) * 10) / 10,
    tempReduction: 5.5,
    currentStressScore: 78,
    predictedStressScore: 48,
    percentageReduction: 38,
    breakdown: {
      treeCoverImpact: 1.3,
      coolRoofsImpact: 2.1,
      reflectiveImpact: 0.6,
      parksImpact: 0.6,
      waterImpact: 0.9
    }
  });

  const handleSimulate = async () => {
    setLoading(true);
    try {
      const res = await onRunSimulation(params);
      setResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const presetScenarios = [
    { label: '🌿 Aggressive Urban Canopy (+30% Trees, 10 Parks)', p: { treeCoverIncrease: 30, coolRoofsPct: 20, reflectiveSurfacesPct: 10, urbanParksAdded: 10, waterBodiesAdded: 2 } },
    { label: '🏙️ Universal Cool Roofs (75% White Roofs, 50% Reflective)', p: { treeCoverIncrease: 10, coolRoofsPct: 75, reflectiveSurfacesPct: 50, urbanParksAdded: 2, waterBodiesAdded: 1 } },
    { label: '⚡ Balanced City Intervention (Recommended Hybrid)', p: { treeCoverIncrease: 20, coolRoofsPct: 50, reflectiveSurfacesPct: 30, urbanParksAdded: 5, waterBodiesAdded: 3 } }
  ];

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-[#f8fafc] space-y-6">
      {/* Top Header Card */}
      <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-lg flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-[10px] text-orange-400 font-mono tracking-widest uppercase block">Module 5 Physics Engine</span>
          <h2 className="text-xl font-bold tracking-tight mt-0.5">
            Cooling Intervention Scenario Simulator
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Simulate municipal climate adaptation strategies for {city.name}. Thermodynamic AI recomputes daytime peak surface temperature and neighborhood heat stress reduction in real-time.
          </p>
        </div>
        <button
          onClick={handleSimulate}
          disabled={loading}
          className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white text-xs font-bold rounded-xl shadow-lg shadow-orange-500/20 transition-all flex items-center gap-2 cursor-pointer shrink-0"
        >
          {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          Recompute Physics AIML
        </button>
      </div>

      {/* Preset Strategy Selector */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5 shrink-0">
          <Sliders className="w-4 h-4 text-orange-500" /> Quick Simulation Presets:
        </span>
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          {presetScenarios.map((s, idx) => (
            <button
              key={idx}
              onClick={() => {
                setParams(s.p);
                // Trigger immediate sim
                onRunSimulation(s.p).then(setResult);
              }}
              className="px-3 py-1.5 bg-slate-100 hover:bg-orange-50 hover:text-orange-900 text-slate-700 text-xs font-medium rounded-lg border border-slate-200 transition-all cursor-pointer truncate"
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: Sliders vs Results */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sliders Panel */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider pb-3 border-b border-slate-100 flex items-center justify-between">
            <span>Intervention Parameters Controls</span>
            <span className="text-[10px] font-mono text-slate-400">Drag sliders to adjust</span>
          </h3>

          <div className="space-y-5">
            {/* Slider 1: Tree Cover */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-2">
                  <TreePine className="w-4 h-4 text-emerald-600" /> Expand Urban Tree Canopy
                </label>
                <span className="text-xs font-mono font-bold bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded border border-emerald-200">
                  +{params.treeCoverIncrease}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="50"
                step="5"
                value={params.treeCoverIncrease}
                onChange={(e) => setParams({ ...params, treeCoverIncrease: Number(e.target.value) })}
                className="w-full accent-emerald-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>0% (Status Quo)</span>
                <span>Target: Miyawaki Forests &amp; Street Corridors</span>
                <span>+50% Max</span>
              </div>
            </div>

            {/* Slider 2: Cool Roofs */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-2">
                  <Home className="w-4 h-4 text-orange-500" /> Solar-Reflective Cool Roofs
                </label>
                <span className="text-xs font-mono font-bold bg-orange-50 text-orange-800 px-2.5 py-0.5 rounded border border-orange-200">
                  {params.coolRoofsPct}% Coverage
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="10"
                value={params.coolRoofsPct}
                onChange={(e) => setParams({ ...params, coolRoofsPct: Number(e.target.value) })}
                className="w-full accent-orange-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>0%</span>
                <span>High Albedo White Lime Paint (SRI &gt; 85)</span>
                <span>100% Universal</span>
              </div>
            </div>

            {/* Slider 3: Reflective Surfaces */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-2">
                  <Sun className="w-4 h-4 text-amber-500" /> Pavement &amp; Wall Albedo Increase
                </label>
                <span className="text-xs font-mono font-bold bg-amber-50 text-amber-800 px-2.5 py-0.5 rounded border border-amber-200">
                  {params.reflectiveSurfacesPct}% Pavements
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="10"
                value={params.reflectiveSurfacesPct}
                onChange={(e) => setParams({ ...params, reflectiveSurfacesPct: Number(e.target.value) })}
                className="w-full accent-amber-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>0%</span>
                <span>Cool Asphalt &amp; Permeable Pavers</span>
                <span>100%</span>
              </div>
            </div>

            {/* Counters: Parks & Lakes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <label className="text-xs font-bold text-slate-800 flex items-center justify-between mb-2">
                  <span className="flex items-center gap-1.5"><Compass className="w-4 h-4 text-emerald-600" /> New Urban Parks</span>
                  <span className="font-mono text-sm font-black text-emerald-700">{params.urbanParksAdded}</span>
                </label>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setParams({ ...params, urbanParksAdded: Math.max(0, params.urbanParksAdded - 1) })}
                    className="flex-1 py-1 bg-white border border-slate-300 rounded font-bold hover:bg-slate-100 cursor-pointer"
                  >-</button>
                  <button
                    onClick={() => setParams({ ...params, urbanParksAdded: Math.min(20, params.urbanParksAdded + 1) })}
                    className="flex-1 py-1 bg-white border border-slate-300 rounded font-bold hover:bg-slate-100 cursor-pointer"
                  >+</button>
                </div>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <label className="text-xs font-bold text-slate-800 flex items-center justify-between mb-2">
                  <span className="flex items-center gap-1.5"><Droplets className="w-4 h-4 text-blue-600" /> Restored Water Lakes</span>
                  <span className="font-mono text-sm font-black text-blue-700">{params.waterBodiesAdded}</span>
                </label>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setParams({ ...params, waterBodiesAdded: Math.max(0, params.waterBodiesAdded - 1) })}
                    className="flex-1 py-1 bg-white border border-slate-300 rounded font-bold hover:bg-slate-100 cursor-pointer"
                  >-</button>
                  <button
                    onClick={() => setParams({ ...params, waterBodiesAdded: Math.min(10, params.waterBodiesAdded + 1) })}
                    className="flex-1 py-1 bg-white border border-slate-300 rounded font-bold hover:bg-slate-100 cursor-pointer"
                  >+</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Live Recomputed Output Stage */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Big Peak Temp Banner */}
          <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-orange-950 text-white p-6 rounded-2xl border border-slate-700 shadow-xl relative overflow-hidden flex flex-col justify-between">
            <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-orange-500/10 rounded-full blur-3xl"></div>
            <div>
              <div className="flex justify-between items-center mb-4">
                <span className="text-[10px] font-mono font-bold tracking-widest uppercase bg-orange-500/20 text-orange-300 px-2.5 py-1 rounded border border-orange-500/30">
                  Simulated Peak LST
                </span>
                <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
                  <ArrowDownRight className="w-4 h-4" /> ESTIMATED REDUCTION
                </span>
              </div>

              <div className="flex items-baseline gap-4 my-2">
                <span className="text-4xl sm:text-5xl font-black tracking-tight text-white font-sans">
                  {result?.predictedTemp || 39.3}°C
                </span>
                <span className="text-lg font-bold text-slate-400 line-through">
                  {result?.currentTemp || city.avgCurrentLST}°C
                </span>
              </div>

              <div className="inline-flex items-center gap-2 bg-emerald-500/20 border border-emerald-500/40 px-3.5 py-1 rounded-full text-emerald-300 font-mono font-bold text-sm mt-1">
                -{result?.tempReduction || 5.5}°C Surface Cooling
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-700/80 grid grid-cols-2 gap-4">
              <div>
                <span className="text-[10px] text-slate-400 uppercase block font-mono">Heat Stress Score</span>
                <span className="text-lg font-bold text-orange-400 font-mono">
                  {result?.predictedStressScore || 48} <span className="text-xs text-slate-500 font-normal">/100</span>
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase block font-mono">Mortality Risk Drop</span>
                <span className="text-lg font-bold text-emerald-400 font-mono">
                  -{result?.percentageReduction || 38}%
                </span>
              </div>
            </div>
          </div>

          {/* Thermodynamic Impact Decomposition */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex-1 flex flex-col">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">
              Cooling Contribution Breakdown (°C Drop)
            </h4>

            <div className="space-y-3.5 flex-1 font-mono text-xs">
              <div className="flex justify-between items-center p-2.5 bg-slate-50 rounded-lg">
                <span className="font-sans text-slate-700">🌿 Tree Canopy Expansion</span>
                <span className="font-bold text-emerald-700">-{result?.breakdown.treeCoverImpact || 1.3}°C</span>
              </div>
              <div className="flex justify-between items-center p-2.5 bg-slate-50 rounded-lg">
                <span className="font-sans text-slate-700">🏙️ White Cool Roofs</span>
                <span className="font-bold text-orange-700">-{result?.breakdown.coolRoofsImpact || 2.1}°C</span>
              </div>
              <div className="flex justify-between items-center p-2.5 bg-slate-50 rounded-lg">
                <span className="font-sans text-slate-700">⚡ Reflective Pavements</span>
                <span className="font-bold text-amber-700">-{result?.breakdown.reflectiveImpact || 0.6}°C</span>
              </div>
              <div className="flex justify-between items-center p-2.5 bg-slate-50 rounded-lg">
                <span className="font-sans text-slate-700">🏞️ Urban Parks &amp; Green Belts</span>
                <span className="font-bold text-emerald-600">-{result?.breakdown.parksImpact || 0.6}°C</span>
              </div>
              <div className="flex justify-between items-center p-2.5 bg-slate-50 rounded-lg">
                <span className="font-sans text-slate-700">💧 Water Bodies Buffer</span>
                <span className="font-bold text-blue-600">-{result?.breakdown.waterImpact || 0.9}°C</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
