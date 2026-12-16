import rawOntology from "../../../skills/service-blueprint-brainstorm/references/design-system-ontology.json";

export interface PrimitiveToken {
  cssVar: string;
  value: string;
  role: string;
  px?: number;
  formula?: string;
}

export interface SemanticToken {
  cssVar: string;
  aliasOf: string;
  usage: string;
}

export interface ComponentToken {
  cssVar: string;
  aliasOf: string;
  component: string;
}

export interface OntologyComponent {
  id: string;
  label: string;
  source: string;
  radixPrimitive?: string;
  file: string;
  variants?: string[];
  sizes?: string[];
  weights?: string[];
  states?: string[];
  tokens: string[];
  a11y: string;
}

export interface OntologyScreen {
  id: string;
  label: string;
  route: string;
  description: string;
}

export interface OntologyPattern {
  id: string;
  label: string;
  screen: string;
  description: string;
}

export interface OntologySlot {
  id: string;
  label: string;
  pattern: string;
  screen: string;
  allowedComponents: string[];
  maxItems: number;
  requiredTokens: string[];
}

export interface OntologyRule {
  id: string;
  label: string;
  severity: string;
  description: string;
}

export interface OntologyHierarchy {
  id: string;
  slot: string;
  rationale: string;
  order: { rank: number; usageId: string; emphasis: string }[];
}

export interface OntologyFlow {
  id: string;
  label: string;
  endGoal: string;
  steps: { step: number; screen: string; triggerUsageId: string; outcome: string }[];
}

export interface OntologyGate {
  id: string;
  permissions: string[];
  recordStatus: Record<string, string | number | boolean>;
  componentStates: Record<string, string>;
}

export interface OntologyRuling {
  id: string;
  title: string;
  decidedBy: string;
  decidedAt: string;
  scope: string;
  rationale: string;
  supersedes: string[];
}

export interface OntologySlotUsage {
  id: string;
  component: string;
  token: { color: string[]; radius: string[]; spacing: string[] };
  slot: string;
  pattern: string;
  rules: string[];
  hierarchy: { hierarchyId: string; rank: number };
  flow: { flowId: string; step: number };
  gate: string;
  ruling: string;
}

export interface DesignSystemOntology {
  ontologyMeta: {
    id: string;
    name: string;
    version: string;
    updatedAt: string;
    owlProfile: string;
    themeMode: string;
    primaryColor: string;
    baseSystem: string;
    companionOntology: string;
    purpose: string;
    typographyScale: {
      baselinePx: number;
      ratio: number;
      stepExponent: number;
      roundingGridPx: number;
      minFontSizePx: number;
      allowedSizesPx: number[];
    };
  };
  tokens: {
    primitive: {
      color: Record<string, PrimitiveToken>;
      typography: Record<string, PrimitiveToken>;
      radius: Record<string, PrimitiveToken>;
      spacing: Record<string, PrimitiveToken>;
      motion: Record<string, PrimitiveToken>;
    };
    semantic: {
      color: Record<string, SemanticToken>;
      typography: Record<string, SemanticToken>;
      radius: Record<string, SemanticToken>;
      spacing: Record<string, SemanticToken>;
      motion: Record<string, SemanticToken>;
    };
    component: Record<string, ComponentToken>;
  };
  components: OntologyComponent[];
  screens: OntologyScreen[];
  patterns: OntologyPattern[];
  slots: OntologySlot[];
  rules: OntologyRule[];
  hierarchies: OntologyHierarchy[];
  flows: OntologyFlow[];
  gates: OntologyGate[];
  rulings: OntologyRuling[];
  slotUsages: OntologySlotUsage[];
}

export const ONTOLOGY = rawOntology as unknown as DesignSystemOntology;

export function flattenPrimitives(): Record<string, PrimitiveToken> {
  return {
    ...ONTOLOGY.tokens.primitive.color,
    ...ONTOLOGY.tokens.primitive.typography,
    ...ONTOLOGY.tokens.primitive.radius,
    ...ONTOLOGY.tokens.primitive.spacing,
    ...ONTOLOGY.tokens.primitive.motion,
  };
}

export function flattenSemantics(): Record<string, SemanticToken> {
  return {
    ...ONTOLOGY.tokens.semantic.color,
    ...ONTOLOGY.tokens.semantic.typography,
    ...ONTOLOGY.tokens.semantic.radius,
    ...ONTOLOGY.tokens.semantic.spacing,
    ...ONTOLOGY.tokens.semantic.motion,
  };
}

export function resolveTokenChain(tokenKey: string): {
  key: string;
  cssVar: string;
  tier: "primitive" | "semantic" | "component";
  aliasChain: string[];
  resolvedValue: string;
} {
  const prims = flattenPrimitives();
  const sems = flattenSemantics();
  const cmps = ONTOLOGY.tokens.component;

  if (cmps[tokenKey]) {
    const c = cmps[tokenKey];
    const s = sems[c.aliasOf];
    const p = s ? prims[s.aliasOf] : undefined;
    return {
      key: tokenKey,
      cssVar: c.cssVar,
      tier: "component",
      aliasChain: [c.cssVar, s?.cssVar || c.aliasOf, p?.cssVar || s?.aliasOf || ""].filter(Boolean),
      resolvedValue: p?.value || "",
    };
  }
  if (sems[tokenKey]) {
    const s = sems[tokenKey];
    const p = prims[s.aliasOf];
    return {
      key: tokenKey,
      cssVar: s.cssVar,
      tier: "semantic",
      aliasChain: [s.cssVar, p?.cssVar || s.aliasOf].filter(Boolean),
      resolvedValue: p?.value || "",
    };
  }
  const p = prims[tokenKey];
  return {
    key: tokenKey,
    cssVar: p?.cssVar || tokenKey,
    tier: "primitive",
    aliasChain: [p?.cssVar || tokenKey],
    resolvedValue: p?.value || "",
  };
}

export function isColorValue(val: string): boolean {
  return /^#([0-9a-f]{3,8})$/i.test(val.trim()) || val.trim().startsWith("rgba(");
}
