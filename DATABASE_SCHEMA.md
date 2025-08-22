# Database Schema Documentation

## Overview
Comprehensive database schema for the Fishing Intelligence Application with proper security, indexing, and relationships.

## Tables

### profiles
User profile information
- `id` (UUID, Primary Key)
- `user_id` (TEXT, References auth.users)
- `name` (TEXT)
- `email` (TEXT)
- `home_port` (JSONB)
- `home_center` (JSONB)
- `preferences` (JSONB)
- `created_at`, `updated_at` (TIMESTAMPTZ)

### catch_logs
Individual fishing catch records
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key)
- `species`, `weight`, `length`
- `latitude`, `longitude`
- `water_temp`, `water_depth`, `depth`
- `weather_conditions`, `bait_used`, `technique`
- `notes`, `photo_url`
- `caught_at`, `created_at`

### fishing_reports
Comprehensive fishing trip reports
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key)
- `latitude`, `longitude`
- `species`, `quantity`, `weight_lbs`
- `fishing_method`, `bait_used`
- `water_depth_ft`, `water_temp_f`
- `weather_conditions`, `tide_stage`
- `success_rating` (1-10)
- `notes`, `photo_urls[]`
- `is_public` (BOOLEAN)
- `created_at`, `updated_at`

### ocean_predictions
ML-generated ocean condition predictions
- `id` (UUID, Primary Key)
- `latitude`, `longitude`
- `prediction_date`
- `sst_celsius`, `chlorophyll_mg_m3`, `salinity_psu`
- `current_speed_ms`, `current_direction_deg`
- `wave_height_m`, `wind_speed_ms`, `wind_direction_deg`
- `fishing_score`, `confidence_score`
- `model_version`
- `created_at`

## Security (RLS Policies)

### User Data Protection
- Users can only access their own profiles, catch logs, and reports
- Public reports are visible to all users
- Ocean predictions are publicly readable

### Indexes
- Spatial indexes on latitude/longitude columns
- Time-based indexes on created_at and prediction_date
- User-based indexes for efficient user data queries
- Species indexes for fishing data analysis

## Triggers
- Automatic `updated_at` timestamp updates
- Data validation triggers for coordinates and measurements