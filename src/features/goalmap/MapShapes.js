export const WORLD_TOPO_URL = "https://unpkg.com/world-atlas@2.0.2/countries-110m.json";

// We identify target countries by their ISO UN numeric codes from the world-atlas dataset.
// ISO 840: USA, ISO 076: Brazil, ISO 036: Australia, ISO 356: India, ISO 710: South Africa
export const TARGET_COUNTRIES = {
  "840": {
    name: "United States",
    code: "USA",
    stateMapUrl: "https://unpkg.com/us-atlas@3.0.0/states-10m.json",
    // us-atlas uses a different structure, the object key for states is 'states'
    topoKey: "states"
  },
  "076": {
    name: "Brazil",
    code: "BRA",
    // We can use a geojson for Brazil
    geoJsonUrl: "https://raw.githubusercontent.com/codeforamerica/click_that_hood/master/public/data/brazil-states.geojson"
  },
  "036": {
    name: "Australia",
    code: "AUS",
    geoJsonUrl: "https://raw.githubusercontent.com/tonywr71/GeoJSON-labels/master/geojson/au-states.json"
  },
  "356": {
    name: "India",
    code: "IND",
    geoJsonUrl: "https://raw.githubusercontent.com/Subhash9325/GeoJson-Data-of-Indian-States/master/Indian_States" // This is a common raw geojson
  },
  "710": {
    name: "South Africa",
    code: "ZAF",
    geoJsonUrl: "https://raw.githubusercontent.com/codeforamerica/click_that_hood/master/public/data/south-africa.geojson"
  }
};

// Colors for the regions
export const CONTINENT_COLORS = {
  default: '#c4b5fd',
  hover: '#a78bfa',
  targetGlow: '#7c3aed',
  hasGoal: 'rgba(124,58,237,0.2)'
};
