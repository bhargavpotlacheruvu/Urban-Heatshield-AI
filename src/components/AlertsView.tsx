import React, { useState } from 'react';
import { CityMetadata, WardGeoData } from '../types';
import { Bell, BellOff, ShieldAlert, Thermometer, Droplets, Wind, AlertTriangle, CheckCircle2, Siren } from 'lucide-react';

interface AlertsViewProps {
  city: CityMetadata;
  wards: WardGeoData[];
}

export const AlertsView: React.FC<AlertsViewProps> = ({ city, wards }) => {
  const [lstThreshold, setLstThreshold] = useState(43);
  const [hsiThreshold, setHsiThreshold] = useState(70);
  const [notificationEnabled, setNotificationEnabled] = useState(true);

  // Active triggers
  const triggeredWards = wards.filter(
    w => w.lst >= lstThreshold || w.heatStressIndex >= hsiThreshold
  );

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-[#0b1329] text-slate-100 space-y-6">
      
      {/* Banner */}
      <div className="bg-[#111c3a] border border-slate-800 p-6 rounded-2xl shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-[10px] text-rose-400 font-mono tracking-widest uppercase block">Module 8 Early Warning System</span>
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <Siren className="w-5 h-5 text-rose-500 animate-pulse" /> Extreme Heat early Warning Center
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Configure automated IoT trigger points and municipal response sirens for areas experiencing critical air temperature stagnations or extreme Landsat thermal canyon traps.
          </p>
        </div>
        <button
          onClick={() => setNotificationEnabled(!notificationEnabled)}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
            notificationEnabled
              ? 'bg-rose-500 hover:bg-rose-600 text-white shadow-lg shadow-rose-900/40'
              : 'bg-slate-800 text-slate-400 border border-slate-700'
          }`}
        >
          {notificationEnabled ? <Bell className="w-4 h-4 animate-bounce" /> : <BellOff className="w-4 h-4" />}
          {notificationEnabled ? 'Broadcasting Active' : 'Broadcasts Muted'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Trigger Configuration */}
        <div className="lg:col-span-5 bg-[#111c3a] border border-slate-800 p-5 rounded-2xl space-y-6 shadow-xl">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-400" /> IoT Trigger Calibration
          </h3>

          <div className="space-y-5">
            {/* LST Threshold */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-bold flex items-center gap-1">
                  <Thermometer className="w-4 h-4 text-red-400" /> Peak Land Surface Temp (LST) Limit
                </span>
                <span className="text-rose-400 font-mono font-bold bg-rose-500/10 px-2.5 py-0.5 rounded border border-rose-500/20">
                  {lstThreshold}°C
                </span>
              </div>
              <input
                type="range"
                min="38"
                max="48"
                step="0.5"
                value={lstThreshold}
                onChange={(e) => setLstThreshold(Number(e.target.value))}
                className="w-full accent-rose-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>38°C (Mild)</span>
                <span>48°C (Critical)</span>
              </div>
            </div>

            {/* Heat Stress Index Threshold */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-bold flex items-center gap-1">
                  <AlertTriangle className="w-4 h-4 text-orange-400" /> Heat Stress Index (HSI) Limit
                </span>
                <span className="text-orange-400 font-mono font-bold bg-orange-500/10 px-2.5 py-0.5 rounded border border-orange-500/20">
                  {hsiThreshold} / 100
                </span>
              </div>
              <input
                type="range"
                min="55"
                max="85"
                step="1"
                value={hsiThreshold}
                onChange={(e) => setHsiThreshold(Number(e.target.value))}
                className="w-full accent-orange-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>55 Score (Moderate)</span>
                <span>85 Score (Lethal)</span>
              </div>
            </div>

            <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3.5 text-xs text-slate-400">
              <span className="text-cyan-400 font-mono font-bold text-[10px] uppercase block">Municipal Action Triggers</span>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <p>Deploy cool water misting canons when LST threshold is breached.</p>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <p>Open cooling refuge centers across high risk sector wards.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Active Violations Table */}
        <div className="lg:col-span-7 bg-[#111c3a] border border-slate-800 p-5 rounded-2xl flex flex-col justify-between shadow-xl">
          <div>
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Bell className="w-4 h-4 text-rose-500" /> Active Wards Under Siren Warning
              </h3>
              <span className="text-[10px] bg-rose-500/20 text-rose-400 font-mono border border-rose-500/30 px-2.5 py-1 rounded-md font-bold animate-pulse">
                {triggeredWards.length} SECTOR BREACHES
              </span>
            </div>

            <div className="overflow-y-auto max-h-[340px] space-y-2 pr-1">
              {triggeredWards.length === 0 ? (
                <div className="text-center py-12 text-slate-500 text-xs">
                  ✨ Excellent: All wards are operating within calibrated thermal bounds.
                </div>
              ) : (
                triggeredWards.map((w) => (
                  <div
                    key={w.id}
                    className="p-3 bg-rose-950/20 border border-rose-900/40 rounded-xl flex items-center justify-between text-xs"
                  >
                    <div>
                      <h4 className="font-bold text-white flex items-center gap-2">
                        {w.name}
                        <span className="px-1.5 py-0.2 text-[9px] bg-red-600/20 text-red-400 border border-red-500/30 font-bold rounded uppercase">
                          SIREN
                        </span>
                      </h4>
                      <p className="text-[10px] text-slate-400 mt-1">
                        Sector Code: {w.sector} | Vulnerable Pop density: {w.popDensity} persons/km²
                      </p>
                    </div>
                    <div className="flex items-center gap-4 text-right font-mono">
                      <div>
                        <span className="text-[9px] text-slate-500 block uppercase">LST Temp</span>
                        <span className="text-red-400 font-black text-sm">{w.lst}°C</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-500 block uppercase">Stress Index</span>
                        <span className="text-orange-400 font-black text-sm">{w.heatStressIndex}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 text-[10px] text-slate-500 font-mono leading-relaxed">
            🚨 Warnings are synced in real-time with emergency corporation dashboards across India.
          </div>
        </div>
      </div>

    </div>
  );
};
