import type { PropertyListing } from '@/lib/types/database';

export interface ScoreWeights {
  fibre_proximity: number;
  power_proximity: number;
  capacity_fit: number;
  plot_area_fit: number;
  price_fit: number;
  planning_score: number;
}

export interface ScoreFactors {
  fibre_proximity: number;
  power_proximity: number;
  capacity_fit: number;
  plot_area_fit: number;
  price_fit: number;
  planning_score: number;
}

export interface PropertyScore {
  total: number;
  factors: ScoreFactors;
  weights: ScoreWeights;
}

// Default scoring weights
export const DEFAULT_WEIGHTS: ScoreWeights = {
  fibre_proximity: 0.25,
  power_proximity: 0.25,
  capacity_fit: 0.20,
  plot_area_fit: 0.10,
  price_fit: 0.10,
  planning_score: 0.10,
};

// Scoring parameters
const SCORING_PARAMS = {
  max_fibre_distance: 5000, // 5km max distance for full score
  max_power_distance: 10000, // 10km max distance for full score
  target_plot_area: { min: 5000, max: 50000 }, // 0.5 - 5 hectares
  target_price: { min: 500000, max: 5000000 }, // £500k - £5M
  min_capacity_mva: 10, // Minimum 10 MVA capacity
};

/**
 * Normalize a value to 0-1 range with optional inversion
 */
function normalize(
  value: number,
  min: number,
  max: number,
  invert: boolean = false
): number {
  if (value < min) return invert ? 1 : 0;
  if (value > max) return invert ? 0 : 1;
  
  const normalized = (value - min) / (max - min);
  return invert ? 1 - normalized : normalized;
}

/**
 * Calculate fibre proximity score (closer is better)
 */
function calculateFibreScore(roadMetersToFibre?: number): number {
  if (!roadMetersToFibre) return 0;
  
  // Full score for <1km, zero score for >5km
  return normalize(roadMetersToFibre, 0, SCORING_PARAMS.max_fibre_distance, true);
}

/**
 * Calculate power proximity score (closer is better)
 */
function calculatePowerScore(roadMetersToSubstation?: number): number {
  if (!roadMetersToSubstation) return 0;
  
  // Full score for <2km, zero score for >10km
  return normalize(roadMetersToSubstation, 0, SCORING_PARAMS.max_power_distance, true);
}

/**
 * Calculate capacity fit score
 */
function calculateCapacityScore(availableMva?: number): number {
  if (!availableMva) return 0;
  
  // Penalty if insufficient capacity
  if (availableMva < SCORING_PARAMS.min_capacity_mva) {
    return availableMva / SCORING_PARAMS.min_capacity_mva;
  }
  
  // Full score for adequate capacity, diminishing returns for excess
  return Math.min(1, 0.8 + (availableMva - SCORING_PARAMS.min_capacity_mva) / 100);
}

/**
 * Calculate plot area fit score (logistic fit to target range)
 */
function calculatePlotAreaScore(plotAreaSqm?: number): number {
  if (!plotAreaSqm) return 0;
  
  const { min, max } = SCORING_PARAMS.target_plot_area;
  
  // Below minimum: score based on how close to minimum
  if (plotAreaSqm < min) {
    return plotAreaSqm / min;
  }
  
  // Within range: full score
  if (plotAreaSqm <= max) {
    return 1;
  }
  
  // Above maximum: diminishing score
  const excess = plotAreaSqm - max;
  return Math.max(0.3, 1 - (excess / max));
}

/**
 * Calculate price fit score (closer to target is better)
 */
function calculatePriceScore(priceGbp?: number): number {
  if (!priceGbp) return 0.5; // Neutral score for missing price
  
  const { min, max } = SCORING_PARAMS.target_price;
  
  // Below minimum: might be too cheap/suspect
  if (priceGbp < min) {
    return 0.6 + (priceGbp / min) * 0.4;
  }
  
  // Within range: full score
  if (priceGbp <= max) {
    return 1;
  }
  
  // Above maximum: diminishing score
  const ratio = priceGbp / max;
  return Math.max(0.1, 1 / ratio);
}

/**
 * Calculate planning score (0-1, higher is better)
 */
function calculatePlanningScore(planningScore?: number): number {
  return planningScore || 0.5; // Default neutral score
}

/**
 * Calculate overall property suitability score
 */
export function calculatePropertyScore(
  listing: PropertyListing,
  customWeights?: Partial<ScoreWeights>
): PropertyScore {
  const weights = { ...DEFAULT_WEIGHTS, ...customWeights };
  
  // Calculate individual factor scores
  const factors: ScoreFactors = {
    fibre_proximity: calculateFibreScore(listing.road_m_to_fibre),
    power_proximity: calculatePowerScore(listing.road_m_to_substation),
    capacity_fit: calculateCapacityScore(listing.substation_capacity_mva),
    plot_area_fit: calculatePlotAreaScore(listing.plot_area_sqm),
    price_fit: calculatePriceScore(listing.price_gbp),
    planning_score: calculatePlanningScore(listing.planning_score),
  };
  
  // Calculate weighted total score
  const total = Object.entries(factors).reduce((sum, [key, value]) => {
    const weight = weights[key as keyof ScoreWeights];
    return sum + (value * weight);
  }, 0);
  
  return {
    total: Math.round(total * 100) / 100, // Round to 2 decimal places
    factors,
    weights,
  };
}

/**
 * Get human-readable explanation of score factors
 */
export function explainScore(score: PropertyScore): string[] {
  const explanations: string[] = [];
  
  if (score.factors.fibre_proximity > 0.8) {
    explanations.push('✅ Excellent fibre connectivity');
  } else if (score.factors.fibre_proximity > 0.5) {
    explanations.push('⚠️ Moderate fibre distance');
  } else {
    explanations.push('❌ Poor fibre connectivity');
  }
  
  if (score.factors.power_proximity > 0.8) {
    explanations.push('✅ Close to power infrastructure');
  } else if (score.factors.power_proximity > 0.5) {
    explanations.push('⚠️ Moderate power distance');
  } else {
    explanations.push('❌ Far from power infrastructure');
  }
  
  if (score.factors.plot_area_fit > 0.8) {
    explanations.push('✅ Optimal plot size');
  } else if (score.factors.plot_area_fit > 0.5) {
    explanations.push('⚠️ Acceptable plot size');
  } else {
    explanations.push('❌ Suboptimal plot size');
  }
  
  return explanations;
}