import { apiFetch } from "../../utils/api";
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ComposableMap, Geographies, Geography, ZoomableGroup, Marker } from 'react-simple-maps';
import { WORLD_TOPO_URL, TARGET_COUNTRIES } from './MapShapes';
import { feature } from 'topojson-client';

const API = 'http://localhost:5000/api/goals';

function AddGoalModal({ level, parentName, onAdd, onClose }) {
  const [title, setTitle] = useState('');
  const inputRef = useRef();

  useEffect(() => { inputRef.current?.focus(); }, []);

  const handleSubmit = () => {
    if (!title.trim()) return;
    onAdd(title.trim());
    onClose();
  };

  const levelLabels = {
    quarterly: 'Quarterly Goal',
    monthly: 'Monthly Goal',
    weekly: 'Weekly Task',
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(0,0,0,0.25)', backdropFilter: 'blur(8px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: '#fff', border: '1px solid rgba(124,58,237,0.1)',
          borderRadius: 24, padding: '28px 32px', width: 340,
          boxShadow: '0 20px 60px rgba(124,58,237,0.12), 0 1px 3px rgba(0,0,0,0.06)',
        }}
      >
        <div style={{ color: 'rgba(76,29,149,0.5)', fontSize: 11, fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 6, fontFamily: "'Inter', sans-serif" }}>
          {levelLabels[level]}
        </div>
        <div style={{ color: '#1e1b4b', fontSize: 18, fontWeight: 700, marginBottom: 4, fontFamily: "'Inter', sans-serif" }}>
          Add to {parentName}
        </div>
        <div style={{ color: 'rgba(76,29,149,0.45)', fontSize: 13, marginBottom: 20, fontFamily: "'Inter', sans-serif" }}>
          What do you want to achieve here?
        </div>

        <input
          ref={inputRef}
          value={title}
          onChange={e => setTitle(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') handleSubmit(); if (e.key === 'Escape') onClose(); }}
          placeholder="Enter your goal..."
          style={{
            width: '100%', background: 'rgba(124,58,237,0.04)',
            border: '1px solid rgba(124,58,237,0.15)', borderRadius: 14,
            padding: '12px 16px', color: '#1e1b4b', fontSize: 15, fontWeight: 500,
            outline: 'none', fontFamily: "'Inter', sans-serif",
            boxSizing: 'border-box', transition: 'border-color 0.2s',
          }}
          onFocus={e => e.target.style.borderColor = 'rgba(124,58,237,0.4)'}
          onBlur={e => e.target.style.borderColor = 'rgba(124,58,237,0.15)'}
        />

        <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
          <button
            onClick={onClose}
            style={{
              flex: 1, padding: '11px 0', borderRadius: 14, border: 'none',
              background: 'rgba(124,58,237,0.06)', color: 'rgba(76,29,149,0.6)',
              fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: "'Inter', sans-serif",
            }}
          >Cancel</button>
          <button
            onClick={handleSubmit}
            disabled={!title.trim()}
            style={{
              flex: 2, padding: '11px 0', borderRadius: 14, border: 'none',
              background: title.trim() ? 'linear-gradient(135deg, #7c3aed, #6d28d9)' : 'rgba(124,58,237,0.12)',
              color: title.trim() ? '#fff' : 'rgba(124,58,237,0.35)',
              fontSize: 14, fontWeight: 700, cursor: title.trim() ? 'pointer' : 'default',
              fontFamily: "'Inter', sans-serif",
              boxShadow: title.trim() ? '0 4px 20px rgba(124,58,237,0.3)' : 'none',
              transition: 'all 0.2s',
            }}
          >Add Goal</button>
        </div>
      </div>
    </div>
  );
}

// Helper to compute centroid of a polygon
function getCentroid(coords) {
  let cx = 0, cy = 0, area = 0;
  // If MultiPolygon, just use the first polygon's outer ring for centroid approx
  const poly = (typeof coords[0][0] === 'number') ? coords : coords[0];
  const ring = (typeof poly[0][0] === 'number') ? poly : poly[0];
  
  if (!ring || !ring.length) return [0, 0];
  
  for (let i = 0, len = ring.length, j = len - 1; i < len; j = i++) {
    const p1 = ring[i];
    const p2 = ring[j];
    const f = p1[0] * p2[1] - p2[0] * p1[1];
    cx += (p1[0] + p2[0]) * f;
    cy += (p1[1] + p2[1]) * f;
    area += f * 3;
  }
  if (area === 0) return ring[0];
  return [cx / area, cy / area];
}

function GlobalMapView({ quarterlyGoals, onSelectCountry, onAddQuarterly }) {
  const [hoveredId, setHoveredId] = useState(null);
  const [addingTo, setAddingTo] = useState(null);
  const [geoData, setGeoData] = useState(null);

  useEffect(() => {
    apiFetch(WORLD_TOPO_URL)
      .then(r => r.json())
      .then(setGeoData)
      .catch(console.error);
  }, []);

  const goalByCountry = useMemo(() => {
    const map = {};
    quarterlyGoals.forEach(g => {
      if (g.parentContinent) map[g.parentContinent] = g;
    });
    return map;
  }, [quarterlyGoals]);

  // Compute centroids for target countries to place markers
  const markers = useMemo(() => {
    if (!geoData) return [];
    const worldGeojson = feature(geoData, geoData.objects.countries);
    const m = [];
    worldGeojson.features.forEach(geo => {
      if (TARGET_COUNTRIES[geo.id]) {
        const centroid = getCentroid(geo.geometry.coordinates);
        m.push({
          id: geo.id,
          name: TARGET_COUNTRIES[geo.id].name,
          coordinates: centroid
        });
      }
    });
    return m;
  }, [geoData]);

  if (!geoData) return <div style={{width:'100%', height:'100%', display:'flex', alignItems:'center', justifyContent:'center'}}>Loading Map...</div>;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <ComposableMap projection="geoMercator" projectionConfig={{ scale: 120 }} width={800} height={600} style={{ width: '100%', height: '100%' }}>
        <ZoomableGroup center={[0, 20]}>
          <Geographies geography={geoData}>
            {({ geographies }) =>
              geographies.map((geo) => {
                const isTarget = !!TARGET_COUNTRIES[geo.id];
                const hasGoal = !!goalByCountry[geo.id];
                const isHovered = hoveredId === geo.id;

                let fill = '#e2e8f0';
                if (isTarget) fill = '#c4b5fd';
                if (hasGoal) fill = 'rgba(124,58,237,0.3)';
                if (isTarget && isHovered) fill = '#a78bfa';

                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    onClick={() => {
                      if (isTarget) {
                        onSelectCountry(TARGET_COUNTRIES[geo.id].code, geo.id, TARGET_COUNTRIES[geo.id].name);
                      }
                    }}
                    onMouseEnter={() => {
                      if (isTarget) setHoveredId(geo.id);
                    }}
                    onMouseLeave={() => setHoveredId(null)}
                    style={{
                      default: { fill, outline: 'none', stroke: '#fff', strokeWidth: 0.5, transition: 'all 0.3s' },
                      hover: { fill: isTarget ? '#a78bfa' : '#e2e8f0', outline: 'none', stroke: '#fff', strokeWidth: 0.5, cursor: isTarget ? 'pointer' : 'default' },
                      pressed: { fill: isTarget ? '#8b5cf6' : '#e2e8f0', outline: 'none', stroke: '#fff', strokeWidth: 0.5 },
                    }}
                  />
                );
              })
            }
          </Geographies>

          {/* Place smaller, transparent '+/Add' icons specifically distanced on target countries */}
          {markers.map(m => {
            const hasGoal = !!goalByCountry[m.id];
            const isHovered = hoveredId === m.id;
            return (
              <Marker key={`marker-${m.id}`} coordinates={m.coordinates}>
                <g onClick={(e) => { e.stopPropagation(); setAddingTo(m); }} style={{cursor: 'pointer'}}>
                  {hasGoal ? (
                    <text
                      textAnchor="middle" y={-5}
                      style={{ fontFamily: "Inter", fill: "#1e1b4b", fontSize: "6px", fontWeight: "bold", pointerEvents: "none" }}
                    >
                      {goalByCountry[m.id].title.slice(0,10) + (goalByCountry[m.id].title.length > 10 ? '…' : '')}
                    </text>
                  ) : (
                    <>
                      <circle r={isHovered ? 8 : 5} fill={isHovered ? "rgba(124,58,237,0.8)" : "rgba(124,58,237,0.3)"} stroke="#fff" strokeWidth={0.5} style={{transition: 'all 0.3s'}} />
                      <text
                        textAnchor="middle" y={2}
                        style={{ fontFamily: "Inter", fill: "#fff", fontSize: isHovered ? "8px" : "6px", pointerEvents: "none", transition: 'all 0.3s' }}
                      >
                        +
                      </text>
                    </>
                  )}
                </g>
              </Marker>
            );
          })}
        </ZoomableGroup>
      </ComposableMap>

      {addingTo && (
        <AddGoalModal
          level="quarterly"
          parentName={addingTo.name}
          onAdd={(title) => {
            onAddQuarterly(title, addingTo.id);
            setAddingTo(null);
          }}
          onClose={() => setAddingTo(null)}
        />
      )}
    </div>
  );
}

