-- ============================================================
-- Soil Health Detail — PostgreSQL + PostGIS Database Schema
-- Production deployment schema (not used in mock version)
-- ============================================================

-- Enable PostGIS extension for geospatial queries
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pg_trgm; -- for text search

-- ============================================================
-- 1. SENSORS TABLE — IoT device registry
-- ============================================================
CREATE TABLE sensors (
    id              VARCHAR(32) PRIMARY KEY,         -- e.g. 'SENS-PB-001'
    device_type     VARCHAR(64) NOT NULL DEFAULT 'SoilProbe-v3',
    location        GEOMETRY(Point, 4326) NOT NULL,  -- PostGIS point (lat/lng)
    status          VARCHAR(16) NOT NULL DEFAULT 'active'
                    CHECK (status IN ('active', 'offline', 'maintenance')),
    battery_level   SMALLINT CHECK (battery_level BETWEEN 0 AND 100),
    signal_strength INTEGER,                          -- dBm
    firmware_ver    VARCHAR(16),
    calibration_date TIMESTAMPTZ,
    installed_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_seen_at    TIMESTAMPTZ,
    metadata        JSONB DEFAULT '{}'::jsonb,        -- flexible extra data
    
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Spatial index for fast proximity queries
CREATE INDEX idx_sensors_location ON sensors USING GIST (location);
CREATE INDEX idx_sensors_status ON sensors (status);

-- ============================================================
-- 2. SENSOR_READINGS TABLE — Time-series soil measurements
-- ============================================================
CREATE TABLE sensor_readings (
    id              BIGSERIAL PRIMARY KEY,
    sensor_id       VARCHAR(32) NOT NULL REFERENCES sensors(id) ON DELETE CASCADE,
    recorded_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    -- Core soil metrics
    ph              DECIMAL(4,2) CHECK (ph BETWEEN 0 AND 14),
    moisture        DECIMAL(5,2) CHECK (moisture BETWEEN 0 AND 100),  -- percentage
    nitrogen        INTEGER CHECK (nitrogen >= 0),                     -- kg/ha
    phosphorus      INTEGER CHECK (phosphorus >= 0),                   -- kg/ha
    potassium       INTEGER CHECK (potassium >= 0),                    -- kg/ha
    temperature     DECIMAL(5,2),                                       -- °C
    
    -- Sensor health
    battery_level   SMALLINT,
    signal_strength INTEGER,
    
    -- Data quality
    accuracy_ph     DECIMAL(3,2),
    accuracy_moisture DECIMAL(4,2),
    
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for time-series queries
CREATE INDEX idx_readings_sensor_time ON sensor_readings (sensor_id, recorded_at DESC);
CREATE INDEX idx_readings_time ON sensor_readings (recorded_at DESC);

-- Partition by month for performance (PostgreSQL 12+)
-- CREATE TABLE sensor_readings_2026_07 PARTITION OF sensor_readings
--   FOR VALUES FROM ('2026-07-01') TO ('2026-08-01');

-- ============================================================
-- 3. CROPS TABLE — Crop requirements database
-- ============================================================
CREATE TABLE crops (
    id              SERIAL PRIMARY KEY,
    name            VARCHAR(64) NOT NULL UNIQUE,
    name_hi         VARCHAR(128),                     -- Hindi name
    icon            VARCHAR(8),                        -- emoji
    season          VARCHAR(64),
    season_hi       VARCHAR(128),
    
    -- Ideal growing conditions (stored as ranges)
    ideal_ph        NUMRANGE NOT NULL,                 -- e.g. [5.5, 7.0]
    ideal_moisture  NUMRANGE NOT NULL,
    ideal_nitrogen  NUMRANGE NOT NULL,
    ideal_phosphorus NUMRANGE NOT NULL,
    ideal_potassium NUMRANGE NOT NULL,
    ideal_temperature NUMRANGE,
    
    -- Additional metadata
    description     TEXT,
    description_hi  TEXT,
    growing_tips    JSONB DEFAULT '[]'::jsonb,
    
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 4. REGIONAL_AVERAGES TABLE — Fallback data by region
-- ============================================================
CREATE TABLE regional_averages (
    id              SERIAL PRIMARY KEY,
    region_name     VARCHAR(64) NOT NULL,
    region_polygon  GEOMETRY(Polygon, 4326),           -- PostGIS polygon
    
    avg_ph          DECIMAL(4,2),
    avg_moisture    DECIMAL(5,2),
    avg_nitrogen    INTEGER,
    avg_phosphorus  INTEGER,
    avg_potassium   INTEGER,
    avg_temperature DECIMAL(5,2),
    
    sample_count    INTEGER DEFAULT 0,                  -- number of readings averaged
    last_updated    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_regional_polygon ON regional_averages USING GIST (region_polygon);

-- ============================================================
-- 5. ANALYSIS_LOGS TABLE — History of analyses performed
-- ============================================================
CREATE TABLE analysis_logs (
    id              BIGSERIAL PRIMARY KEY,
    lat             DECIMAL(9,6) NOT NULL,
    lng             DECIMAL(9,6) NOT NULL,
    location        GEOMETRY(Point, 4326) GENERATED ALWAYS AS (
                      ST_SetSRID(ST_MakePoint(lng, lat), 4326)
                    ) STORED,
    
    sensor_id       VARCHAR(32) REFERENCES sensors(id),
    is_regional_avg BOOLEAN NOT NULL DEFAULT false,
    
    -- Snapshot of readings at analysis time
    reading_data    JSONB NOT NULL,
    
    -- Results
    health_score    SMALLINT CHECK (health_score BETWEEN 0 AND 100),
    health_grade    VARCHAR(16),
    top_crops       JSONB,                             -- array of crop recommendations
    alerts          JSONB,                             -- array of alerts generated
    advice          JSONB,                             -- array of advice items
    
    analyzed_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_analysis_location ON analysis_logs USING GIST (location);
CREATE INDEX idx_analysis_time ON analysis_logs (analyzed_at DESC);

-- ============================================================
-- USEFUL QUERIES
-- ============================================================

-- Find sensors within 5km of a point
-- SELECT id, status, battery_level,
--        ST_Distance(location::geography, ST_SetSRID(ST_MakePoint(76.78, 30.73), 4326)::geography) AS distance_m
-- FROM sensors
-- WHERE ST_DWithin(location::geography, ST_SetSRID(ST_MakePoint(76.78, 30.73), 4326)::geography, 5000)
--   AND status = 'active'
-- ORDER BY distance_m ASC
-- LIMIT 5;

-- Get latest reading for a sensor
-- SELECT * FROM sensor_readings
-- WHERE sensor_id = 'SENS-PB-001'
-- ORDER BY recorded_at DESC
-- LIMIT 1;

-- Get 24-hour readings for a sensor
-- SELECT * FROM sensor_readings
-- WHERE sensor_id = 'SENS-PB-001'
--   AND recorded_at >= NOW() - INTERVAL '24 hours'
-- ORDER BY recorded_at ASC;

-- Find regional average for a point
-- SELECT * FROM regional_averages
-- WHERE ST_Contains(region_polygon, ST_SetSRID(ST_MakePoint(76.78, 30.73), 4326));
