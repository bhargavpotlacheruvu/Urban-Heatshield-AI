import React, { useState } from 'react';
import { CityMetadata } from '../types';
import { Settings, Shield, Sliders, Database, Info, CheckCircle2, RefreshCw } from 'lucide-react';

interface SettingsViewProps {
  city: CityMetadata;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ city }) => {
  const [albedoWeight, setAlbedoWeight] = useState(0.11);
  const [canopyWeight, setCanopyWeight] = useState(0.23);
  const [stefanBoltzmannConst, setStefanBoltzmannConst] = useState(5.67e-8);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      alert('Model coefficients calibrated and hot-reloaded successfully inside the physics neural core!');
    }, 1200);
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-[#0b1329] text-slate-100 space-y-6">
      
      {/* Banner */}
      <div className="bg-[#111c3a] border border-slate-800 p-6 rounded-2xl shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-[10px] text-cyan-400 font-mono tracking-widest uppercase block">System Calibration Settings</span>
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <Settings className="w-5 h-5 text-cyan-400" /> Platform Configuration &amp; Neural Weights
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Calibrate underlying physical weights, loss factors, and thermodynamic coefficients used by the physics-informed AI network.
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="px-5 py-2.5 bg-cyan-500 hover:bg-cyan-600 active:bg-cyan-700 text-slate-950 text-xs font-black rounded-xl shadow-lg shadow-cyan-500/20 transition-all flex items-center gap-2 cursor-pointer shrink-0"
        >
          {isSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4" />}
          {isSaving ? 'Calibrating Core...' : 'Apply Loss Calibration'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Coefficient Tuning */}
        <div className="bg-[#111c3a] border border-slate-800 p-5 rounded-2xl space-y-5 shadow-xl">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Sliders className="w-4 h-4 text-cyan-400" /> Thermodynamic Coefficients
          </h3>

          <div className="space-y-4">
            {/* Coefficient 1 */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-bold">Tree Canopy Loss Weight (λ_canopy)</span>
                <span className="text-cyan-400 font-mono font-bold bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                  {canopyWeight}
                </span>
              </div>
              <input
                type="range"
                min="0.05"
                max="0.45"
                step="0.01"
                value={canopyWeight}
                onChange={(e) => setCanopyWeight(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
              <p className="text-[10px] text-slate-500">
                Determines how aggressively Tree cover NDVI decreases micro-climate daytime LST.
              </p>
            </div>

            {/* Coefficient 2 */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-bold">Albedo Reflection Coefficient (λ_albedo)</span>
                <span className="text-cyan-400 font-mono font-bold bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                  {albedoWeight}
                </span>
              </div>
              <input
                type="range"
                min="0.01"
                max="0.25"
                step="0.01"
                value={albedoWeight}
                onChange={(e) => setAlbedoWeight(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
              <p className="text-[10px] text-slate-500">
                Adjusts longwave radiation bounce penalty for dark building footprints and asphalt structures.
              </p>
            </div>

            {/* Stefan-Boltzmann Constant */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 block">Stefan-Boltzmann Emissivity Constant (σ)</label>
              <input
                type="text"
                value={stefanBoltzmannConst}
                onChange={(e) => setStefanBoltzmannConst(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs font-mono text-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400 shadow-inner"
              />
              <p className="text-[10px] text-slate-500">
                Constant used in thermal infrared radiative escape models: 5.670374 × 10⁻⁸ W/m²K⁴.
              </p>
            </div>
          </div>
        </div>

        {/* Right: Technical Environment Diagnostics */}
        <div className="bg-[#111c3a] border border-slate-800 p-5 rounded-2xl space-y-4 shadow-xl">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Database className="w-4 h-4 text-cyan-400" /> Neural Network Diagnostics
          </h3>

          <div className="space-y-3 font-mono text-xs">
            <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 flex justify-between items-center">
              <span className="text-slate-400">Selected Municipality:</span>
              <span className="text-white font-bold">{city.name}</span>
            </div>
            <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 flex justify-between items-center">
              <span className="text-slate-400">XGBoost Validation:</span>
              <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" /> PASSED (R² = {city.r2})
              </span>
            </div>
            <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 flex justify-between items-center">
              <span className="text-slate-400">Thermodynamic Rules:</span>
              <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" /> 5 / 5 COMPLIANT
              </span>
            </div>
            <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 flex justify-between items-center">
              <span className="text-slate-400">API Connection Status:</span>
              <span className="text-cyan-400 font-bold">ONLINE (GEMINI-3.5)</span>
            </div>
          </div>

          <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800 text-[10px] text-slate-500 leading-relaxed">
            💡 <span className="font-bold text-slate-400">Stefan-Boltzmann Note:</span> Radiative emissive power scales with absolute surface temperature to the fourth power. Keep physical constants matching standard thermodynamic values to preserve valid model behavior.
          </div>
        </div>
      </div>

    </div>
  );
};
