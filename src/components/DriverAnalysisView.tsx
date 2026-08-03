import React from 'react';
import { DriverContribution, ModelEvaluation, PhysicsConstraintRule, CityMetadata } from '../types';
import { Cpu, CheckCircle2, BarChart2, ShieldCheck, Database } from 'lucide-react';

interface DriverAnalysisViewProps {
  city: CityMetadata;
  contributions: DriverContribution[];
  models: ModelEvaluation[];
  physicsRules: PhysicsConstraintRule[];
}

export const DriverAnalysisView: React.FC<DriverAnalysisViewProps> = ({
  city,
  contributions,
  models,
  physicsRules
}) => {
  return (
    <div className="flex-1 overflow-y-auto p-6 bg-[#0b1329] space-y-6 text-slate-100">
      {/* Banner */}
      <div className="bg-[#111c3a] text-white p-6 rounded-2xl border border-slate-800 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-[10px] text-cyan-400 font-mono tracking-widest uppercase block">Module 3 &amp; Module 4 Engine</span>
          <h2 className="text-xl font-bold tracking-tight mt-0.5 text-white">
            Urban Heat Drivers &amp; Physics-Informed AIML Benchmark
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Decomposing urban heating factors in {city.name} using TreeSHAP explainability. Models are constrained by thermodynamic conservation laws to prevent non-physical predictions.
          </p>
        </div>
        <div className="flex items-center gap-3 bg-slate-950/60 px-4 py-2.5 rounded-xl border border-slate-850">
          <Database className="w-5 h-5 text-cyan-400 shrink-0" />
          <div className="text-right">
            <span className="text-[10px] text-slate-500 uppercase block font-mono">Training Corpus</span>
            <span className="text-xs font-bold text-white">Landsat 8 + ECOSTRESS + ERA5</span>
          </div>
        </div>
      </div>

      {/* Grid 1: SHAP Contributions & Correlation Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left: SHAP Feature Importance */}
        <div className="lg:col-span-3 bg-[#111c3a] p-6 rounded-2xl border border-slate-800 shadow-xl flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-cyan-400" /> SHAP Global Feature Importance
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Quantified mean absolute impact on daytime LST anomaly</p>
            </div>
            <span className="text-xs font-mono bg-cyan-500/10 text-cyan-400 font-bold px-2.5 py-1 rounded-md border border-cyan-500/20">
              100% Total Variance
            </span>
          </div>

          <div className="space-y-4 flex-1">
            {contributions.map((item, idx) => (
              <div key={item.factor} className="space-y-1.5 p-3 bg-slate-950/40 rounded-xl border border-slate-900 hover:border-slate-800 transition-all">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded bg-slate-900 text-slate-300 text-[10px] font-mono font-bold flex items-center justify-center border border-slate-800">
                      #{idx+1}
                    </span>
                    <span className="text-xs font-bold text-slate-200">{item.factor}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-xs font-mono font-bold ${item.shapValue > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                      {item.shapValue > 0 ? `+${item.shapValue}°C` : `${item.shapValue}°C`}
                    </span>
                    <span className="text-sm font-black text-slate-300 w-12 text-right">{item.percentage}%</span>
                  </div>
                </div>
                <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${item.percentage * 3}%`,
                      backgroundColor: item.color || '#06b6d4'
                    }}
                  ></div>
                </div>
                <p className="text-[10px] text-slate-500 italic mt-1 pl-7">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Pearson Correlation Matrix */}
        <div className="lg:col-span-2 bg-[#111c3a] border border-slate-800 p-6 rounded-2xl shadow-xl flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-1 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-cyan-400 animate-pulse" /> Multi-Variable Correlation Matrix
            </h3>
            <p className="text-xs text-slate-400 mb-4">Inter-feature dependencies across meteorological &amp; urban layers</p>

            <div className="overflow-x-auto">
              <table className="w-full text-center font-mono text-[11px] border-collapse">
                <thead>
                  <tr className="bg-slate-950/60 text-slate-400 border-b border-slate-850">
                    <th className="p-2 text-left font-sans font-bold">Layer</th>
                    <th className="p-2">LST</th>
                    <th className="p-2">NDVI</th>
                    <th className="p-2">Built</th>
                    <th className="p-2">Alb</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850/40">
                  {[
                    { l: 'LST (°C)', lst: '1.00', ndvi: '-0.84', built: '+0.89', alb: '-0.76' },
                    { l: 'Vegetation', lst: '-0.84', ndvi: '1.00', built: '-0.78', alb: '+0.52' },
                    { l: 'Built Mass', lst: '+0.89', ndvi: '-0.78', built: '1.00', alb: '-0.68' },
                    { l: 'Albedo Ref', lst: '-0.76', ndvi: '+0.52', built: '-0.68', alb: '1.00' },
                    { l: 'PM2.5 Aero', lst: '+0.65', ndvi: '-0.48', built: '+0.72', alb: '-0.35' }
                  ].map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-slate-900/10">
                      <td className="p-2 font-sans font-semibold text-slate-300 text-left">{row.l}</td>
                      <td className={`p-2 font-bold ${row.lst.includes('-') ? 'text-emerald-400 bg-emerald-500/10' : 'text-red-400 bg-red-500/10'}`}>{row.lst}</td>
                      <td className={`p-2 ${row.ndvi.includes('-') ? 'text-red-400' : 'text-emerald-400'}`}>{row.ndvi}</td>
                      <td className={`p-2 ${row.built.includes('-') ? 'text-emerald-400' : 'text-red-400'}`}>{row.built}</td>
                      <td className={`p-2 ${row.alb.includes('-') ? 'text-red-400' : 'text-emerald-400'}`}>{row.alb}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-6 p-3.5 bg-cyan-950/20 rounded-xl border border-cyan-900/40 text-xs text-cyan-300 leading-relaxed">
            🔍 <span className="font-bold">Collinearity Note:</span> High positive correlation (+0.89) between building density and daytime LST confirms urban canyon radiative trapping in {city.name}.
          </div>
        </div>
      </div>

      {/* Grid 2: Physics Constraints Verification & ML Models */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Physics Constraints */}
        <div className="lg:col-span-1 bg-gradient-to-br from-[#111c3a] to-slate-950 text-white p-6 rounded-2xl shadow-xl border border-slate-800 flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 uppercase tracking-widest">
              Thermodynamic Laws Enforced
            </span>
            <h3 className="text-base font-bold text-white mt-3 mb-4 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" /> Physics Constraints (Module 4)
            </h3>

            <div className="space-y-3">
              {physicsRules.map((rule, idx) => (
                <div key={idx} className="bg-slate-950/60 p-3 rounded-xl border border-slate-900">
                  <div className="flex items-center justify-between font-mono text-xs font-bold text-cyan-300">
                    <span>{rule.rule}</span>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">{rule.impactMsg}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 text-[10px] text-slate-500 border-t border-slate-900 pt-3 flex items-center justify-between">
            <span>Loss Regularization penalty active</span>
            <span className="text-emerald-400 font-mono font-bold">λ_physics = 0.15</span>
          </div>
        </div>

        {/* ML Model Benchmarks */}
        <div className="lg:col-span-2 bg-[#111c3a] border border-slate-800 p-6 rounded-2xl shadow-xl flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                AIML Architecture Benchmarks (Test Set Evaluation)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Comparing prediction accuracy across ward-level micro-climates</p>
            </div>
            <span className="text-xs font-mono bg-slate-950 text-slate-300 border border-slate-850 px-3 py-1 rounded-lg font-bold">
              Target: Predicted LST &amp; HSI
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-1">
            {models.map((m) => {
              const isBest = m.modelName === 'XGBoost';
              return (
                <div
                  key={m.modelName}
                  className={`p-4 rounded-xl border flex flex-col justify-between relative ${
                    isBest
                      ? 'bg-cyan-500/5 border-cyan-500/20 shadow-xl ring-1 ring-cyan-400/30'
                      : 'bg-slate-950/40 border-slate-900'
                  }`}
                >
                  {isBest && (
                    <span className="absolute -top-2.5 right-3 bg-cyan-500 text-slate-950 text-[9px] font-black px-2 py-0.5 rounded shadow-sm uppercase tracking-wider">
                      Optimal Hybrid Model
                    </span>
                  )}
                  <div>
                    <h4 className="font-bold text-sm text-white mb-3 flex items-center justify-between">
                      <span>{m.modelName}</span>
                      <span className="text-[10px] font-mono font-semibold text-slate-500">{m.trainingTimeSec}s train</span>
                    </h4>

                    <div className="space-y-2 font-mono text-xs bg-slate-950 p-3 rounded-lg border border-slate-900 shadow-inner">
                      <div className="flex justify-between"><span className="text-slate-500 font-sans text-[11px]">RMSE Error:</span><span className="font-bold text-slate-200">{m.rmse} °C</span></div>
                      <div className="flex justify-between"><span className="text-slate-500 font-sans text-[11px]">MAE Error:</span><span className="font-bold text-slate-200">{m.mae} °C</span></div>
                      <div className="flex justify-between"><span className="text-slate-500 font-sans text-[11px]">R² Score:</span><span className="font-bold text-emerald-400">{m.r2Score}</span></div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-850 flex items-center justify-between text-xs">
                    <span className="text-[11px] text-slate-400 font-sans">Physics Compliance:</span>
                    <span className={`font-mono font-bold ${m.physicsComplianceScore > 95 ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {m.physicsComplianceScore}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
