"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Real-time Three.js 3D optical-fiber corridor & particle horizon rendered inside the
 * Scroll-Into-Visor portal. Responds to pointer parallax and scroll depth.
 */
export function VisorScene3D({ active, intensity }: { active: boolean; intensity: number }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(active);
  const intensityRef = useRef(intensity);

  activeRef.current = active;
  intensityRef.current = intensity;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let width = Math.max(1, host.clientWidth);
    let height = Math.max(1, host.clientHeight);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0b0a09, 0.055);

    const camera = new THREE.PerspectiveCamera(58, width / height, 0.1, 60);
    camera.position.set(0, 0.35, 6);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    host.appendChild(renderer.domElement);

    // 1. Perspective Floor Fiber Grid
    const gridHelper = new THREE.GridHelper(44, 34, 0xff5c0a, 0x2b2622);
    gridHelper.position.y = -2.1;
    gridHelper.position.z = -12;
    scene.add(gridHelper);

    // 2. Receding Optical Signal Rings (corridor tunnel arches)
    const tunnelGroup = new THREE.Group();
    const ringGeo = new THREE.RingGeometry(4.2, 4.24, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xff5c0a,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.22,
    });
    const rings: THREE.Mesh[] = [];
    for (let i = 0; i < 8; i += 1) {
      const m = new THREE.Mesh(ringGeo, ringMat);
      m.position.z = -i * 4.5;
      tunnelGroup.add(m);
      rings.push(m);
    }
    scene.add(tunnelGroup);

    // 3. Drifting Optical Data Particles
    const count = 240;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const orange = new THREE.Color("#ff5c0a");
    const gold = new THREE.Color("#f5b700");
    const warmWhite = new THREE.Color("#f6f2ea");

    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 1.6 + Math.random() * 5.8;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = Math.sin(angle) * radius * 0.65;
      positions[i * 3 + 2] = -Math.random() * 36;

      const c = i % 5 === 0 ? orange : i % 9 === 0 ? gold : warmWhite;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const particleMat = new THREE.PointsMaterial({
      size: 0.075,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const points = new THREE.Points(particleGeo, particleMat);
    scene.add(points);

    // Pointer parallax
    let targetX = 0;
    let targetY = 0.35;
    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      targetX = nx * 0.55;
      targetY = 0.35 - ny * 0.32;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const ro = new ResizeObserver(() => {
      if (!host) return;
      width = Math.max(1, host.clientWidth);
      height = Math.max(1, host.clientHeight);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    });
    ro.observe(host);

    let rafId = 0;
    const tick = () => {
      rafId = requestAnimationFrame(tick);
      if (!activeRef.current) return;

      const speed = 0.045 + intensityRef.current * 0.075;

      // Advance floor grid seamlessly
      gridHelper.position.z += speed * 1.4;
      if (gridHelper.position.z > -10.7) gridHelper.position.z = -12;

      // Advance optical rings
      for (const r of rings) {
        r.position.z += speed * 1.5;
        if (r.position.z > 4) r.position.z -= 36;
      }

      // Stream particles forward
      const pos = particleGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < count; i += 1) {
        let z = pos.getZ(i) + speed * 2.2;
        if (z > 5) z = -34;
        pos.setZ(i, z);
      }
      pos.needsUpdate = true;

      camera.position.x += (targetX - camera.position.x) * 0.05;
      camera.position.y += (targetY - camera.position.y) * 0.05;
      camera.lookAt(0, 0, -18);

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      ro.disconnect();
      ringGeo.dispose();
      ringMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();
      if (host.contains(renderer.domElement)) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={hostRef} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />;
}
