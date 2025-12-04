import React, { Suspense, useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, useGLTF, Stage, Html } from '@react-three/drei';

/*
  Model Component
  - Loads the GLTF/GLB model.
  - Handles rotation logic if needed (auto-rotate).
*/
function Model({ path }) {
  const { scene } = useGLTF(path);
  const ref = useRef();

  // Auto-rotate slightly
  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y += 0.005;
    }
  });

  return <primitive object={scene} ref={ref} />;
}

/*
  Loader Component
  - Shows a loading spinner while the model loads.
*/
function Loader() {
  return (
    <Html center>
      <div style={{ color: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div className="spinner" style={{ 
          width: '40px', 
          height: '40px', 
          border: '4px solid rgba(0, 240, 255, 0.3)', 
          borderTop: '4px solid #00f0ff', 
          borderRadius: '50%', 
          animation: 'spin 1s linear infinite' 
        }}></div>
        <p style={{ marginTop: '10px', fontFamily: 'Inter, sans-serif', fontSize: '0.9rem' }}>Cargando modelo...</p>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    </Html>
  );
}

/*
  Error Fallback Component
  - Shows an error message if the model fails to load.
*/
function ErrorFallback({ error }) {
  return (
    <Html center>
      <div style={{ color: '#ff0055', textAlign: 'center', fontFamily: 'Inter, sans-serif', maxWidth: '300px' }}>
        <h3>Error al cargar modelo</h3>
        <p style={{ fontSize: '0.8rem', color: '#ccc' }}>
          No se pudo encontrar el archivo del modelo 3D. 
          Asegúrate de que exista en <code>public/models/sample1.glb</code>.
        </p>
      </div>
    </Html>
  );
}

/*
  Main Viewer Component
  - Sets up the Canvas, Lighting, and Controls.
*/
export default function Model3DViewer({ modelPath = "/models/adamHead.gltf" }) {
  const [hasError, setHasError] = useState(false);

  // Simple error boundary effect (in a real app, use a proper ErrorBoundary)
  useEffect(() => {
    // We can't easily catch async suspense errors here without a boundary, 
    // but we can check if the file exists via fetch before trying to load if we wanted to be safe.
    // For now, we rely on the user providing the file.
  }, []);

  return (
    <div style={{ width: '100%', height: '500px', background: 'radial-gradient(circle at center, #1a1a1a 0%, #0a0a0a 100%)', borderRadius: '16px', overflow: 'hidden', position: 'relative' }}>
        <div style={{ position: 'absolute', top: '20px', left: '20px', zIndex: 10, pointerEvents: 'none' }}>
            <span style={{ 
                background: 'rgba(0,0,0,0.5)', 
                color: '#00f0ff', 
                padding: '5px 10px', 
                borderRadius: '4px', 
                fontSize: '0.8rem', 
                border: '1px solid rgba(0, 240, 255, 0.3)' 
            }}>
                Interactivo: Rota con el mouse
            </span>
        </div>
      
      <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 0, 4], fov: 50 }}>
        <Suspense fallback={<Loader />}>
            <Stage environment="city" intensity={0.6}>
                <ErrorBoundaryWrapper setHasError={setHasError}>
                    <Model path={modelPath} />
                </ErrorBoundaryWrapper>
            </Stage>
        </Suspense>
        <OrbitControls autoRotate={false} enableZoom={true} />
      </Canvas>
      
      {hasError && <ErrorFallback />}
    </div>
  );
}

// Helper to catch errors in the async component
function ErrorBoundaryWrapper({ children, setHasError }) {
    try {
        return children;
    } catch (e) {
        console.error("Error loading model:", e);
        setHasError(true);
        return null;
    }
}
