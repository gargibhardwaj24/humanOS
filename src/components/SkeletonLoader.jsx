import React from 'react';
import { motion } from 'framer-motion';

export default function SkeletonLoader({ count = 3 }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {Array.from({ length: count }).map((_, idx) => (
        <motion.div
          key={idx}
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
          style={{
            padding: '18px 20px',
            borderRadius: 20,
            background: 'var(--bg-card)',
            border: '1px solid var(--border-card)',
            boxShadow: 'var(--shadow-sm)',
            display: 'flex',
            flexDirection: 'column',
            gap: 12
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
            <div style={{
              width: 8, height: 8, borderRadius: '50%', marginTop: 7, flexShrink: 0,
              background: 'var(--border-card)'
            }} />

            <div style={{ flex: 1, width: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <div style={{
                  height: 16,
                  width: '100px',
                  borderRadius: 4,
                  background: 'var(--border-card)'
                }} />
                <div style={{
                  height: 16,
                  width: '60px',
                  borderRadius: 4,
                  background: 'var(--border-card)'
                }} />
              </div>
              <div style={{
                height: 20,
                width: '80%',
                borderRadius: 4,
                background: 'var(--border-card)',
                marginBottom: 8
              }} />
              <div style={{
                height: 14,
                width: '60%',
                borderRadius: 4,
                background: 'var(--border-card)'
              }} />
            </div>

            <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
              {[1, 2, 3].map(i => (
                <div
                  key={i}
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 12,
                    background: 'var(--border-card)'
                  }}
                />
              ))}
            </div>
          </div>

          <div style={{
            height: 14,
            width: '120px',
            borderRadius: 4,
            background: 'var(--border-card)'
          }} />
        </motion.div>
      ))}
    </div>
  );
}
