export type HealthStatus = 'Healthy' | 'Mild' | 'Moderate' | 'Severe' | 'Unknown';

export type PathogenType =
  | 'Fungal'
  | 'Bacterial'
  | 'Viral'
  | 'Oomycete'
  | 'Pest'
  | 'Abiotic'
  | 'Healthy'
  | 'Indeterminate';

export interface AffectedRegion {
  label: string;
  xPercent: number;
  yPercent: number;
  radiusPercent: number;
  severity: 'low' | 'medium' | 'high';
}

export interface DifferentialDiagnosis {
  name: string;
  scientificName: string;
  likelihoodPercent: number;
  distinguishingNote: string;
}

export interface OptimalSpreadConditions {
  tempRangeC: string;
  humidityPercent: string;
  vector: string;
}

export interface PlantDiagnosis {
  isPlantSpecimen: boolean;
  rejectionReason: string;
  identifiedPlant: string;
  healthStatus: HealthStatus;
  diseaseName: string;
  scientificName: string;
  pathogenType: PathogenType;
  confidencePercent: number;
  affectedAreaPercent: number;
  summary: string;
  observedSymptoms: string[];
  affectedRegions: AffectedRegion[];
  differentialDiagnoses: DifferentialDiagnosis[];
  immediateActions: string[];
  organicTreatments: string[];
  chemicalControls: string[];
  preventionMeasures: string[];
  optimalSpreadConditions: OptimalSpreadConditions;
}

export interface SpecimenContext {
  cropHint: string;
  growthStage: string;
  environment: string;
}

export interface SampleSpecimen {
  id: string;
  title: string;
  hostCrop: string;
  botanicalName: string;
  imageUrl: string;
  fieldNote: string;
  defaultEnvironment: string;
  defaultStage: string;
}

export interface ScanRecord {
  id: string;
  timestamp: string;
  specimenLabel: string;
  thumbnailDataUrl: string;
  context: SpecimenContext;
  diagnosis: PlantDiagnosis;
}

export interface FollowUpEntry {
  id: string;
  question: string;
  answer: string;
  timestamp: string;
}

export interface PathologyGuideEntry {
  id: string;
  diseaseName: string;
  scientificName: string;
  pathogenType: PathogenType;
  primaryHosts: string;
  keyMarkers: string;
  favorableTempC: string;
  favorableHumidity: string;
  primaryControl: string;
}
