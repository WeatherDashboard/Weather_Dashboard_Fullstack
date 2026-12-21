-- CreateEnum
CREATE TYPE "TemperatureUnit" AS ENUM ('celsius', 'fahrenheit');

-- CreateTable
CREATE TABLE "location_groups" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(40) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "location_groups_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "saved_locations" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "region" VARCHAR(120) NOT NULL DEFAULT '',
    "country" VARCHAR(120) NOT NULL DEFAULT '',
    "countryCode" VARCHAR(2) NOT NULL DEFAULT '',
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "label" VARCHAR(60),
    "groupId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "saved_locations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "weather_preferences" (
    "id" SERIAL NOT NULL,
    "unit" "TemperatureUnit" NOT NULL DEFAULT 'celsius',
    "defaultLocationId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "weather_preferences_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "forecast_cache" (
    "id" SERIAL NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "unit" "TemperatureUnit" NOT NULL,
    "payload" JSONB NOT NULL,
    "fetchedAt" TIMESTAMP(3) NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "forecast_cache_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "location_groups_name_key" ON "location_groups"("name");

-- CreateIndex
CREATE INDEX "saved_locations_groupId_name_idx" ON "saved_locations"("groupId", "name");

-- CreateIndex
CREATE INDEX "saved_locations_createdAt_idx" ON "saved_locations"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "saved_locations_latitude_longitude_key" ON "saved_locations"("latitude", "longitude");

-- CreateIndex
CREATE INDEX "weather_preferences_defaultLocationId_idx" ON "weather_preferences"("defaultLocationId");

-- CreateIndex
CREATE INDEX "forecast_cache_expiresAt_idx" ON "forecast_cache"("expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "forecast_cache_latitude_longitude_unit_key" ON "forecast_cache"("latitude", "longitude", "unit");

-- AddForeignKey
ALTER TABLE "saved_locations" ADD CONSTRAINT "saved_locations_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "location_groups"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "weather_preferences" ADD CONSTRAINT "weather_preferences_defaultLocationId_fkey" FOREIGN KEY ("defaultLocationId") REFERENCES "saved_locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;
