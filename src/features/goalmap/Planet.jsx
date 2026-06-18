import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere, Html } from '@react-three/drei';
import * as THREE from 'three';

const ROMAN = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII'];

const VEIN_COLORS = [
  { base: '#14e07a', deep: '#0a9e55', highlight: '#6ffcb4' },
  { base: '#10d494', deep: '#088a5e', highlight: '#5af0c0' },
  { base: '#1adb6e', deep: '#0ca048', highlight: '#7afcaa' },
  { base: '#0ec88a', deep: '#07845a', highlight: '#60f0b8' },
  { base: '#18d07c', deep: '#0b9460', highlight: '#70f4b0' },
  { base: '#12cc70', deep: '#099050', highlight: '#68f0a8' },
];

export default function Planet({ goal, index, onClick, isHovered, onHover, size = 1 }) {
  const marbleRef = useRef();
  const groupRef = useRef();

  const floatOffset = index * 1.7;
  const roman = ROMAN[index % ROMAN.length];
  const palette = VEIN_COLORS[index % VEIN_COLORS.length];

  const marbleUniforms = useMemo(() => ({
    uTime: { value: 0 },
    uBaseColor: { value: new THREE.Color(palette.base) },
    uDeepColor: { value: new THREE.Color(palette.deep) },
    uHighlight: { value: new THREE.Color(palette.highlight) },
    uHovered: { value: 0.0 },
    uIndex: { value: index * 1.0 },
  }), [palette, index]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    marbleUniforms.uTime.value = t;
    marbleUniforms.uHovered.value = THREE.MathUtils.lerp(
      marbleUniforms.uHovered.value,
      isHovered ? 1.0 : 0.0,
      0.08
    );

    if (groupRef.current) {
      groupRef.current.rotation.y += 0.0015;
    }
  });

  const marbleShader = useMemo(() => ({
    uniforms: marbleUniforms,
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vPosition;
      varying vec3 vWorldPosition;
      varying vec2 vUv;

      void main() {
        vNormal = normalize(normalMatrix * normal);
        vPosition = position;
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPos.xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uBaseColor;
      uniform vec3 uDeepColor;
      uniform vec3 uHighlight;
      uniform float uHovered;
      uniform float uIndex;

      varying vec3 vNormal;
      varying vec3 vPosition;
      varying vec3 vWorldPosition;
      varying vec2 vUv;

      // Simplex-style noise
      vec3 mod289(vec3 x) { return x - floor(x * (1.0/289.0)) * 289.0; }
      vec4 mod289(vec4 x) { return x - floor(x * (1.0/289.0)) * 289.0; }
      vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
      vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

      float snoise(vec3 v) {
        const vec2 C = vec2(1.0/6.0, 1.0/3.0);
        const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
        vec3 i = floor(v + dot(v, C.yyy));
        vec3 x0 = v - i + dot(i, C.xxx);
        vec3 g = step(x0.yzx, x0.xyz);
        vec3 l = 1.0 - g;
        vec3 i1 = min(g.xyz, l.zxy);
        vec3 i2 = max(g.xyz, l.zxy);
        vec3 x1 = x0 - i1 + C.xxx;
        vec3 x2 = x0 - i2 + C.yyy;
        vec3 x3 = x0 - D.yyy;
        i = mod289(i);
        vec4 p = permute(permute(permute(
          i.z + vec4(0.0, i1.z, i2.z, 1.0))
          + i.y + vec4(0.0, i1.y, i2.y, 1.0))
          + i.x + vec4(0.0, i1.x, i2.x, 1.0));
        float n_ = 0.142857142857;
        vec3 ns = n_ * D.wyz - D.xzx;
        vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
        vec4 x_ = floor(j * ns.z);
        vec4 y_ = floor(j - 7.0 * x_);
        vec4 x = x_ * ns.x + ns.yyyy;
        vec4 y = y_ * ns.x + ns.yyyy;
        vec4 h = 1.0 - abs(x) - abs(y);
        vec4 b0 = vec4(x.xy, y.xy);
        vec4 b1 = vec4(x.zw, y.zw);
        vec4 s0 = floor(b0)*2.0 + 1.0;
        vec4 s1 = floor(b1)*2.0 + 1.0;
        vec4 sh = -step(h, vec4(0.0));
        vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
        vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
        vec3 p0 = vec3(a0.xy, h.x);
        vec3 p1 = vec3(a0.zw, h.y);
        vec3 p2 = vec3(a1.xy, h.z);
        vec3 p3 = vec3(a1.zw, h.w);
        vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
        p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
        vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
        m = m * m;
        return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
      }

      void main() {
        vec3 viewDir = normalize(cameraPosition - vWorldPosition);
        float fresnel = pow(1.0 - max(dot(vNormal, viewDir), 0.0), 3.0);

        // Marble veining - multiple octaves of noise
        vec3 noiseCoord = vPosition * 2.5 + uIndex * 3.7;
        float slowTime = uTime * 0.06;
        float vein1 = snoise(noiseCoord + vec3(slowTime, 0.0, slowTime * 0.5));
        float vein2 = snoise(noiseCoord * 2.2 + vec3(0.0, slowTime * 0.8, 0.0));
        float vein3 = snoise(noiseCoord * 4.5 + vec3(slowTime * 0.3));
        float marble = vein1 * 0.5 + vein2 * 0.3 + vein3 * 0.2;
        marble = marble * 0.5 + 0.5; // remap to 0-1

        // Color blending based on marble pattern
        vec3 color = mix(uDeepColor, uBaseColor, marble);
        color = mix(color, uHighlight, pow(marble, 3.0) * 0.4);

        // Subsurface scattering fake - light bleeding through
        float sss = pow(max(dot(vNormal, normalize(vec3(1.0, 0.5, 0.5))), 0.0), 2.0);
        color += uHighlight * sss * 0.15;

        // Specular highlight - glossy marble surface
        vec3 lightDir = normalize(vec3(2.0, 3.0, 4.0));
        vec3 halfDir = normalize(lightDir + viewDir);
        float spec = pow(max(dot(vNormal, halfDir), 0.0), 64.0);
        float spec2 = pow(max(dot(vNormal, normalize(halfDir + vec3(0.3, -0.2, 0.1))), 0.0), 32.0);

        // Rim glow (soft, not a separate mesh)
        vec3 rimColor = uHighlight;
        float rimStrength = 0.3 + uHovered * 0.25;
        color += rimColor * fresnel * rimStrength;

        // Specular
        color += vec3(1.0) * spec * (0.5 + uHovered * 0.3);
        color += uHighlight * spec2 * 0.2;

        // Internal glow - brighter center
        float centerGlow = 1.0 - length(vUv - 0.5) * 1.6;
        centerGlow = max(centerGlow, 0.0);
        color += uHighlight * centerGlow * 0.08;

        // Overall brightness boost on hover
        color *= 1.0 + uHovered * 0.15;

        // Semi-transparent glass edge, solid center
        float alpha = 0.82 + fresnel * 0.18;
        alpha = mix(alpha, min(alpha + 0.1, 1.0), uHovered);

        gl_FragColor = vec4(color, alpha);
      }
    `,
  }), [marbleUniforms]);

  return (
    <group
      ref={groupRef}
      onClick={onClick}
      onPointerOver={() => onHover(true)}
      onPointerOut={() => onHover(false)}
    >

      <Sphere args={[1.0 * size, 64, 64]}>
        <shaderMaterial
          ref={marbleRef}
          attach="material"
          args={[marbleShader]}
          transparent
          depthWrite={true}
          side={THREE.FrontSide}
        />
      </Sphere>

      <Html center distanceFactor={8} style={{ pointerEvents: 'none' }}>
        <div style={{
          color: 'rgba(255,255,255,0.92)',
          fontFamily: "'Georgia', 'Times New Roman', serif",
          fontWeight: 700,
          fontSize: `${Math.max(13, Math.round(20 * size))}px`,
          textShadow: '0 0 12px rgba(0,255,136,0.5), 0 2px 8px rgba(0,0,0,0.6)',
          userSelect: 'none',
          letterSpacing: '0.05em',
        }}>
          {roman}
        </div>
      </Html>

      {goal.title && (
        <Html center distanceFactor={8} style={{ pointerEvents: 'none' }}>
          <div style={{
            transform: `translateY(${Math.round(36 * size)}px)`,
            color: 'rgba(255, 255, 255, 1)',
            fontFamily: "'Inter', sans-serif",
            fontWeight: 600,
            fontSize: '9px',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            whiteSpace: 'nowrap',
            textShadow: '0 0 8px rgba(0,255,136,0.25)',
          }}>
            {goal.title.length > 14 ? goal.title.slice(0,14) + '…' : goal.title}
          </div>
        </Html>
      )}

      <Html
        position={[0.6 * size, 0.6 * size, 0]}
        distanceFactor={8}
        style={{ pointerEvents: 'none' }}
      >
        <div style={{
          width: 12, height: 12,
          borderRadius: '50%',
          background: 'rgba(0,255,136,0.15)',
          border: '1px solid rgba(0,255,136,0.35)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'rgba(255,255,255,0.65)',
          fontSize: '7px',
          fontFamily: "'Inter', sans-serif",
          fontStyle: 'italic',
          fontWeight: 700,
        }}>
          i
        </div>
      </Html>
    </group>
  );
}
