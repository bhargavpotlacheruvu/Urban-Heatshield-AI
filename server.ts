import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { INDIAN_CITIES, TOP_10_HOTTEST_CITIES, ALL_WARDS, GLOBAL_DRIVER_CONTRIBUTIONS, PHYSICS_RULES } from './src/data/mockDatabase.js';
import { GoogleGenAI } from '@google/genai';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API 1: Health
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'Urban HeatShield AI Physics Backend' });
  });

  // API 2: Cities Overview & Rankings
  app.get('/api/cities', (req, res) => {
    res.json({
      cities: INDIAN_CITIES,
      topHottest: TOP_10_HOTTEST_CITIES
    });
  });

  // API 3: City Wards GeoData
  app.get('/api/cities/:cityId/wards', (req, res) => {
    const { cityId } = req.params;
    const city = INDIAN_CITIES.find(c => c.id === cityId);
    if (!city) {
      return res.status(404).json({ error: 'City not found' });
    }
    const wards = ALL_WARDS.filter(w => w.cityId === cityId);
    res.json({ city, wards });
  });

  // API 4: Driver Analysis (SHAP Impact & Correlation)
  app.get('/api/drivers', (req, res) => {
    const correlationMatrix = [
      { name: 'LST', LST: 1.00, Veg: -0.84, Build: 0.89, Albedo: -0.76, PM25: 0.65, Hum: 0.42 },
      { name: 'Vegetation', LST: -0.84, Veg: 1.00, Build: -0.78, Albedo: 0.52, PM25: -0.48, Hum: 0.15 },
      { name: 'Building Den', LST: 0.89, Veg: -0.78, Build: 1.00, Albedo: -0.68, PM25: 0.72, Hum: 0.38 },
      { name: 'Albedo', LST: -0.76, Veg: 0.52, Build: -0.68, Albedo: 1.00, PM25: -0.35, Hum: -0.10 },
      { name: 'Pollution', LST: 0.65, Veg: -0.48, Build: 0.72, Albedo: -0.35, PM25: 1.00, Hum: 0.55 },
      { name: 'Humidity', LST: 0.42, Veg: 0.15, Build: 0.38, Albedo: -0.10, PM25: 0.55, Hum: 1.00 }
    ];

    res.json({
      contributions: GLOBAL_DRIVER_CONTRIBUTIONS,
      correlationMatrix
    });
  });

  // API 5: Physics-Informed ML Model Evaluations
  app.get('/api/models', (req, res) => {
    const evaluations = [
      {
        modelName: 'XGBoost',
        rmse: 0.84,
        mae: 0.52,
        r2Score: 0.912,
        trainingTimeSec: 14.2,
        physicsComplianceScore: 99.4,
        predictedLST: 42.8,
        confidence: 94.2
      },
      {
        modelName: 'LightGBM',
        rmse: 0.87,
        mae: 0.55,
        r2Score: 0.904,
        trainingTimeSec: 6.8,
        physicsComplianceScore: 97.1,
        predictedLST: 42.9,
        confidence: 92.8
      },
      {
        modelName: 'Random Forest',
        rmse: 1.12,
        mae: 0.78,
        r2Score: 0.845,
        trainingTimeSec: 32.5,
        physicsComplianceScore: 88.5,
        predictedLST: 43.4,
        confidence: 86.5
      }
    ];

    res.json({
      evaluations,
      physicsRules: PHYSICS_RULES
    });
  });

  // API 6: Cooling Scenario Simulator Physics Engine
  app.post('/api/simulate', (req, res) => {
    const { cityId, treeCoverIncrease = 0, coolRoofsPct = 0, reflectiveSurfacesPct = 0, urbanParksAdded = 0, waterBodiesAdded = 0 } = req.body;
    const city = INDIAN_CITIES.find(c => c.id === cityId) || INDIAN_CITIES[0];

    const currentTemp = city.avgCurrentLST;

    // Physics equations:
    // Tree cover: each 10% increase reduces LST by ~0.65°C
    const treeImpact = (treeCoverIncrease / 10) * 0.65;
    // Cool roofs: 50% coverage reduces LST by ~2.1°C
    const roofsImpact = (coolRoofsPct / 50) * 2.1;
    // Reflective surfaces: 50% coverage reduces by ~1.1°C
    const reflImpact = (reflectiveSurfacesPct / 50) * 1.1;
    // Urban parks: each park adds localized buffer (~0.12°C citywide avg drop)
    const parksImpact = urbanParksAdded * 0.12;
    // Water bodies: each water body adds ~0.25°C drop
    const waterImpact = waterBodiesAdded * 0.25;

    const totalDrop = Math.round((treeImpact + roofsImpact + reflImpact + parksImpact + waterImpact) * 10) / 10;
    const predictedTemp = Math.round((currentTemp - totalDrop) * 10) / 10;

    const currentStress = Math.min(100, Math.round((currentTemp - 30) * 5.2));
    const predictedStress = Math.max(15, Math.round((predictedTemp - 30) * 5.2));
    const pctReduction = Math.round(((currentStress - predictedStress) / currentStress) * 100);

    res.json({
      currentTemp,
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
    });
  });

  // API 7: Spatial Optimization Engine
  app.post('/api/optimize', (req, res) => {
    const { cityId, availableLandAcres = 250, maxBudgetCrores = 50, prioritizeVulnerableWards = true } = req.body;
    const city = INDIAN_CITIES.find(c => c.id === cityId) || INDIAN_CITIES[0];
    const wards = ALL_WARDS.filter(w => w.cityId === city.id);

    // Sort wards by severity / HSI
    const sortedWards = [...wards].sort((a, b) => b.heatStressIndex - a.heatStressIndex);
    const topVulnerable = sortedWards.slice(0, 4).map(w => w.name);

    // Calculate realistic optimal strategy based on budget and land
    let strategy = 'Green Roofs + Targeted Tree Corridors';
    let drop = 4.7;
    let costCrores = Math.min(maxBudgetCrores, 42);
    let priorityScore = 92;

    if (maxBudgetCrores >= 100) {
      strategy = 'Universal White-Reflective Roofs + Urban Forest Corridors + Artificial Lakes';
      drop = 6.2;
      costCrores = 95;
      priorityScore = 98;
    } else if (maxBudgetCrores <= 20) {
      strategy = 'Low-Cost Lime Reflective Roof Coating + Community Micro-Parks';
      drop = 2.8;
      costCrores = 18;
      priorityScore = 84;
    }

    res.json({
      recommendedStrategy: strategy,
      recommendedPlacementWards: topVulnerable,
      estimatedTempReduction: drop,
      priorityScore,
      implementationCost: costCrores > 60 ? 'High' : costCrores > 30 ? 'Medium' : 'Low',
      estimatedCostCrores: costCrores,
      roiCoolingPerCrore: Math.round((drop / costCrores) * 100) / 100,
      actionItems: [
        `Enforce mandatory solar-reflective cool roof coatings across ${topVulnerable[0]} and ${topVulnerable[1]}`,
        `Establish 15-meter wide Miyawaki urban forest buffers along primary traffic corridors`,
        `Restore natural stormwater retention basins in low-lying sector wards`,
        `Deploy IoT thermal sensors to monitor surface albedo degradation post-monsoon`
      ]
    });
  });

  // API 8: AI Policy Report Generator
  app.post('/api/ai-report', async (req, res) => {
    const { cityId, simResult, optResult } = req.body;
    const city = INDIAN_CITIES.find(c => c.id === cityId) || INDIAN_CITIES[0];

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      // Deterministic highly polished fallback
      return res.json({
        reportText: `EXECUTIVE CLIMATE ACTION REPORT: ${city.name.toUpperCase()}\n\n1. THERMAL VULNERABILITY ASSESSMENT\n${city.name} currently exhibits a severe average Land Surface Temperature (LST) of ${city.avgCurrentLST}°C, marking a +${(city.avgCurrentLST - city.historicalBaseLST).toFixed(1)}°C anomaly over historical baselines. Wards in dense commercial and industrial zones experience extreme apparent temperatures due to trapped shortwave radiation and Sky View Factor penalties.\n\n2. KEY DRIVER CONTRIBUTION (SHAP DECOMPOSITION)\nOur physics-informed XGBoost model identifies Building Density (29%) and Depleted Vegetation (23%) as the dominant heating drivers. High atmospheric PM2.5 (${city.pm25} µg/m³) further exacerbates urban greenhouse trapping.\n\n3. SIMULATED INTERVENTION IMPACT\nUnder the simulated scenario, implementing cool roofs and expanding canopy cover yields an estimated peak reduction of ${simResult?.tempReduction || 5.5}°C, lowering overall urban heat stress by ${simResult?.percentageReduction || 32}%.\n\n4. OPTIMIZED SPATIAL PLACEMENT\nTargeting immediate municipal funds (${optResult?.estimatedCostCrores || 42} Crores) toward high-risk wards (${optResult?.recommendedPlacementWards?.join(', ') || 'Central Sectors'}) achieves a priority score of ${optResult?.priorityScore || 92}%. Recommended primary action: ${optResult?.recommendedStrategy || 'Green Roofs + Tree Corridors'}.`
      });
    }

    try {
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `You are an expert Urban Climatologist and Geospatial AI Scientist. Write a formal, crisp 4-section Executive Climate Mitigation Report for the municipal corporation of ${city.name}, India.
      City Stats: Current Avg LST: ${city.avgCurrentLST}°C, Historical Base: ${city.historicalBaseLST}°C, Tree Cover: ${city.treeCoverPct}%, Building Density: ${city.buildingDensityPct}%.
      Simulation Reduction Achieved: -${simResult?.tempReduction || 5.5}°C.
      Optimal Strategy Recommended: ${optResult?.recommendedStrategy || 'Green Roofs + Tree Corridors'} in wards: ${optResult?.recommendedPlacementWards?.join(', ')}.
      Format with clean headings and bullet points. Keep it professional, data-backed, and direct.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
      });
      res.json({ reportText: response.text });
    } catch (err: any) {
      console.error('Gemini error:', err);
      res.json({
        reportText: `EXECUTIVE CLIMATE ACTION REPORT: ${city.name.toUpperCase()}\n\n1. THERMAL VULNERABILITY ASSESSMENT\n${city.name} currently exhibits an LST of ${city.avgCurrentLST}°C (+${(city.avgCurrentLST - city.historicalBaseLST).toFixed(1)}°C anomaly). Immediate intervention required in high-density wards.\n\n2. OPTIMIZED STRATEGY\nDeploying ${optResult?.recommendedStrategy || 'Cool Roofs'} in ${optResult?.recommendedPlacementWards?.[0] || 'high-risk sectors'} is projected to drop temperatures by ${simResult?.tempReduction || 4.7}°C.`
      });
    }
  });

  // Vite middleware for development vs static dist for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Urban HeatShield AI Server running on http://localhost:${PORT}`);
  });
}

startServer();
