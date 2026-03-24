import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, MeshTransmissionMaterial, Sparkles, Sphere } from '@react-three/drei';
import * as THREE from 'three';
import { motion } from 'framer-motion';

// --- Inner Black Hole (Event Horizon) ---
function EventHorizon() {
  return (
    <Sphere args={[1.2, 64, 64]}>
      <meshBasicMaterial color="black" />
    </Sphere>
  );
}

// --- Accretion Disk (Glowing Rings) ---
function AccretionDisk() {
  const diskRef = useRef<THREE.Group>(null);
  
  useFrame(({ clock }) => {
    if (diskRef.current) {
      diskRef.current.rotation.y = clock.getElapsedTime() * 0.2;
      diskRef.current.rotation.z = Math.sin(clock.getElapsedTime() * 0.1) * 0.05;
    }
  });

  return (
    <group ref={diskRef} rotation={[Math.PI / 2.2, 0, 0]}>
      {/* Intense inner photon ring */}
      <mesh>
        <torusGeometry args={[1.5, 0.05, 16, 100]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.9} />
      </mesh>
      
      {/* Main accretion disk inner */}
      <mesh>
        <ringGeometry args={[1.6, 2.5, 64]} />
        <meshBasicMaterial 
          color="#9d4edd" 
          transparent 
          opacity={0.6} 
          side={THREE.DoubleSide} 
          blending={THREE.AdditiveBlending} 
        />
      </mesh>

      {/* Main accretion disk outer fade */}
      <mesh>
        <ringGeometry args={[2.5, 4.0, 64]} />
        <meshBasicMaterial 
          color="#3c096c" 
          transparent 
          opacity={0.3} 
          side={THREE.DoubleSide} 
          blending={THREE.AdditiveBlending} 
        />
      </mesh>
      
      {/* Outer subtle dust */}
      <mesh>
        <ringGeometry args={[4.0, 6.0, 64]} />
        <meshBasicMaterial 
          color="#10002b" 
          transparent 
          opacity={0.15} 
          side={THREE.DoubleSide} 
          blending={THREE.AdditiveBlending} 
        />
      </mesh>
    </group>
  );
}

// --- Gravitational Lensing (Glass Distortion) ---
// This surrounds the black hole and bends light from behind it
function GravitationalLensing() {
  return (
    <Sphere args={[2.8, 64, 64]}>
      <MeshTransmissionMaterial
        backside
        backsideThickness={5}
        thickness={2}
        chromaticAberration={0.4}
        anisotropy={1}
        clearcoat={1}
        clearcoatRoughness={0.1}
        envMapIntensity={0.5}
        distortion={1.5}
        distortionScale={0.5}
        temporalDistortion={0.2}
        ior={2.2}
        transmission={1}
        color="#e0aaff"
        transparent
        opacity={0.15}
      />
    </Sphere>
  );
}

// --- Orbital Dust / Stars that get sucked in ---
function VortexParticles() {
  const particlesRef = useRef<THREE.Points>(null);
  const particleCount = 1500;
  
  const positions = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
        const r = 3.5 + Math.random() * 8;
        const theta = Math.random() * 2 * Math.PI;
        const phi = Math.acos((Math.random() * 2) - 1);
        
        pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.15;
        pos[i * 3 + 2] = r * Math.cos(phi);
    }
    return pos;
  }, []);

  useFrame(({ clock }) => {
    if (particlesRef.current) {
      particlesRef.current.rotation.y = clock.getElapsedTime() * -0.2;
      particlesRef.current.rotation.z = Math.sin(clock.getElapsedTime() * 0.3) * 0.15;
    }
  });

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.06}
        color="#ffffff"
        transparent
        opacity={0.8}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}

