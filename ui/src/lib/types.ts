export interface BlueprintKpi {
  label: string;
  valueOffPeak: string;
  valuePeak?: string;
  accent?: "default" | "primary" | "warning" | "dynamic";
}

export interface BlueprintActor {
  id?: string;
  name: string;
  label?: string;
  color?: string;
}

export interface CustomerStep {
  num: number | string;
  text: string;
}

export interface CustomerFlow {
  label?: string | null;
  connectorBefore?: string | null;
  color?: string;
  steps?: CustomerStep[];
}

export interface ActionStep {
  step?: string;
  actor: string;
  text: string;
}

export interface SupportItem {
  actor: string;
  text: string;
}

export interface InventoryMappingEntry {
  actor: string;
  action: string;
  items?: string[];
}

export interface WaitDesign {
  preProcessAck?: string;
  occupiedStrategy?: string;
  explanationCopy?: string;
  completionFeedback?: string;
}

export interface RecoveryPlaybook {
  trigger: string;
  owner: string;
  sla: string;
  action: string;
  compensation?: string;
}

export interface StageFailPointItem {
  title: string;
  failPoint: string;
  mitigation?: string;
  recovery?: RecoveryPlaybook;
}

export interface BlueprintStage {
  id: number | string;
  code: string;
  name: string;
  en?: string;
  goal: string;
  timeOffPeak: string;
  timePeak: string;
  maxOff?: number | null;
  maxPeak?: number | null;
  isStayPhase?: boolean;
  isBottleneck?: boolean;
  physicalEvidence?: string[];
  digitalEvidence?: string[];
  customerFlows?: CustomerFlow[];
  frontstageSteps?: ActionStep[];
  backstageSteps?: ActionStep[];
  support?: SupportItem[];
  failPoint?: string;
  mitigation?: string;
  failPointsList?: StageFailPointItem[];
  inventoryMapping?: InventoryMappingEntry[];
  cxRole?: "hygiene" | "signature-peak" | "positive-ending";
  emotion?: number | null;
  emotionNote?: string;
  peakEndTag?: string;
  waitDesign?: WaitDesign;
  recoveryPlaybook?: RecoveryPlaybook;
}

export interface InventoryCatalogItem {
  id?: string;
  item: string;
  cat: string;
  actor: string;
  action: string;
  stage: string;
  cycle: string;
}

export interface BlueprintFailPoint {
  stage: string;
  title: string;
  impact: string;
  fix: string;
}

export interface ExperiencePromise {
  headline: string;
  pillars?: string[];
  antiPatterns?: string[];
}

export interface TargetPersona {
  name: string;
  jtbd: string;
  edgeOutcome?: string;
}

export interface ScorecardRow {
  metric: string;
  category?: string;
  baseline?: string;
  target: string;
  cadence?: string;
  owner?: string;
}

export interface ValidationRow {
  stage: string;
  dropOffSignal: string;
  researchQuestion: string;
  method?: string;
  cadence?: string;
}

export interface BlueprintLocaleData {
  lang?: string;
  title: string;
  subtitle?: string;
  operationalContext?: string;
  durationNote?: string;
  businessModel: string;
  location: string;
  offPeakLabel?: string;
  peakLabel?: string;
  peakDescription?: string;
  timeUnit?: string;
  stayPhaseNote?: string;
  uiLabels?: Record<string, string | string[]>;
  kpis?: BlueprintKpi[];
  actors?: BlueprintActor[];
  stages?: BlueprintStage[];
  inventoryCatalog?: InventoryCatalogItem[];
  failPoints?: BlueprintFailPoint[];
  experiencePromise?: ExperiencePromise;
  targetPersonas?: TargetPersona[];
  cxScorecard?: ScorecardRow[];
  validationPlan?: ValidationRow[];
}

export interface BlueprintPayload {
  defaultLang: string;
  locales: Record<string, BlueprintLocaleData>;
}

declare global {
  interface Window {
    __BLUEPRINT_PAYLOAD__?: BlueprintPayload;
  }
}
