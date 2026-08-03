/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { CityMetadata, WardGeoData, MapLayerType, SimulationParams, SimulationResult, OptimizationConstraints, OptimizedInterventionPlan } from './types';
import { INDIAN_CITIES, TOP_10_HOTTEST_CITIES, ALL_WARDS, GLOBAL_DRIVER_CONTRIBUTIONS, PHYSICS_RULES } from './data/mockDatabase';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { OverviewView } from './components/OverviewView';
import { DashboardMap } from './components/DashboardMap';
import { DriverAnalysisView } from './components/DriverAnalysisView';
import { SimulatorView } from './components/SimulatorView';
import { OptimizationView } from './components/OptimizationView';
import { AlertsView } from './components/AlertsView';
import { ReportView } from './components/ReportView';
import { SettingsView } from './components/SettingsView';
import { LayoutDashboard, Map, Layers, TrendingUp, Brain, Target, Bell, FileText, Settings } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'overview' | 'heatmaps' | 'materials' | 'analysis' | 'predictions' | 'optimization' | 'alerts' | 'reports' | 'settings'>('overview');
  const [selectedCity, setSelectedCity] = useState<CityMetadata>(INDIAN_CITIES[0]);
  const [activeLayer, setActiveLayer] = useState<MapLayerType>('lst');
  const [cityWards, setCityWards] = useState<WardGeoData[]>(ALL_WARDS.filter(w => w.cityId === INDIAN_CITIES[0].id));
  const [selectedWard, setSelectedWard] = useState<WardGeoData | null>(null);

  // Simulation & Optimization states for Report sync
  const [simResult, setSimResult] = useState<SimulationResult | null>(null);
  const [optResult, setOptResult] = useState<OptimizedInterventionPlan | null>(null);

  useEffect(() => {
    // Update wards when city changes
    const filtered = ALL_WARDS.filter(w => w.cityId === selectedCity.id);
    setCityWards(filtered);
    setSelectedWard(null);
  }, [selectedCity]);

  // Handler to run simulation API or local physics equation
  const handleRunSimulation = async (params: SimulationParams): Promise<SimulationResult> => {
    try {
      const res = await fetch('/api/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cityId: selectedCity.id, ...params })
      });
      const data = await res.json();
      setSimResult(data);
      return data;
    } catch (err) {
      // Fallback local physics computation
      const treeImpact = (params.treeCoverIncrease / 10) * 0.65;
      const roofsImpact = (params.coolRoofsPct / 50) * 2.1;
      const reflImpact = (params.reflectiveSurfacesPct / 50) * 1.1;
      const parksImpact = params.urbanParksAdded * 0.12;
      const waterImpact = params.waterBodiesAdded * 0.25;

      const totalDrop = Math.round((treeImpact + roofsImpact + reflImpact + parksImpact + waterImpact) * 10) / 10;
      const predictedTemp = Math.round((selectedCity.avgCurrentLST - totalDrop) * 10) / 10;
      const currentStress = Math.min(100, Math.round((selectedCity.avgCurrentLST - 30) * 5.2));
      const predictedStress = Math.max(15, Math.round((predictedTemp - 30) * 5.2));
      const pctReduction = Math.round(((currentStress - predictedStress) / currentStress) * 100);

      const result: SimulationResult = {
        currentTemp: selectedCity.avgCurrentLST,
        predictedTemp,
        tempReduction: totalDrop,
        currentStressScore: currentStress,
        predictedStressScore: predictedStress,
        percentageReduction: pctReduction,
        breakdown: {
          treeCoverImpact: Math.round(treeImpact * 10) / 10,
          coolRoofsImpact: Math.round(roofsImpact * 10) / 10,
          reflectiveImpact: Math.round(reflImpact * 10) / 10,
          parksImpact: Math.round(parksImpact * 10) / 10,
          waterImpact: Math.round(waterImpact * 10) / 10
        }
      };
      setSimResult(result);
      return result;
    }
  };

  // Handler to run optimization ILP
  const handleRunOptimization = async (constraints: OptimizationConstraints): Promise<OptimizedInterventionPlan> => {
    try {
      const res = await fetch('/api/optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cityId: selectedCity.id, ...constraints })
      });
      const data = await res.json();
      setOptResult(data);
      return data;
    } catch (err) {
      // Fallback ILP
      const sortedWards = [...cityWards].sort((a, b) => b.heatStressIndex - a.heatStressIndex);
      const topVulnerable = sortedWards.slice(0, 4).map(w => w.name);
      let strategy = 'Universal Cool Roof Mandate + Miyawaki Urban Forests';
      let drop = 4.8;
      let cost = Math.min(constraints.maxBudgetCrores, 45);
      if (constraints.maxBudgetCrores >= 100) {
        strategy = 'Universal White Roofs + Urban Forest Corridors + Artificial Lakes Restoration';
        drop = 6.4;
        cost = 92;
      }
      const plan: OptimizedInterventionPlan = {
        recommendedStrategy: strategy,
        recommendedPlacementWards: topVulnerable,
        estimatedTempReduction: drop,
        priorityScore: 94,
        implementationCost: cost > 60 ? 'High' : 'Medium',
        estimatedCostCrores: cost,
        roiCoolingPerCrore: Number((drop / cost).toFixed(2)),
        actionItems: [
          `Enforce mandatory solar-reflective cool roof coatings across ${topVulnerable[0]}`,
          `Establish 15-meter wide Miyawaki urban forest buffers along primary traffic corridors`,
          `Restore natural stormwater retention basins in low-lying sector wards`,
          `Deploy IoT thermal sensors to monitor surface albedo degradation post-monsoon`
        ]
      };
      setOptResult(plan);
      return plan;
    }
  };

  // Initial dummy trigger for simResult and optResult
  useEffect(() => {
    handleRunSimulation({
      treeCoverIncrease: 20,
      coolRoofsPct: 50,
      reflectiveSurfacesPct: 25,
      urbanParksAdded: 5,
      waterBodiesAdded: 2
    });
    handleRunOptimization({
      availableLandAcres: 250,
      maxBudgetCrores: 50,
      targetPopDensityPriority: true,
      prioritizeVulnerableWards: true
    });
  }, [selectedCity]);

  const mockModels = [
    {
      modelName: 'XGBoost' as const,
      rmse: selectedCity.rmse,
      mae: selectedCity.mae,
      r2Score: selectedCity.r2,
      trainingTimeSec: 14.2,
      physicsComplianceScore: 99.4,
      predictedLST: selectedCity.avgCurrentLST - 2.1,
      confidence: 94.2
    },
    {
      modelName: 'LightGBM' as const,
      rmse: selectedCity.rmse + 0.04,
      mae: selectedCity.mae + 0.03,
      r2Score: selectedCity.r2 - 0.01,
      trainingTimeSec: 6.8,
      physicsComplianceScore: 97.1,
      predictedLST: selectedCity.avgCurrentLST - 2.0,
      confidence: 92.8
    },
    {
      modelName: 'Random Forest' as const,
      rmse: selectedCity.rmse + 0.28,
      mae: selectedCity.mae + 0.22,
      r2Score: selectedCity.r2 - 0.06,
      trainingTimeSec: 32.5,
      physicsComplianceScore: 88.5,
      predictedLST: selectedCity.avgCurrentLST - 1.6,
      confidence: 86.5
    }
  ];

  // Sidebar navigation configuration mapping
  const sidebarNavItems = [
    { id: 'overview' as const, label: 'Overview', icon: LayoutDashboard },
    { id: 'heatmaps' as const, label: 'Heat Maps', icon: Map },
    { id: 'materials' as const, label: 'Materials', icon: Layers },
    { id: 'analysis' as const, label: 'Analysis', icon: TrendingUp },
    { id: 'predictions' as const, label: 'Predictions', icon: Brain },
    { id: 'optimization' as const, label: 'Optimization', icon: Target },
    { id: 'alerts' as const, label: 'Alerts', icon: Bell },
    { id: 'reports' as const, label: 'Reports', icon: FileText },
    { id: 'settings' as const, label: 'Settings', icon: Settings },
  ];

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#0b1329] font-sans text-slate-100 select-none">
      {/* Top Header Navigation */}
      <Header
        cities={INDIAN_CITIES}
        selectedCity={selectedCity}
        onSelectCity={setSelectedCity}
      />

      {/* Main Split Body */}
      <main className="flex flex-1 overflow-hidden relative">
        
        {/* Left Vertical High-Tech Navigation Rail (Exact Match of the Image) */}
        <nav className="w-20 md:w-24 bg-[#0a1024] border-r border-slate-900 flex flex-col items-center py-4 shrink-0 select-none">
          <div className="flex flex-col gap-3 w-full px-2">
            {sidebarNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full py-3 rounded-xl flex flex-col items-center justify-center gap-1.5 transition-all duration-300 cursor-pointer ${
                    isActive
                      ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-black shadow-lg shadow-cyan-500/5'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40 border border-transparent'
                  }`}
                  title={item.label}
                  id={`nav-tab-${item.id}`}
                >
                  <Icon className={`w-5 h-5 transition-transform duration-300 ${isActive ? 'scale-110 text-cyan-400' : 'text-slate-400 group-hover:text-slate-200'}`} />
                  <span className="text-[9px] font-medium tracking-wide">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Content Container Area */}
        <div className="flex-1 flex overflow-hidden">
          
          {/* Persistent Layers Controller Sidebar - ONLY visible on Geospatial Heat Maps tab */}
          {activeTab === 'heatmaps' && (
            <Sidebar
              cities={INDIAN_CITIES}
              selectedCity={selectedCity}
              onSelectCity={setSelectedCity}
              activeLayer={activeLayer}
              setActiveLayer={setActiveLayer}
            />
          )}

          {/* Render Active Center View */}
          {activeTab === 'overview' && (
            <OverviewView
              selectedCity={selectedCity}
              wards={cityWards}
              onSelectWard={setSelectedWard}
              selectedWard={selectedWard}
            />
          )}

          {activeTab === 'heatmaps' && (
            <DashboardMap
              city={selectedCity}
              wards={cityWards}
              activeLayer={activeLayer}
              onSelectWard={setSelectedWard}
              selectedWard={selectedWard}
            />
          )}

          {activeTab === 'materials' && (
            <OverviewView
              selectedCity={selectedCity}
              wards={cityWards}
              onSelectWard={setSelectedWard}
              selectedWard={selectedWard}
            />
          )}

          {activeTab === 'analysis' && (
            <DriverAnalysisView
              city={selectedCity}
              contributions={GLOBAL_DRIVER_CONTRIBUTIONS}
              models={mockModels}
              physicsRules={PHYSICS_RULES}
            />
          )}

          {activeTab === 'predictions' && (
            <SimulatorView
              city={selectedCity}
              onRunSimulation={handleRunSimulation}
            />
          )}

          {activeTab === 'optimization' && (
            <OptimizationView
              city={selectedCity}
              onRunOptimization={handleRunOptimization}
            />
          )}

          {activeTab === 'alerts' && (
            <AlertsView
              city={selectedCity}
              wards={cityWards}
            />
          )}

          {activeTab === 'reports' && (
            <ReportView
              city={selectedCity}
              topHottestCities={TOP_10_HOTTEST_CITIES}
              simResult={simResult}
              optResult={optResult}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              city={selectedCity}
            />
          )}
        </div>
      </main>
    </div>
  );
}
