'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';

export default function MobileCard() {
  return (
    <div
      style={{
        position: 'absolute',
        top: '4%',
        right: '6%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          width: 8,
          height: 70,
          background:
            'linear-gradient(180deg, rgba(255,255,255,0.55), rgba(255,255,255,0.1))',
          borderRadius: 4,
        }}
      />

      <motion.div
        animate={{ rotate: [-6, 6, -6] }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        style={{
          transformOrigin: 'top center',
          width: 130,
          borderRadius: 18,
          overflow: 'hidden',
          border: '1px solid rgba(255,255,255,0.15)',
          background: '#111',
          boxShadow: '0 20px 40px rgba(0,0,0,0.45)',
        }}
      >
        <Image
          src="/assets/card-front.png"
          alt="Sanjay Ramamoorthy"
          width={130}
          height={160}
          style={{ width: '100%', height: 'auto', display: 'block' }}
          priority
        />
        <div style={{ padding: '8px 10px', textAlign: 'center' }}>
          <p
            style={{
              color: '#fff',
              fontSize: 12,
              fontWeight: 700,
              margin: 0,
            }}
          >
            Sanjay Ramamoorthy
          </p>
          <p
            style={{
              color: 'rgba(255,255,255,0.5)',
              fontSize: 9,
              margin: '2px 0 0',
            }}
          >
            Cloud &amp; DevOps Enthusiast
          </p>
        </div>
      </motion.div>
    </div>
  );
}
