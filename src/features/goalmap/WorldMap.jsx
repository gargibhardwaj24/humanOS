import { apiFetch } from "../../utils/api";
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ComposableMap, Geographies, Geography, ZoomableGroup, Marker } from 'react-simple-maps';
import { WORLD_TOPO_URL, TARGET_CONTINENTS } from './MapShapes';
import { feature } from 'topojson-client';

import { API_BASE } from '../../config';
const API = `${API_BASE}/goals`;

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
        background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(12px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: 'linear-gradient(160deg, #1a3a35 0%, #0f2925 100%)',
          border: '1px solid rgba(0,255,136,0.12)',
          borderRadius: 24, padding: '28px 32px', width: 340,
          boxShadow: '0 20px 60px rgba(0,0,0,0.4), 0 0 40px rgba(0,255,136,0.05)',
        }}
      >
        <div style={{ color: 'rgba(0,255,136,0.5)', fontSize: 11, fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 6, fontFamily: "'Inter', sans-serif" }}>
          {levelLabels[level]}
        </div>
        <div style={{ color: '#d0ffe8', fontSize: 18, fontWeight: 700, marginBottom: 4, fontFamily: "'Inter', sans-serif" }}>
          Add to {parentName}
        </div>
        <div style={{ color: 'rgba(0,255,136,0.4)', fontSize: 13, marginBottom: 20, fontFamily: "'Inter', sans-serif" }}>
          What do you want to achieve here?
        </div>

        <input
          ref={inputRef}
          value={title}
          onChange={e => setTitle(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') handleSubmit(); if (e.key === 'Escape') onClose(); }}
          placeholder="Enter your goal..."
          style={{
            width: '100%', background: 'rgba(0,255,136,0.06)',
            border: '1px solid rgba(0,255,136,0.18)', borderRadius: 14,
            padding: '12px 16px', color: '#d0ffe8', fontSize: 15, fontWeight: 500,
            outline: 'none', fontFamily: "'Inter', sans-serif",
            boxSizing: 'border-box', transition: 'border-color 0.2s',
          }}
          onFocus={e => e.target.style.borderColor = 'rgba(0,255,136,0.4)'}
          onBlur={e => e.target.style.borderColor = 'rgba(0,255,136,0.18)'}
        />

        <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
          <button
            onClick={onClose}
            style={{
              flex: 1, padding: '11px 0', borderRadius: 14, border: 'none',
              background: 'rgba(0,255,136,0.08)', color: 'rgba(0,255,136,0.55)',
              fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: "'Inter', sans-serif",
            }}
          >Cancel</button>
          <button
            onClick={handleSubmit}
            disabled={!title.trim()}
            style={{
              flex: 2, padding: '11px 0', borderRadius: 14, border: 'none',
              background: title.trim() ? 'linear-gradient(135deg, #00cc66, #009944)' : 'rgba(0,255,136,0.12)',
              color: title.trim() ? '#fff' : 'rgba(0,255,136,0.35)',
              fontSize: 14, fontWeight: 700, cursor: title.trim() ? 'pointer' : 'default',
              fontFamily: "'Inter', sans-serif",
              boxShadow: title.trim() ? '0 4px 20px rgba(0,204,102,0.25)' : 'none',
              transition: 'all 0.2s',
            }}
          >Add Goal</button>
        </div>
      </div>
    </div>
  );
}

