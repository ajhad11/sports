import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RotateCw, ZoomIn, ZoomOut, Sun, Layers, Sparkles } from 'lucide-react';

export default function ProductViewer3D({ product }) {
  const containerRef = useRef(null);
  const [wireframe, setWireframe] = useState(false);
  const [lightingPreset, setLightingPreset] = useState('stadium'); // 'stadium' | 'neon' | 'sunset'
  const [zoomLevel, setZoomLevel] = useState(3.6);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 1. Scene & Camera
    const scene = new THREE.Scene();
    const width = container.clientWidth || 480;
    const height = container.clientHeight || 420;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0.5, zoomLevel);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;

    while (container.firstChild) {
      container.removeChild(container.firstChild);
    }
    container.appendChild(renderer.domElement);

    // 2. Dynamic Lighting based on Preset
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(
      lightingPreset === 'neon' ? 0x00F0FF : lightingPreset === 'sunset' ? 0xFF5A1F : 0xFFFFFF,
      2.5
    );
    keyLight.position.set(3, 4, 3);
    scene.add(keyLight);

    const fillLight = new THREE.PointLight(
      lightingPreset === 'neon' ? 0xFF5A1F : 0x00F0FF,
      2.0,
      20
    );
    fillLight.position.set(-3, -2, 2);
    scene.add(fillLight);

    // 3. 3D Product Geometry & Multi-Layer Materials
    const productGroup = new THREE.Group();
    scene.add(productGroup);

    // Product Base Athletic Form
    const baseGeo = new THREE.DodecahedronGeometry(1.25, 1);
    const baseMat = new THREE.MeshPhysicalMaterial({
      color: lightingPreset === 'neon' ? 0x0F172A : 0x1E293B,
      roughness: 0.15,
      metalness: 0.85,
      clearcoat: 0.8,
      clearcoatRoughness: 0.1,
      wireframe: wireframe,
    });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    productGroup.add(baseMesh);

    // Outer High-Performance Armor Ribs
    const ribsGeo = new THREE.TorusGeometry(1.5, 0.05, 16, 64);
    const ribsMat = new THREE.MeshStandardMaterial({
      color: 0x00F0FF,
      roughness: 0.2,
      metalness: 0.9,
      emissive: 0x00F0FF,
      emissiveIntensity: 0.3,
    });
    const ribsMesh1 = new THREE.Mesh(ribsGeo, ribsMat);
    ribsMesh1.rotation.x = Math.PI / 2;
    productGroup.add(ribsMesh1);

    const ribsMesh2 = new THREE.Mesh(ribsGeo, ribsMat);
    ribsMesh2.rotation.y = Math.PI / 2;
    productGroup.add(ribsMesh2);

    // Ground Shadow Plate
    const shadowGeo = new THREE.PlaneGeometry(3, 3);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.4,
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = -1.5;
    scene.add(shadowMesh);

    // 4. Interactive 360 Drag & Orbit Controls
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };
    let rotationVelocity = { x: 0, y: 0 };

    const onPointerDown = (e) => {
      isDragging = true;
      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e) => {
      if (!isDragging) return;
      const deltaX = e.clientX - previousMousePosition.x;
      const deltaY = e.clientY - previousMousePosition.y;

      productGroup.rotation.y += deltaX * 0.012;
      productGroup.rotation.x += deltaY * 0.012;

      rotationVelocity = { x: deltaY * 0.005, y: deltaX * 0.005 };
      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    // 5. Animation Render Loop
    let animationFrameId;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Smooth inertia momentum when not dragging
      if (!isDragging) {
        productGroup.rotation.y += 0.005 + rotationVelocity.y;
        productGroup.rotation.x += rotationVelocity.x;

        rotationVelocity.x *= 0.95;
        rotationVelocity.y *= 0.95;
      }

      // Gentle floating animation
      productGroup.position.y = Math.sin(elapsed * 2) * 0.05;

      camera.position.z = zoomLevel;
      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.dispose();
    };
  }, [wireframe, lightingPreset, zoomLevel]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '460px', background: 'radial-gradient(circle at center, #1E293B 0%, #0B0F19 85%)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
      {/* 3D Canvas */}
      <div
        ref={containerRef}
        style={{ width: '100%', height: '100%', cursor: 'grab', touchAction: 'none' }}
        title="Drag around to inspect in 360°"
      />

      {/* Top 3D Controls Toolbar */}
      <div style={{ position: 'absolute', top: '16px', right: '16px', display: 'flex', gap: '8px', zIndex: 10 }}>
        {/* Lighting Mode Selector */}
        <button
          onClick={() => setLightingPreset((p) => (p === 'stadium' ? 'neon' : p === 'neon' ? 'sunset' : 'stadium'))}
          className="btn btn-secondary btn-sm"
          style={{ background: 'rgba(15,23,42,0.85)', backdropFilter: 'blur(8px)', padding: '6px 10px', fontSize: '0.75rem', gap: '4px' }}
          title="Change Studio Lighting"
        >
          <Sun size={14} color="var(--primary)" />
          <span style={{ textTransform: 'capitalize' }}>{lightingPreset}</span>
        </button>

        {/* Wireframe Mode Toggle */}
        <button
          onClick={() => setWireframe(!wireframe)}
          className={`btn btn-sm ${wireframe ? 'btn-primary' : 'btn-secondary'}`}
          style={{ background: wireframe ? 'var(--primary)' : 'rgba(15,23,42,0.85)', backdropFilter: 'blur(8px)', padding: '6px 10px', fontSize: '0.75rem', gap: '4px' }}
          title="Toggle Wireframe Mesh"
        >
          <Layers size={14} />
          <span>Mesh</span>
        </button>

        {/* Zoom Controls */}
        <button
          onClick={() => setZoomLevel((z) => Math.max(2.2, z - 0.4))}
          className="btn btn-secondary btn-sm"
          style={{ background: 'rgba(15,23,42,0.85)', padding: '6px 8px' }}
          title="Zoom In"
        >
          <ZoomIn size={14} />
        </button>
        <button
          onClick={() => setZoomLevel((z) => Math.min(5.5, z + 0.4))}
          className="btn btn-secondary btn-sm"
          style={{ background: 'rgba(15,23,42,0.85)', padding: '6px 8px' }}
          title="Zoom Out"
        >
          <ZoomOut size={14} />
        </button>
      </div>

      {/* Bottom Hint */}
      <div style={{ position: 'absolute', bottom: '14px', left: '50%', transform: 'translateX(-50%)', background: 'rgba(15,23,42,0.8)', backdropFilter: 'blur(8px)', border: '1px solid rgba(0,240,255,0.3)', borderRadius: 'var(--radius-full)', padding: '4px 14px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '6px', pointerEvents: 'none' }}>
        <RotateCw size={12} className="spin-slow" />
        <span>360° Interactive 3D Model — Click & Drag to Rotate</span>
      </div>
    </div>
  );
}