export function BlackHoleScene() {
  return (
    <div className="w-full h-full relative" style={{ minHeight: '300px' }}>
      <Canvas camera={{ position: [0, 2.5, 9], fov: 45 }}>
        <ambientLight intensity={0.1} />
        <pointLight position={[0, 0, 0]} intensity={3} color="#9d4edd" />
        
        {/* The components */}
        <EventHorizon />
        <AccretionDisk />
        <GravitationalLensing />
        <VortexParticles />
        <Sparkles count={300} scale={12} size={3} speed={0.6} opacity={0.4} color="#f3e8ff" />

        {/* OrbitControls disabled or limited to prevent breaking the illusion */}
        <OrbitControls 
          enablePan={false} 
          enableZoom={false} 
          maxPolarAngle={Math.PI / 1.5}
          minPolarAngle={Math.PI / 3}
          autoRotate
          autoRotateSpeed={0.8}
        />
      </Canvas>
    </div>
  );
}

// Overlay button and UI
export function BlackHolePortal({ availableCount, language, onTrigger, isCooldown, daysUntilNextRitual, onRefresh }: { availableCount: number; language: 'en' | 'tr'; onTrigger: () => void; isCooldown: boolean; daysUntilNextRitual: number; onRefresh?: () => void; }) {
  // if (!isActive) return null; // Removed to ensure portal is visible during testing or when empty

  const hintText = language === 'tr' 
    ? `${availableCount} kristal evrene sunulmayı bekliyor`
    : `${availableCount} crystals waiting to be offered`;

  let buttonText = language === 'tr' ? "Evrene Gönder" : "Send to Universe";
  
  if (isCooldown && daysUntilNextRitual > 0) {
      buttonText = language === 'tr' ? `${daysUntilNextRitual} gün sonra tekrar` : `Available in ${daysUntilNextRitual} days`;
  }

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 1.5, ease: "easeOut" }}
      className="relative w-full max-w-md mx-auto"
    >
      <div className="text-center mb-4 flex items-center justify-center gap-2">
        <p className="text-xs uppercase tracking-widest font-medium font-mono" style={{ color: 'rgba(224, 170, 255, 0.7)' }}>
          {hintText}
        </p>
        
        {onRefresh && (
          <button 
                onClick={(e) => { e.stopPropagation(); onRefresh(); }}
                className="p-1.5 rounded-full hover:bg-white/10 transition-colors text-purple-300/50 hover:text-purple-200"
                title={language === 'tr' ? "Yenile" : "Refresh"}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M23 4v6h-6"></path>
                <path d="M1 20v-6h6"></path>
                <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
            </svg>
          </button>
        )}
      </div>

      <motion.div 
        className="relative w-full rounded-3xl overflow-hidden cursor-pointer"
        style={{
          height: '280px',
          border: isCooldown ? '1px solid rgba(157, 78, 221, 0.2)' : '1px solid rgba(157, 78, 221, 0.4)',
          boxShadow: isCooldown ? 'inset 0 0 20px rgba(16, 0, 43, 0.9)' : '0 0 50px rgba(60, 9, 108, 0.5), inset 0 0 30px rgba(16, 0, 43, 0.9)',
          background: 'radial-gradient(circle at center, #000000 0%, #10002b 100%)',
          opacity: isCooldown ? 0.7 : 1
        }}
        onClick={onTrigger}
        whileHover={{ scale: 1.02, boxShadow: '0 0 70px rgba(60, 9, 108, 0.7), inset 0 0 30px rgba(16, 0, 43, 0.9)' }}
        whileTap={{ scale: 0.98 }}
      >
        <div className="absolute inset-0 pointer-events-none">
           <BlackHoleScene />
        </div>

        <div className="absolute bottom-6 left-0 right-0 flex justify-center z-10 pointer-events-none">
          <motion.div 
              animate={isCooldown ? undefined : { opacity: [0.7, 1, 0.7], scale: [0.98, 1.02, 0.98] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
              className="px-8 py-3 rounded-full backdrop-blur-md"
              style={{
                  background: 'rgba(16, 0, 43, 0.7)',
                  border: isCooldown ? '1px solid rgba(224, 170, 255, 0.2)' : '1px solid rgba(224, 170, 255, 0.4)',
                  boxShadow: isCooldown ? 'none' : '0 0 20px rgba(157, 78, 221, 0.6)'
              }}
          >
              <span className="text-sm font-semibold tracking-widest text-[#e0aaff] uppercase font-mono" style={{ opacity: isCooldown ? 0.5 : 1 }}>
                  {buttonText}
              </span>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
}
