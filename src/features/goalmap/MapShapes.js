export const WORLD_TOPO_URL = "https://unpkg.com/world-atlas@2.0.2/countries-110m.json";

export const TARGET_CONTINENTS = {
  "NA": {
    name: "North America",
    code: "NA",
    coordinates: [-100, 40],
    stateMapUrl: "https://unpkg.com/us-atlas@3.0.0/states-10m.json",
    topoKey: "states",
    drillDownConfig: { center: [0, 0], scale: 600, projection: "geoAlbersUsa" }
  },
  "SA": {
    name: "South America",
    code: "SA",
    coordinates: [-60, -15],
    geoJsonUrl: WORLD_TOPO_URL,
    topoKey: "countries",
    drillDownConfig: { center: [-60, -20], scale: 350, projection: "geoMercator" }
  },
  "EU": {
    name: "Europe",
    code: "EU",
    coordinates: [15, 50],
    geoJsonUrl: WORLD_TOPO_URL,
    topoKey: "countries",
    drillDownConfig: { center: [15, 50], scale: 500, projection: "geoMercator" }
  },
  "AF": {
    name: "Africa",
    code: "AF",
    coordinates: [20, 0],
    geoJsonUrl: WORLD_TOPO_URL,
    topoKey: "countries",
    drillDownConfig: { center: [20, 0], scale: 350, projection: "geoMercator" }
  },
  "AS": {
    name: "Asia",
    code: "AS",
    coordinates: [90, 40],
    geoJsonUrl: WORLD_TOPO_URL,
    topoKey: "countries",
    drillDownConfig: { center: [90, 35], scale: 300, projection: "geoMercator" }
  },
  "OC": {
    name: "Oceania",
    code: "OC",
    coordinates: [135, -25],
    geoJsonUrl: WORLD_TOPO_URL,
    topoKey: "countries",
    drillDownConfig: { center: [135, -25], scale: 400, projection: "geoMercator" }
  }
};

export const CONTINENT_COLORS = {
  default: '#c4b5fd',
  hover: '#a78bfa',
  targetGlow: '#7c3aed',
  hasGoal: 'rgba(124,58,237,0.2)'
};
