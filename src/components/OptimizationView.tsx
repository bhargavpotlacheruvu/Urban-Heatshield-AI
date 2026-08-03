import React, { useState } from 'react';
import { CityMetadata, OptimizationConstraints, OptimizedInterventionPlan } from '../types';
import { ShieldAlert, Cpu, Sparkles, CheckCircle2, DollarSign, Target, Layers, ArrowUpRight } from 'lucide-react';

interface OptimizationViewProps {
  city: CityMetadata;
  onRunOptimization: (constraints: OptimizationConstraints) => Promise<OptimizedInterventionPlan>;
}

export const OptimizationView: React.FC<OptimizationViewProps> = ({ city, onRunOptimization }) => {
  const [constraints, setConstraints] = useState<OptimizationConstraints>({
    availableLandAcres: 250,
    maxBudgetCrores: 50,
    targetPopDensityPriority: true,
    prioritizeVulnerableWards: true
  });

  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<OptimizedInterventionPlan | null>({
    recommendedStrategy: 'Universal Cool Roof Mandate + Targeted Miyawaki Forest Corridors',
    recommendedPlacementWards: ['North Industrial Sector', 'Central Commercial Hub', 'Rohini Sector 15', 'Old Heritage Ward'],
    estimatedTempReduction: 4.7,
    priorityScore: 92,
    implementationCost: 'Medium',
    estimatedCostCrores: 48,
    roiCoolingPerCrore: 0.10,
    actionItems: [
      'Enforce mandatory solar-reflective cool roof coatings (SRI > 85) across North Industrial Sector',
      'Establish 15-meter wide Miyawaki urban forest buffers along primary traffic corridors',
      'Restore natural stormwater retention basins in low-lying sector wards',
      'Deploy IoT thermal sensors to monitor surface albedo degradation post-monsoon'
    ]
  });

  const handleOptimize = async () => {
    setLoading(true);
    try {
      const res = await onRunOptimization(constraints);
      setPlan(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-[#f8fafc] space-y-6">
      {/* Header */}
      <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-lg flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-[10px] text-orange-400 font-mono tracking-widest uppercase block">Module 6 Spatial Optimizer</span>
          <h2 className="text-xl font-bold tracking-tight mt-0.5">
            Geospatial Cooling Strategy Optimization Engine
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Solves multi-constraint integer linear programming (ILP) to determine optimal spatial allocation of green roofs, cool roofs, and urban trees under municipal land and budget caps.
          </p>
        </div>
        <button
          onClick={handleOptimize}
          disabled={loading}
          className="px-5 py-2.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-xs font-bold rounded-xl shadow-lg shadow-orange-500/20 transition-all flex items-center gap-2 cursor-pointer shrink-0"
        >
          {loading ? <Cpu className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          Solve Optimal ILP Strategy
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Constraints Form */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider pb-3 border-b border-slate-100 flex items-center gap-2">
            <Target className="w-4 h-4 text-orange-500" /> Municipal Constraints Specification
          </h3>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-800 block mb-1.5">
                Max Municipal Budget Cap (Crores INR)
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="10"
                  max="150"
                  step="10"
                  value={constraints.maxBudgetCrores}
                  onChange={(e) => setConstraints({ ...constraints, maxBudgetCrores: Number(e.target.value) })}
                  className="w-full accent-orange-500 cursor-pointer"
                />
                <span className="font-mono font-black text-sm bg-slate-100 px-3 py-1 rounded text-slate-900 w-24 text-center">
                  ₹{constraints.maxBudgetCrores} Cr
                </span>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-800 block mb-1.5">
                Available Municipal Land &amp; Rooftops (Acres)
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="50"
                  max="500"
                  step="25"
                  value={constraints.availableLandAcres}
                  onChange={(e) => setConstraints({ ...constraints, availableLandAcres: Number(e.target.value) })}
                  className="w-full accent-slate-800 cursor-pointer"
                />
                <span className="font-mono font-black text-sm bg-slate-100 px-3 py-1 rounded text-slate-900 w-24 text-center">
                  {constraints.availableLandAcres} Ac
                </span>
              </div>
            </div>

            <div className="pt-2 space-y-3">
              <label className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer">
                <span className="text-xs font-semibold text-slate-800">Prioritize High Population Density Wards</span>
                <input
                  type="checkbox"
                  checked={constraints.targetPopDensityPriority}
                  onChange={(e) => setConstraints({ ...constraints, targetPopDensityPriority: e.target.checked })}
                  className="w-4 h-4 accent-orange-500 rounded"
                />
              </label>

              <label className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer">
                <span className="text-xs font-semibold text-slate-800">Target Extreme Thermal Canyon Wards First</span>
                <input
                  type="checkbox"
                  checked={constraints.prioritizeVulnerableWards}
                  onChange={(e) => setConstraints({ ...constraints, prioritizeVulnerableWards: e.target.checked })}
                  className="w-4 h-4 accent-orange-500 rounded"
                />
              </label>
            </div>
          </div>

          <div className="p-4 bg-orange-50 rounded-xl border border-orange-200 text-xs text-orange-950 leading-relaxed font-mono">
            💡 Optimization Algorithm evaluates 142 wards to maximize LST drop per Rupee spent.
          </div>
        </div>

        {/* Optimal Recommendation Stage */}
        <div className="lg:col-span-7 space-y-6">
          {/* Main Recommended Card */}
          <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-xl border border-slate-800 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-green-500/10 rounded-full blur-3xl pointer-events-none"></div>

            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/30 uppercase tracking-widest">
                  OPTIMAL RECOMMENDED STRATEGY
                </span>
                <h3 className="text-lg font-bold text-white mt-3 leading-snug">
                  {plan?.recommendedStrategy}
                </h3>
              </div>
              <div className="bg-slate-800 p-3 rounded-xl border border-slate-700 text-center shrink-0 ml-4">
                <span className="text-[9px] text-slate-400 uppercase block font-mono">Priority Index</span>
                <span className="text-2xl font-black text-orange-400 font-mono">{plan?.priorityScore}%</span>
              </div>
            </div>

            {/* Target Placement Wards Tags */}
            <div className="my-4">
              <span className="text-[10px] text-slate-400 uppercase block font-mono mb-2">Recommended Spatial Placement Wards:</span>
              <div className="flex flex-wrap gap-1.5 font-mono text-xs">
                {plan?.recommendedPlacementWards.map((wName) => (
                  <span key={wName} className="bg-slate-800 text-slate-200 px-3 py-1 rounded-md border border-slate-700 font-semibold flex items-center gap-1">
                    <Layers className="w-3 h-3 text-orange-400" /> {wName}
                  </span>
                ))}
              </div>
            </div>

            {/* KPI grid */}
            <div className="grid grid-cols-3 gap-3 mt-6 pt-4 border-t border-slate-800">
              <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700/60 text-center">
                <p className="text-[10px] text-slate-400 uppercase font-mono">Est Temp Drop</p>
                <p className="text-xl font-bold text-emerald-400 mt-1">-{plan?.estimatedTempReduction}°C</p>
              </div>
              <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700/60 text-center">
                <p className="text-[10px] text-slate-400 uppercase font-mono">Est ILP Cost</p>
                <p className="text-xl font-bold text-white mt-1">₹{plan?.estimatedCostCrores} Cr</p>
              </div>
              <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700/60 text-center">
                <p className="text-[10px] text-slate-400 uppercase font-mono">Cost Tier</p>
                <p className="text-xl font-bold text-amber-400 mt-1">{plan?.implementationCost}</p>
              </div>
            </div>
          </div>

          {/* Implementation Roadmap Action Items */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center justify-between">
              <span>Municipal Implementation Action Plan</span>
              <span className="text-[10px] font-mono text-emerald-600 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> ILP Feasible
              </span>
            </h4>

            <div className="space-y-3">
              {plan?.actionItems.map((act, idx) => (
                <div key={idx} className="flex items-start gap-3 p-3.5 bg-slate-50 rounded-xl border border-slate-100 hover:border-slate-200 transition-all">
                  <div className="w-6 h-6 rounded-lg bg-orange-100 text-orange-800 font-mono font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    {idx+1}
                  </div>
                  <p className="text-xs text-slate-800 font-medium leading-relaxed">
                    {act}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
