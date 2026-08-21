
function generateAdvisory({ field, cropCycle, latestTelemetry }) {
  let irrigation = {
    recommendation: "No irrigation required.",
    priority: "LOW"
  };

  if (latestTelemetry.moisture < 30) {
    irrigation = {
      recommendation: "Soil moisture is low. Irrigate the field immediately.",
      priority: "HIGH"
    };
  }

  let fertilizer = {
    recommendation: "NPK levels are within acceptable range.",
    priority: "LOW"
  };

  if (
    latestTelemetry.nitrogen < 25 ||
    latestTelemetry.phosphorus < 20 ||
    latestTelemetry.potassium < 50
  ) {
    fertilizer = {
      recommendation: "Apply balanced NPK fertilizer.",
      priority: "MEDIUM"
    };
  }

  let phHealth = {
    recommendation: "Soil pH is optimal.",
    priority: "LOW"
  };

  if (latestTelemetry.ph < 5.5) {
    phHealth = {
      recommendation: "Soil is acidic. Apply agricultural lime.",
      priority: "MEDIUM"
    };
  } else if (latestTelemetry.ph > 7.5) {
    phHealth = {
      recommendation: "Soil is alkaline. Apply gypsum or sulfur.",
      priority: "MEDIUM"
    };
  }

  return {
    timestamp: new Date().toISOString(),

    field: {
      id: field.id,
      name: field.name,
      farmer: field.farmerName
    },

    cropContext: {
      crop: cropCycle.cropKey,
      sowingDate: cropCycle.sowingDate,
      status: cropCycle.status
    },

    telemetrySnapshot: latestTelemetry,

    advisories: {
      irrigation,
      fertilizer,
      phHealth
    }
  };
}

module.exports = {
  generateAdvisory
};