function getCentroid(coords) {
  let cx = 0, cy = 0, area = 0;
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

function PinMarker({ coordinates, label, hasGoal, goalTitle, isHovered, onMouseEnter, onMouseLeave, onClick }) {
  return (
    <Marker coordinates={coordinates}>
      <g
        onClick={onClick}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        style={{ cursor: 'pointer' }}
      >
        {/* Warm radial glow behind pin */}
        <circle cx={0} cy={-6} r={isHovered ? 14 : 10} fill="rgba(255,220,60,0.22)" />
        <circle cx={0} cy={-6} r={isHovered ? 8 : 6} fill="rgba(255,230,80,0.3)" />

        {/* Pin shadow on ground */}
        <ellipse cx={0} cy={3} rx={5} ry={2} fill="rgba(0,0,0,0.15)" />

        {/* Pin body - teardrop shape */}
        <path
          d="M0,-16 C-6,-16 -8,-11 -8,-8 C-8,-3 0,3 0,3 C0,3 8,-3 8,-8 C8,-11 6,-16 0,-16 Z"
          fill={isHovered ? '#ffdd44' : '#f0c030'}
          stroke="rgba(255,255,255,0.5)"
          strokeWidth={0.6}
        />

        {/* Pin inner circle */}
        <circle cx={0} cy={-9} r={3.2} fill="rgba(255,255,255,0.9)" />
        <circle cx={0} cy={-9} r={2} fill={isHovered ? '#ffdd44' : '#f0c030'} />

        {/* Label */}
        <text
          textAnchor="start"
          x={12}
          y={-10}
          style={{
            fontFamily: "'Inter', sans-serif",
            fill: '#fff',
            fontSize: '6px',
            fontWeight: 700,
            pointerEvents: 'none',
          }}
        >
          {hasGoal ? (goalTitle.length > 12 ? goalTitle.slice(0,12) + '…' : goalTitle) : 'Quarterly'}
        </text>
        <text
          textAnchor="start"
          x={12}
          y={-3}
          style={{
            fontFamily: "'Inter', sans-serif",
            fill: 'rgba(255,255,255,0.65)',
            fontSize: '5px',
            fontWeight: 500,
            pointerEvents: 'none',
          }}
        >
          {hasGoal ? '' : 'Goals'}
        </text>
      </g>
    </Marker>
  );
}

function GlobalMapView({ quarterlyGoals, onSelectCountry, onAddQuarterly, transitioningTo }) {
  const [hoveredId, setHoveredId] = useState(null);
  const [addingTo, setAddingTo] = useState(null);
  const [geoData, setGeoData] = useState(null);

  useEffect(() => {
    fetch(WORLD_TOPO_URL)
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

  const markers = useMemo(() => {
    return Object.entries(TARGET_CONTINENTS).map(([key, config]) => ({
      id: key,
      name: config.name,
      coordinates: config.coordinates
    }));
  }, []);

  if (!geoData) return (
    <div style={{
      width:'100%', height:'100%', display:'flex', alignItems:'center', justifyContent:'center',
      background: 'linear-gradient(180deg, #3a7a7a 0%, #2a5a5a 100%)',
      color: 'rgba(255,255,255,0.5)', fontFamily: "'Inter', sans-serif", fontSize: 14,
    }}>
      Loading Map...
    </div>
  );

  return (
    <div style={{
      position: 'relative', width: '100%', height: '100%',
      background: 'linear-gradient(180deg, #6aaca8 0%, #4f9090 20%, #3a7575 50%, #2a5e5e 75%, #1e4a4a 100%)',
    }}>
      {/* Top light haze like the reference */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: '35%',
        background: 'linear-gradient(180deg, rgba(180,220,215,0.3) 0%, rgba(140,200,195,0.1) 50%, transparent 100%)',
        pointerEvents: 'none', zIndex: 1,
      }} />
      {/* Center subtle radial glow */}
      <div style={{
        position: 'absolute', top: '10%', left: '20%', right: '20%', height: '50%',
        background: 'radial-gradient(ellipse at 50% 30%, rgba(200,235,230,0.12) 0%, transparent 70%)',
        pointerEvents: 'none', zIndex: 1,
      }} />

      <ComposableMap
        projection="geoMercator"
        projectionConfig={{ scale: 148 }}
        width={800}
        height={480}
        style={{ width: '100%', height: '100%', position: 'relative', zIndex: 2 }}
      >
        <defs>
          <filter id="continentShadow" x="-10%" y="-10%" width="130%" height="130%">
            <feDropShadow dx="1" dy="2" stdDeviation="3" floodColor="rgba(0,30,20,0.35)" />
          </filter>
          <filter id="continentInner" x="-5%" y="-5%" width="110%" height="110%">
            <feDropShadow dx="0" dy="1" stdDeviation="1.5" floodColor="rgba(0,40,20,0.2)" />
          </filter>
        </defs>
        <ZoomableGroup 
          center={transitioningTo ? transitioningTo.coords : [10, 25]} 
          zoom={transitioningTo ? 4 : 1}
          filterZoomEvent={() => false} /* Disable manual panning if wanted, or leave it. */
          style={{ transition: 'transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)' }}
        >
          <Geographies geography={geoData}>
            {({ geographies }) =>
              geographies.map((geo) => {
                let fill = '#7aac50';
                let stroke = 'rgba(60,90,40,0.35)';

                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    style={{
                      default: {
                        fill, outline: 'none',
                        stroke, strokeWidth: 0.15,
                        filter: 'url(#continentShadow)',
                        transition: 'all 0.3s',
                      },
                      hover: {
                        fill: '#88bb48',
                        outline: 'none',
                        stroke, strokeWidth: 0.15,
                        filter: 'url(#continentShadow)',
                      },
                      pressed: {
                        fill: '#96cc55',
                        outline: 'none',
                        stroke, strokeWidth: 0.15,
                        filter: 'url(#continentShadow)',
                      },
                    }}
                  />
                );
              })
            }
          </Geographies>

          {markers.map(m => {
            const hasGoal = !!goalByCountry[m.id];
            const isHovered = hoveredId === m.id;
            return (
              <PinMarker
                key={`marker-${m.id}`}
                coordinates={m.coordinates}
                label="Quarterly"
                hasGoal={hasGoal}
                goalTitle={hasGoal ? goalByCountry[m.id].title : ''}
                isHovered={isHovered}
                onMouseEnter={() => setHoveredId(m.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  if (hasGoal) {
                    onSelectCountry(TARGET_CONTINENTS[m.id].code, m.id, TARGET_CONTINENTS[m.id].name);
                  } else {
                    setAddingTo(m);
                  }
                }}
              />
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

function StateMapView({ parentCountryProps, weeklyGoals, onAddWeekly, countryName }) {
  const [hoveredId, setHoveredId] = useState(null);
  const [addingTo, setAddingTo] = useState(null);
  const [geoData, setGeoData] = useState(null);
  const targetConfig = Object.values(TARGET_CONTINENTS).find(c => c.code === parentCountryProps.code);

  const [mapCenter, setMapCenter] = useState(targetConfig?.drillDownConfig?.center || [0,0]);
  const [mapScale, setMapScale] = useState(targetConfig?.drillDownConfig?.scale || 400);

  useEffect(() => {
    if (!targetConfig) return;

    const url = targetConfig.stateMapUrl || targetConfig.geoJsonUrl;
    fetch(url).then(r => r.json())
      .then(data => {
        let geoFeature;
        if (data.type === "Topology") {
          geoFeature = feature(data, data.objects[targetConfig.topoKey || "counties"] || data.objects[Object.keys(data.objects)[0]]);
        } else {
          geoFeature = data;
        }
        setGeoData(geoFeature);
      })
      .catch(console.error);
  }, [targetConfig]);

  const goalByState = useMemo(() => {
    const map = {};
    weeklyGoals.forEach(g => {
      if (g.parentState) map[g.parentState] = g;
    });
    return map;
  }, [weeklyGoals]);

  if (!geoData) return (
    <div style={{
      width:'100%', height:'100%', display:'flex', alignItems:'center', justifyContent:'center',
      background: 'linear-gradient(160deg, #0a1a2a 0%, #0d2235 50%, #0a1825 100%)',
      color: 'rgba(140,220,180,0.5)', fontFamily: "'Inter', sans-serif", fontSize: 14,
    }}>
      Loading Map...
    </div>
  );

  return (
    <div style={{
      position: 'relative', width: '100%', height: '100%',
      background: 'linear-gradient(160deg, #0a1a2a 0%, #0d2235 50%, #0a1825 100%)',
      overflow: 'hidden',
    }}>
      {/* Subtle grid pattern overlay */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: `
          linear-gradient(rgba(100,200,160,0.03) 1px, transparent 1px),
          linear-gradient(90deg, rgba(100,200,160,0.03) 1px, transparent 1px)
        `,
        backgroundSize: '40px 40px',
        pointerEvents: 'none', zIndex: 1,
      }} />

      {/* Top branding */}
      <div style={{
        position: 'absolute', top: 20, left: '50%', transform: 'translateX(-50%)',
        zIndex: 10, textAlign: 'center',
      }}>
        <div style={{
          color: 'rgba(180,240,210,0.8)', fontSize: 20, fontWeight: 700,
          letterSpacing: '0.08em', fontFamily: "'Inter', sans-serif",
        }}>
          human<span style={{ fontWeight: 900 }}>OS</span>
        </div>
        <div style={{
          color: 'rgba(140,200,170,0.45)', fontSize: 10, fontWeight: 600,
          letterSpacing: '0.25em', textTransform: 'uppercase', marginTop: 4,
          fontFamily: "'Inter', sans-serif",
        }}>
          {countryName || targetConfig?.name || 'Region'} // DIGITAL SANCTUARY
        </div>
      </div>

      {/* Corner decorative elements like the reference */}
      {['top-left','top-right','bottom-left','bottom-right'].map(pos => {
        const isTop = pos.includes('top');
        const isLeft = pos.includes('left');
        return (
          <div key={pos} style={{
            position: 'absolute',
            top: isTop ? 15 : 'auto', bottom: isTop ? 'auto' : 15,
            left: isLeft ? 15 : 'auto', right: isLeft ? 'auto' : 15,
            width: 30, height: 30,
            borderTop: isTop ? '1.5px solid rgba(100,200,160,0.15)' : 'none',
            borderBottom: isTop ? 'none' : '1.5px solid rgba(100,200,160,0.15)',
            borderLeft: isLeft ? '1.5px solid rgba(100,200,160,0.15)' : 'none',
            borderRight: isLeft ? 'none' : '1.5px solid rgba(100,200,160,0.15)',
            pointerEvents: 'none', zIndex: 5,
          }} />
        );
      })}

      <ComposableMap
        projection={targetConfig?.drillDownConfig?.projection || "geoMercator"}
        projectionConfig={{ scale: mapScale }}
        width={800} height={600}
        style={{ width: '100%', height: '100%', position: 'relative', zIndex: 2 }}
      >
        <defs>
          <filter id="stateGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="1" stdDeviation="2" floodColor="rgba(0,40,30,0.4)" />
          </filter>
          <linearGradient id="landGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3a7a55" />
            <stop offset="50%" stopColor="#2d6848" />
            <stop offset="100%" stopColor="#245a3e" />
          </linearGradient>
        </defs>
        <ZoomableGroup center={mapCenter}>
          <Geographies geography={geoData}>
            {({ geographies, projection }) =>
              geographies.map((geo) => {
                const stateId = geo.id || geo.properties.name || geo.properties.NAME_1 || geo.properties.SIGLA || Math.random().toString();
                const stateName = geo.properties.name || geo.properties.NAME_1 || geo.properties.SIGLA || stateId;
                const hasGoal = !!goalByState[stateId];
                const isHovered = hoveredId === stateId;

                let fill = '#2d6848';
                if (hasGoal) fill = '#3a8058';
                if (isHovered) fill = '#448e62';

                const centroid = getCentroid(geo.geometry.coordinates);
                let isValidMarker = false;
                if (centroid && !isNaN(centroid[0]) && !isNaN(centroid[1])) {
                   // Ensure the projection doesn't fail on out-of-bounds coordinates
                   const projected = projection(centroid);
                   if (projected && !isNaN(projected[0]) && !isNaN(projected[1])) {
                     isValidMarker = true;
                   }
                }

                return (
                  <React.Fragment key={`frag-${stateId}`}>
                    <Geography
                      geography={geo}
                      onMouseEnter={() => setHoveredId(stateId)}
                      onMouseLeave={() => setHoveredId(null)}
                      onClick={() => setAddingTo({ id: stateId, name: stateName })}
                      style={{
                        default: {
                          fill, outline: 'none',
                          stroke: 'rgba(180,230,200,0.2)', strokeWidth: 0.3,
                          filter: 'url(#stateGlow)',
                          transition: 'all 0.3s',
                        },
                        hover: {
                          fill: '#448e62', outline: 'none',
                          stroke: 'rgba(180,230,200,0.35)', strokeWidth: 0.3,
                          filter: 'url(#stateGlow)',
                          cursor: 'pointer',
                        },
                        pressed: {
                          fill: '#509a6c', outline: 'none',
                          stroke: 'rgba(180,230,200,0.35)', strokeWidth: 0.3,
                          filter: 'url(#stateGlow)',
                        },
                      }}
                    />
                    {hasGoal && isValidMarker && (
                      <Marker coordinates={centroid}>
                        <circle r={3} fill="rgba(255,220,80,0.15)" />
                        <circle r={2} fill="rgba(255,220,80,0.3)" />
                        <circle r={1} fill="#ffdd55" />
                        <text
                          textAnchor="middle" y={-5}
                          style={{ fontFamily: "Inter", fill: "rgba(255,240,200,0.9)", fontSize: "3px", fontWeight: "bold", pointerEvents: "none" }}
                        >
                          {goalByState[stateId].title.slice(0,10) + (goalByState[stateId].title.length > 10 ? '…' : '')}
                        </text>
                      </Marker>
                    )}
                    {!hasGoal && isValidMarker && (
                      <Marker coordinates={centroid}>
                        <circle
                          r={isHovered ? 2.5 : 1.2}
                          fill={isHovered ? "rgba(255,220,80,0.6)" : "rgba(255,220,80,0.2)"}
                          stroke="rgba(255,255,255,0.15)"
                          strokeWidth={0.2}
                          style={{transition: 'all 0.3s', cursor: 'pointer'}}
                          onClick={(e) => { e.stopPropagation(); setAddingTo({ id: stateId, name: stateName }); }}
                        />
                      </Marker>
                    )}
                  </React.Fragment>
                );
              })
            }
          </Geographies>
        </ZoomableGroup>
      </ComposableMap>

      {/* Bottom legend */}
      <div style={{
        position: 'absolute', bottom: 24, left: '50%', transform: 'translateX(-50%)',
        zIndex: 10, textAlign: 'center',
      }}>
        <div style={{
          color: 'rgba(140,200,170,0.45)', fontSize: 10, fontWeight: 700,
          letterSpacing: '0.2em', textTransform: 'uppercase',
          fontFamily: "'Inter', sans-serif",
        }}>
          MONTHLY FOCUS POINTS
        </div>
      </div>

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
          {i > 0 && <span style={{ color: 'rgba(0,255,136,0.25)', fontSize: 10 }}>›</span>}
          <button
            onClick={() => onNavigate(i)}
            style={{
               background: 'none', border: 'none', padding: 0,
               color: i === steps.length - 1 ? '#d0ffe8' : 'rgba(0,255,136,0.55)',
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

  const [quarterlyGoals, setQuarterlyGoals] = useState([]);
  const [weeklyGoals, setWeeklyGoals] = useState([]);
  const [transitioningTo, setTransitioningTo] = useState(null);

  useEffect(() => {
    if (!yearlyGoal) return;
    if (yearlyGoal._id?.startsWith('demo')) return;
    const token = localStorage.getItem("token");
    apiFetch(`${API}?category=quarterly&parentId=${yearlyGoal._id}`, { headers: { "Authorization": `Bearer ${token}` } })
      .then(r => r.json()).then(setQuarterlyGoals).catch(() => {});
  }, [yearlyGoal]);

  useEffect(() => {
    if (!selectedCountryCode) return;
    const qGoal = quarterlyGoals.find(g => g.parentContinent === selectedCountryCode);
    if (!qGoal || qGoal._id?.startsWith('demo')) return;

    const token = localStorage.getItem("token");
    apiFetch(`${API}?category=weekly&parentId=${qGoal._id}`, { headers: { "Authorization": `Bearer ${token}` } })
      .then(r => r.json()).then(setWeeklyGoals).catch(() => {});
  }, [selectedCountryCode, quarterlyGoals]);

  const triggerDrillDown = (countryCode, countryIdStr, countryName) => {
    const config = TARGET_CONTINENTS[countryIdStr];
    if (config) {
      setTransitioningTo({ id: countryIdStr, coords: config.coordinates });
    }
    setTimeout(() => {
      setSelectedCountryCode(countryIdStr);
      setSelectedCountryName(countryName);
      setView('states');
      setTransitioningTo(null);
    }, 800); // 800ms zoom animation before cut
  };

  const handleAddQuarterly = async (title, countryIdStr) => {
    const countryConfig = TARGET_CONTINENTS[countryIdStr];
    const countryCode = countryConfig?.code;
    const countryName = countryConfig?.name;

    const isDemo = yearlyGoal._id?.startsWith('demo');
    if (isDemo) {
      const fakeGoal = {
        _id: 'demo_q_' + Date.now(),
        title,
        category: 'quarterly',
        parentId: yearlyGoal._id,
        parentContinent: countryIdStr,
      };
      setQuarterlyGoals(prev => [...prev, fakeGoal]);
      // Auto-navigate into the state view with zoom
      if (countryCode && countryName) {
        triggerDrillDown(countryCode, countryIdStr, countryName);
      }
      return;
    }
    try {
      const token = localStorage.getItem("token");
      const res = await apiFetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          title, category: 'quarterly',
          parentId: yearlyGoal._id,
          parentContinent: countryIdStr,
        }),
      });
      if (res.ok) {
        const g = await res.json();
        g.parentContinent = countryIdStr;
        setQuarterlyGoals(prev => [...prev, g]);
        // Auto-navigate into the state view with zoom
        if (countryCode && countryName) {
          triggerDrillDown(countryCode, countryIdStr, countryName);
        }
      }
    } catch (e) { console.error(e); }
  };

  const handleAddWeekly = async (title, stateId) => {
    const qGoal = quarterlyGoals.find(g => g.parentContinent === selectedCountryCode);
    if (!qGoal) return;
    const isDemo = qGoal._id?.startsWith('demo');
    if (isDemo) {
      const fakeGoal = {
        _id: 'demo_w_' + Date.now(),
        title,
        category: 'weekly',
        parentId: qGoal._id,
        parentState: stateId,
      };
      setWeeklyGoals(prev => [...prev, fakeGoal]);
      return;
    }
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
    triggerDrillDown(code, idStr, name);
  };

  return (
    <div style={{
      width: '100%', height: '100%',
      background: 'linear-gradient(180deg, #5a9e9e 0%, #3a7a7a 30%, #2a6060 70%, #1e4a4a 100%)',
      position: 'relative',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* Header bar */}
      <div style={{
        position: 'relative', zIndex: 10,
        padding: '16px 28px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        borderBottom: '1px solid rgba(0,255,136,0.08)',
        background: 'rgba(10,30,25,0.6)',
        backdropFilter: 'blur(16px)',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button
            onClick={view === 'world' ? onBack : () => navigateTo(0)}
            style={{
              background: 'rgba(0,255,136,0.08)', border: '1px solid rgba(0,255,136,0.15)',
              borderRadius: 10, padding: '6px 14px', color: '#88ffcc',
              fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: "'Inter', sans-serif",
              display: 'flex', alignItems: 'center', gap: 6,
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,255,136,0.14)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(0,255,136,0.08)'}
          >
            ← Back
          </button>
          <Breadcrumb steps={breadcrumbs} onNavigate={navigateTo} />
        </div>

        <div style={{
          color: 'rgba(0,255,136,0.4)', fontSize: 11, fontWeight: 700,
          letterSpacing: '0.2em', textTransform: 'uppercase', fontFamily: "'Inter', sans-serif",
        }}>
          {view === 'world' && 'Global Map'}
          {view === 'states' && `${selectedCountryName} · States`}
        </div>
      </div>

      {/* Map area */}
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
            parentCountryProps={{ code: Object.values(TARGET_CONTINENTS).find(c => c.code === TARGET_CONTINENTS[selectedCountryCode]?.code)?.code }}
            weeklyGoals={weeklyGoals}
            onAddWeekly={handleAddWeekly}
            countryName={selectedCountryName}
          />
        )}
      </div>

      {/* humanOS branding at bottom */}
      <div style={{
        position: 'absolute', bottom: 20, left: '50%', transform: 'translateX(-50%)',
        zIndex: 10, textAlign: 'center',
      }}>
        <div style={{
          color: 'rgba(255,255,255,0.6)', fontSize: 16, fontWeight: 700,
          letterSpacing: '0.1em', fontFamily: "'Inter', sans-serif",
        }}>
          human<span style={{ fontWeight: 900 }}>OS</span>
        </div>
      </div>
    </div>
  );
}