function StateMapView({ parentCountryProps, weeklyGoals, onAddWeekly }) {
  const [hoveredId, setHoveredId] = useState(null);
  const [addingTo, setAddingTo] = useState(null);
  const [geoData, setGeoData] = useState(null);
  const [mapCenter, setMapCenter] = useState([0,0]);
  const [mapScale, setMapScale] = useState(300);

  const targetConfig = Object.values(TARGET_COUNTRIES).find(c => c.code === parentCountryProps.code);

  useEffect(() => {
    if (!targetConfig) return;
    
    // Fetch appropriate geojson/topojson
    const url = targetConfig.stateMapUrl || targetConfig.geoJsonUrl;
    apiFetch(url).then(r => r.json())
      .then(data => {
        let geoFeature;
        if (data.type === "Topology") {
          geoFeature = feature(data, data.objects[targetConfig.topoKey || "counties"] || data.objects[Object.keys(data.objects)[0]]);
        } else {
          geoFeature = data; // GeoJSON
        }
        setGeoData(geoFeature);

        // Calculate simple bounding box / center for projection tuning
        // If we are US, d3-geo projection geoAlbersUsa handles itself. For mercator, we can use a hardcoded set.
        if (targetConfig.code === "USA") {
          setMapCenter([0,0]); // handled automatically by geoAlbersUsa
          setMapScale(600);
        } else if (targetConfig.code === "IND") {
          setMapCenter([80, 22]);
          setMapScale(800);
        } else if (targetConfig.code === "BRA") {
          setMapCenter([-55, -10]);
          setMapScale(600);
        } else if (targetConfig.code === "AUS") {
          setMapCenter([133, -28]);
          setMapScale(600);
        } else if (targetConfig.code === "ZAF") {
          setMapCenter([24, -29]);
          setMapScale(1500);
        }
      })
      .catch(console.error);
  }, [targetConfig]);

  const goalByState = useMemo(() => {
    const map = {};
    weeklyGoals.forEach(g => {
      // In TopoJSON, features often have names or ids. We'll use the most stable identifier.
      if (g.parentState) map[g.parentState] = g;
    });
    return map;
  }, [weeklyGoals]);

  if (!geoData) return <div style={{width:'100%', height:'100%', display:'flex', alignItems:'center', justifyContent:'center'}}>Loading States...</div>;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <ComposableMap 
        projection={targetConfig?.code === "USA" ? "geoAlbersUsa" : "geoMercator"} 
        projectionConfig={{ scale: mapScale }} 
        width={800} height={600} 
        style={{ width: '100%', height: '100%' }}
      >
        <ZoomableGroup center={targetConfig?.code === "USA" ? [0,0] : mapCenter}>
          <Geographies geography={geoData}>
            {({ geographies }) =>
              geographies.map((geo) => {
                const stateId = geo.id || geo.properties.name || geo.properties.NAME_1 || geo.properties.SIGLA || Math.random().toString();
                const stateName = geo.properties.name || geo.properties.NAME_1 || geo.properties.SIGLA || stateId;
                const hasGoal = !!goalByState[stateId];
                const isHovered = hoveredId === stateId;

                let fill = '#f0fdf4';
                if (hasGoal) fill = 'rgba(124,58,237,0.3)';
                if (isHovered) fill = '#c4b5fd';

                const centroid = getCentroid(geo.geometry.coordinates);

                return (
                  <Marker key={`group-${stateId}`} coordinates={targetConfig?.code === "USA" ? null : centroid}>
                    <Geography
                      geography={geo}
                      onMouseEnter={() => setHoveredId(stateId)}
                      onMouseLeave={() => setHoveredId(null)}
                      style={{
                        default: { fill, outline: 'none', stroke: '#cbd5e1', strokeWidth: 0.5, transition: 'all 0.3s' },
                        hover: { fill: '#c4b5fd', outline: 'none', stroke: '#cbd5e1', strokeWidth: 0.5, cursor: 'pointer' },
                        pressed: { fill: '#8b5cf6', outline: 'none', stroke: '#cbd5e1', strokeWidth: 0.5 },
                      }}
                    />
                    {/* For USA projection, coordinate centering differs, so we render simple text inside Geography rendering loop if possible, 
                        react-simple-maps handles Marker natively if we provide coords, but geoAlbersUsa shifts things. We will use absolute placement via marker. */}
                  </Marker>
                );
              })
            }
          </Geographies>

          {geographies => 
            geographies.map(geo => {
                const stateId = geo.id || geo.properties.name || geo.properties.NAME_1 || geo.properties.SIGLA;
                const stateName = geo.properties.name || geo.properties.NAME_1 || geo.properties.SIGLA || "State";
                const hasGoal = !!goalByState[stateId];
                const isHovered = hoveredId === stateId;
                
                // geoAlbersUsa handles markers natively only if coordinates are inside US bbox.
                const centroid = getCentroid(geo.geometry.coordinates);
                if (isNaN(centroid[0]) || isNaN(centroid[1])) return null;

                return (
                    <Marker key={`marker-${stateId}`} coordinates={centroid}>
                        <g onClick={(e) => { e.stopPropagation(); setAddingTo({ id: stateId, name: stateName }); }} style={{cursor: 'pointer'}}>
                            {hasGoal ? (
                                <text
                                textAnchor="middle" y={-5}
                                style={{ fontFamily: "Inter", fill: "#1e1b4b", fontSize: "3px", fontWeight: "bold", pointerEvents: "none" }}
                                >
                                {goalByState[stateId].title.slice(0,10) + (goalByState[stateId].title.length > 10 ? '…' : '')}
                                </text>
                            ) : (
                                <>
                                <circle r={isHovered ? 4 : 2} fill={isHovered ? "rgba(124,58,237,0.8)" : "rgba(124,58,237,0.15)"} stroke="#fff" strokeWidth={0.2} style={{transition: 'all 0.3s'}} />
                                <text
                                    textAnchor="middle" y={1}
                                    style={{ fontFamily: "Inter", fill: "#fff", fontSize: isHovered ? "4px" : "3px", pointerEvents: "none", transition: 'all 0.3s' }}
                                >
                                    +
                                </text>
                                </>
                            )}
                        </g>
                    </Marker>
                )
            })
          }

        </ZoomableGroup>
      </ComposableMap>

      {addingTo && (
        <AddGoalModal
          level="weekly"
          parentName={addingTo.name}
          onAdd={(title) => {
            onAddWeekly(title, addingTo.id);
            setAddingTo(null);
          }}
          onClose={() => setAddingTo(null)}
        />
      )}
    </div>
  );
}

