import { z } from 'zod';

// City search validation schemas
export const CreateCitySearchSchema = z.object({
  cities: z.array(z.string().min(1)).min(1).max(50),
  filters: z.object({
    price_min: z.number().positive().optional(),
    price_max: z.number().positive().optional(),
    plot_min: z.number().positive().optional(),
    building_min: z.number().positive().optional(),
    radius_km: z.number().positive().max(100).optional(),
  }).optional(),
});

export type CreateCitySearchInput = z.infer<typeof CreateCitySearchSchema>;

// Scoring validation schemas
export const ScoreWeightsSchema = z.object({
  fibre_proximity: z.number().min(0).max(1).default(0.25),
  power_proximity: z.number().min(0).max(1).default(0.25),
  capacity_fit: z.number().min(0).max(1).default(0.2),
  plot_area_fit: z.number().min(0).max(1).default(0.1),
  price_fit: z.number().min(0).max(1).default(0.1),
  planning_score: z.number().min(0).max(1).default(0.1),
});

export const ScoreListingsSchema = z.object({
  listing_ids: z.array(z.string().uuid()).min(1).max(100),
  weights: ScoreWeightsSchema.optional(),
});

export type ScoreListingsInput = z.infer<typeof ScoreListingsSchema>;

// Email validation schemas
export const EmailAgentSchema = z.object({
  listing_id: z.string().uuid(),
  message: z.string().max(2000).optional(),
  sender_name: z.string().min(1).max(100),
  sender_email: z.string().email(),
  sender_phone: z.string().regex(/^[\d\s\+\-\(\)]+$/).optional(),
});

export type EmailAgentInput = z.infer<typeof EmailAgentSchema>;

export const EmailDNOSchema = z.object({
  listing_id: z.string().uuid(),
  capacity_required_mva: z.number().positive().max(1000),
  timeline: z.string().min(1).max(200),
  sender_name: z.string().min(1).max(100),
  sender_company: z.string().min(1).max(200),
  sender_email: z.string().email(),
});

export type EmailDNOInput = z.infer<typeof EmailDNOSchema>;

// Query parameter schemas
export const CitySearchResultsQuerySchema = z.object({
  city: z.string().optional(),
  page: z.coerce.number().positive().default(1),
  limit: z.coerce.number().positive().max(100).default(20),
  sort: z.enum(['score', 'price', 'fibre_distance', 'power_distance']).default('score'),
  order: z.enum(['asc', 'desc']).default('desc'),
});

export type CitySearchResultsQuery = z.infer<typeof CitySearchResultsQuerySchema>;