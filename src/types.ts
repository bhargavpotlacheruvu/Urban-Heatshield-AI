export type CityId = 'delhi' | 'mumbai' | 'bengaluru' | 'chennai' | 'kolkata' | 'hyderabad' | 'ahmedabad' | 'pune' | 'jaipur' | 'surat';

export interface CityMetadata {
  id: CityId;
  name: string;
  state: string;
  lat: number;
  lng: number;
  zoom: number;
  population: string;
  areaSqKm: number;
  avgCurrentLST: number;
  historicalBaseLST: number;
  treeCoverPct: number;
  buildingDensityPct: number;
  pm25: number;
  rmse: number;
  mae: number;
  r2: number;
  description: string;
}

export type SeverityLevel = 'Low' | 'Moderate' | 'High' | 'Extreme';

export interface WardGeoData {
  id: string;
  name: string;
  cityId: CityId;
  sector: string;
  lat: number;
  lng: number;
  bounds: [number, number][]; // polygon coordinates
  lst: number; // Land Surface Temp °C
  airTemp: number; // °C
  humidity: number; // %
  windSpeed: number; // km/h
  popDensity: number; // per sq km
  buildingDensity: number; // % (0-100)
  vegetationCover: number; // % (NDVI based 0-100)
  albedo: number; // 0-1 reflectivity
  pm25: number; // µg/m³
  heatStressIndex: number; // computed 0-100
  severity: SeverityLevel;
  shapDrivers: {
    buildingDensity: number;
    vegetation: number;
    humidity: number;
    pollution: number;
    albedo: number;
    windSpeed: number;
  };
}

export type MapLayerType = 'lst' | 'vegetation' | 'pollution' | 'popDensity' | 'buildingDensity' | 'heatStress';

export interface DriverContribution {
  factor: string;
  percentage: number;
  shapValue: number;
  description: string;
  color: string;
}

export interface ModelEvaluation {
  modelName: 'XGBoost' | 'LightGBM' | 'Random Forest';
  rmse: number;
  mae: number;
  r2Score: number;
  trainingTimeSec: number;
  physicsComplianceScore: number;
  predictedLST: number;
  confidence: number;
}

export interface PhysicsConstraintRule {
  rule: string;
  condition: string;
  compliance: boolean;
  impactMsg: string;
}

export interface SimulationParams {
  treeCoverIncrease: number; // 0 to 50 %
  coolRoofsPct: number; // 0 to 100 %
  reflectiveSurfacesPct: number; // 0 to 100 %
  urbanParksAdded: number; // count 0 to 20
  waterBodiesAdded: number; // count 0 to 10
}

export interface SimulationResult {
  currentTemp: number;
  predictedTemp: number;
  tempReduction: number; // °C
  currentStressScore: number;
  predictedStressScore: number;
  percentageReduction: number;
  breakdown: {
    treeCoverImpact: number;
    coolRoofsImpact: number;
    reflectiveImpact: number;
    parksImpact: number;
    waterImpact: number;
  };
}

export interface OptimizationConstraints {
  availableLandAcres: number;
  maxBudgetCrores: number;
  targetPopDensityPriority: boolean;
  prioritizeVulnerableWards: boolean;
}

export interface OptimizedInterventionPlan {
  recommendedStrategy: string;
  recommendedPlacementWards: string[];
  estimatedTempReduction: number; // °C
  priorityScore: number; // %
  implementationCost: 'Low' | 'Medium' | 'High';
  estimatedCostCrores: number;
  roiCoolingPerCrore: number;
  actionItems: string[];
}

export interface TopCityRank {
  rank: number;
  city: string;
  state: string;
  peakLST: number;
  stressCategory: SeverityLevel;
  primaryDriver: string;
}