function Breadcrumb({ steps, onNavigate }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 6,
      fontFamily: "'Inter', sans-serif", fontSize: 13,
    }}>
      {steps.map((step, i) => (
        <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {i > 0 && <span style={{ color: 'rgba(76,29,149,0.25)', fontSize: 10 }}>›</span>}
          <button
            onClick={() => onNavigate(i)}
            style={{
               background: 'none', border: 'none', padding: 0,
               color: i === steps.length - 1 ? '#1e1b4b' : 'rgba(76,29,149,0.5)',
               fontWeight: i === steps.length - 1 ? 700 : 500,
               cursor: i === steps.length - 1 ? 'default' : 'pointer',
               fontFamily: "'Inter', sans-serif",
               fontSize: 13,
               transition: 'color 0.2s',
            }}
          >{step.label}</button>
        </span>
      ))}
    </div>
  );
}

export default function WorldMap({ yearlyGoal, onBack }) {

  const [view, setView] = useState('world'); 
  const [selectedCountryCode, setSelectedCountryCode] = useState(null);
  const [selectedCountryName, setSelectedCountryName] = useState(null);

  const [quarterlyGoals, setQuarterlyGoals] = useState([]); // Kept at world level
  const [weeklyGoals, setWeeklyGoals] = useState([]);       // Kept at country level

  useEffect(() => {
    if (!yearlyGoal) return;
    const token = localStorage.getItem("token");
    apiFetch(`${API}?category=quarterly&parentId=${yearlyGoal._id}`, { headers: { "Authorization": `Bearer ${token}` } })
      .then(r => r.json()).then(setQuarterlyGoals).catch(() => {});
  }, [yearlyGoal]);

  useEffect(() => {
    if (!selectedCountryCode) return;
    // We bind weekly goals to the country acting as a parent here to skip the monthly step visually
    // OR we can still bind them as weekly goals nested directly under the quarterly goal.
    const qGoal = quarterlyGoals.find(g => g.parentContinent === selectedCountryCode);
    if (!qGoal) return;

    const token = localStorage.getItem("token");
    apiFetch(`${API}?category=weekly&parentId=${qGoal._id}`, { headers: { "Authorization": `Bearer ${token}` } })
      .then(r => r.json()).then(setWeeklyGoals).catch(() => {});
  }, [selectedCountryCode, quarterlyGoals]);

  const handleAddQuarterly = async (title, countryIdStr) => {
    try {
      const token = localStorage.getItem("token");
      const res = await apiFetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          title, category: 'quarterly',
          parentId: yearlyGoal._id,
          parentContinent: countryIdStr, // repurposing parentContinent to mean World Level target selection
        }),
      });
      if (res.ok) {
        const g = await res.json();
        g.parentContinent = countryIdStr;
        setQuarterlyGoals(prev => [...prev, g]);
      }
    } catch (e) { console.error(e); }
  };

  const handleAddWeekly = async (title, stateId) => {
    const qGoal = quarterlyGoals.find(g => g.parentContinent === selectedCountryCode);
    if (!qGoal) return;
    try {
      const token = localStorage.getItem("token");
      const res = await apiFetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          title, category: 'weekly',
          parentId: qGoal._id,
          parentState: stateId,
        }),
      });
      if (res.ok) {
        const g = await res.json();
        g.parentState = stateId;
        setWeeklyGoals(prev => [...prev, g]);
      }
    } catch (e) { console.error(e); }
  };

  const breadcrumbs = [
    { label: yearlyGoal.title },
    ...(selectedCountryName ? [{ label: selectedCountryName }] : []),
  ];

  const navigateTo = (stepIndex) => {
    if (stepIndex === 0) {
      setView('world');
      setSelectedCountryCode(null);
      setSelectedCountryName(null);
    }
  };

  const handleSelectCountry = (code, idStr, name) => {
    setSelectedCountryCode(idStr); // The ID used in quarterlyGoals
    setSelectedCountryName(name);
    setView('states');
  };

  return (
    <div style={{
      width: '100%', height: '100%',
      background: 'transparent',
      position: 'relative',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
    }}>
      <div style={{
        position: 'relative', zIndex: 10,
        padding: '20px 28px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        borderBottom: '1px solid rgba(124,58,237,0.08)',
        background: 'rgba(255,255,255,0.8)',
        backdropFilter: 'blur(12px)',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button
            onClick={view === 'world' ? onBack : () => navigateTo(0)}
            style={{
              background: 'rgba(124,58,237,0.06)', border: '1px solid rgba(124,58,237,0.12)',
              borderRadius: 10, padding: '6px 14px', color: '#4c1d95',
              fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: "'Inter', sans-serif",
              display: 'flex', alignItems: 'center', gap: 6,
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(124,58,237,0.1)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(124,58,237,0.06)'}
          >
            ← Back
          </button>
          <Breadcrumb steps={breadcrumbs} onNavigate={navigateTo} />
        </div>

        <div style={{
          color: 'rgba(76,29,149,0.4)', fontSize: 11, fontWeight: 700,
          letterSpacing: '0.2em', textTransform: 'uppercase', fontFamily: "'Inter', sans-serif",
        }}>
          {view === 'world' && 'Global Map'}
          {view === 'states' && `${selectedCountryName} · States`}
        </div>
      </div>

      <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        {view === 'world' && (
          <GlobalMapView
            quarterlyGoals={quarterlyGoals}
            onSelectCountry={handleSelectCountry}
            onAddQuarterly={handleAddQuarterly}
          />
        )}

        {view === 'states' && selectedCountryCode && (
          <StateMapView
            parentCountryProps={{ code: TARGET_COUNTRIES[selectedCountryCode].code }}
            weeklyGoals={weeklyGoals}
            onAddWeekly={handleAddWeekly}
          />
        )}
      </div>
    </div>
  );
}
