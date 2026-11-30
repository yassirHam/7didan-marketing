"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

type TrailPoint = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  age: number;
  maxAge: number;
  wobbleSeed: number;
};

/* ── Shared 7didan vector geometry helpers ──────────────── */

function buildBubbleShape(r = 0.34) {
  const p = new THREE.Shape();
  p.moveTo(-0.5 + r, 0.5);
  p.lineTo(0.5 - r, 0.5);
  p.quadraticCurveTo(0.5, 0.5, 0.5, 0.5 - r);
  p.lineTo(0.5, -0.5 + r);
  p.quadraticCurveTo(0.5, -0.5, 0.5 - r, -0.5);
  p.lineTo(-0.1, -0.5);
  p.lineTo(-0.44, -0.76);
  p.quadraticCurveTo(-0.5, -0.6, -0.5, -0.5 + r * 0.45);
  p.lineTo(-0.5, 0.5 - r);
  p.quadraticCurveTo(-0.5, 0.5, -0.5 + r, 0.5);
  return p;
}

const SEVEN_PTS: [number, number][] = [
  [-0.25, 0.3],
  [0.27, 0.3],
  [0.27, 0.17],
  [0.03, -0.31],
  [-0.13, -0.31],
  [0.1, 0.17],
  [-0.25, 0.17],
];

function buildSparkShape(R = 0.22, r = 0.06) {
  const s = new THREE.Shape();
  for (let k = 0; k < 8; k += 1) {
    const a = Math.PI / 2 + (k * Math.PI) / 4;
    const rr = k % 2 ? r : R;
    const x = Math.cos(a) * rr;
    const y = Math.sin(a) * rr;
    if (k === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  return s;
}

function polyShape(pts: [number, number][]) {
  const s = new THREE.Shape();
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  return s;
}

function extrudeCentered(shape: THREE.Shape, depth: number, bevel: number) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 5,
    curveSegments: 28,
  });
  g.center();
  return g;
}

/* ── 2D Canvas X-Ray Core helpers (uncovered by liquid trail) ── */

function traceVessel2D(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number) {
  const x = (u: number) => cx + u * s;
  const y = (v: number) => cy + v * s;
  const r = 0.34;

  ctx.beginPath();
  ctx.moveTo(x(-0.5 + r), y(-0.5));
  ctx.lineTo(x(0.5 - r), y(-0.5));
  ctx.quadraticCurveTo(x(0.5), y(-0.5), x(0.5), y(-0.5 + r));
  ctx.lineTo(x(0.5), y(0.5 - r));
  ctx.quadraticCurveTo(x(0.5), y(0.5), x(0.5 - r), y(0.5));
  ctx.lineTo(x(-0.1), y(0.5));
  ctx.lineTo(x(-0.44), y(0.76));
  ctx.quadraticCurveTo(x(-0.5), y(0.6), x(-0.5), y(0.5 - r * 0.45));
  ctx.lineTo(x(-0.5), y(-0.5 + r));
  ctx.quadraticCurveTo(x(-0.5), y(-0.5), x(-0.5 + r), y(-0.5));
  ctx.closePath();
}

function traceSeven2D(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number) {
  const pts: [number, number][] = [
    [-0.25, -0.3],
    [0.27, -0.3],
    [0.27, -0.17],
    [0.03, 0.31],
    [-0.13, 0.31],
    [0.1, -0.17],
    [-0.25, -0.17],
  ];
  ctx.beginPath();
  pts.forEach(([u, v], i) => {
    const px = cx + u * s;
    const py = cy + v * s;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.closePath();
}

function traceSpark2D(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number) {
  const sx = cx + 0.48 * s;
  const sy = cy - 0.48 * s;
  const R = 0.21 * s;
  const r = 0.055 * s;

  ctx.beginPath();
  for (let k = 0; k < 8; k += 1) {
    const a = -Math.PI / 2 + (k * Math.PI) / 4;
    const rr = k % 2 ? r : R;
    const px = sx + Math.cos(a) * rr;
    const py = sy + Math.sin(a) * rr;
    if (k === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawRevealedCore(ctx: CanvasRenderingContext2D, w: number, h: number, time: number) {
  const cx = w * 0.5;
  const cy = h * 0.47;
  const s = Math.min(w, h) * 0.47;

  ctx.clearRect(0, 0, w, h);

  ctx.save();
  traceVessel2D(ctx, cx, cy, s);
  ctx.clip();

  const grad = ctx.createRadialGradient(
    cx + Math.cos(time * 0.9) * s * 0.09,
    cy - s * 0.1 + Math.sin(time * 0.7) * s * 0.07,
    s * 0.06,
    cx,
    cy,
    s * 0.9,
  );
  grad.addColorStop(0, "#ff8744");
  grad.addColorStop(0.42, "#ff5c0a");
  grad.addColorStop(0.8, "#7e2200");
  grad.addColorStop(1, "#120f0d");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Concentric optical retrieval waves
  ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
  ctx.lineWidth = 1.25;
  for (let i = 1; i <= 4; i += 1) {
    const rad = s * (0.16 * i + ((time * 0.06) % 0.16));
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Diagonal fiber telemetry lines
  ctx.strokeStyle = "rgba(245, 183, 0, 0.28)";
  ctx.lineWidth = 1;
  for (let i = -3; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.75, cy + i * s * 0.18);
    ctx.lineTo(cx + s * 0.75, cy + i * s * 0.18 - s * 0.24);
    ctx.stroke();
  }

  // Illuminated white 7 conduit
  ctx.save();
  ctx.shadowColor = "rgba(255, 255, 255, 0.75)";
  ctx.shadowBlur = 18;
  traceSeven2D(ctx, cx, cy, s);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.restore();

  traceVessel2D(ctx, cx, cy, s);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  // Golden spark highlight
  ctx.save();
  ctx.shadowColor = "rgba(245, 183, 0, 0.8)";
  ctx.shadowBlur = 16;
  traceSpark2D(ctx, cx, cy, s);
  ctx.fillStyle = "#f5b700";
  ctx.fill();
  ctx.restore();
}

export function LiquidCenterpiece({
  woken,
  scrollProgress = 0,
  className = "",
}: {
  woken: boolean;
  scrollProgress?: number;
  className?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const webglHostRef = useRef<HTMLDivElement>(null);
  const liquidCanvasRef = useRef<HTMLCanvasElement>(null);

  const wokenRef = useRef(woken);
  const scrollRef = useRef(scrollProgress);
  const pointsRef = useRef<TrailPoint[]>([]);
  const pointerRef = useRef<{ x: number; y: number; nx: number; ny: number; active: boolean }>({
    x: 0,
    y: 0,
    nx: 0,
    ny: 0,
    active: false,
  });

  wokenRef.current = woken;
  scrollRef.current = scrollProgress;

  // 1. Real-Time Three.js PBR Sculptural Vessel + Orbital Fiber Rings + 3D Look-Up & Scroll Dive
  useEffect(() => {
    const host = webglHostRef.current;
    const wrap = wrapRef.current;
    if (!host || !wrap) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = Math.max(1, host.clientWidth);
    let height = Math.max(1, host.clientHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
    camera.position.set(0, 0, 3.85);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    host.appendChild(renderer.domElement);

    // Studio Lighting Rig
    const hemi = new THREE.HemisphereLight(0xfff7ed, 0x1a1715, 1.35);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.8);
    keyLight.position.set(3.2, 4.5, 5.2);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xff5c0a, 2.4);
    rimLight.position.set(-4.2, -1.6, 2.8);
    scene.add(rimLight);

    const topAccent = new THREE.PointLight(0xf5b700, 3.2, 8);
    topAccent.position.set(1.6, 1.8, 2.2);
    scene.add(topAccent);

    // Physical PBR Materials
    const vesselCapMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#181614"),
      roughness: 0.24,
      metalness: 0.28,
      clearcoat: 0.9,
      clearcoatRoughness: 0.14,
    });
    const vesselSideMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#2b2622"),
      roughness: 0.35,
      metalness: 0.45,
      emissive: new THREE.Color("#ff5c0a"),
      emissiveIntensity: 0.08,
    });
    const sevenCapMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#faf7f0"),
      roughness: 0.18,
      metalness: 0.08,
      clearcoat: 0.55,
      emissive: new THREE.Color("#fff5eb"),
      emissiveIntensity: 0.06,
    });
    const sevenSideMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#d4cdc0"),
      roughness: 0.35,
      metalness: 0.15,
    });
    const sparkMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#ff6a1a"),
      roughness: 0.14,
      metalness: 0.3,
      emissive: new THREE.Color("#ff5c0a"),
      emissiveIntensity: 0.55,
    });
    const ringMatA = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#ff5c0a"),
      roughness: 0.22,
      metalness: 0.65,
      emissive: new THREE.Color("#ff5c0a"),
      emissiveIntensity: 0.28,
      transparent: true,
      opacity: 0.68,
    });
    const ringMatB = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#1c1917"),
      roughness: 0.3,
      metalness: 0.75,
      transparent: true,
      opacity: 0.42,
    });
    const nodeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#f5b700"),
      emissive: new THREE.Color("#f5b700"),
      emissiveIntensity: 0.85,
      roughness: 0.2,
    });

    // Build 3D Vessel Hierarchy
    const root = new THREE.Group();
    const vesselGeo = extrudeCentered(buildBubbleShape(), 0.28, 0.065);
    const vesselMesh = new THREE.Mesh(vesselGeo, [vesselCapMat, vesselSideMat]);
    root.add(vesselMesh);

    const sevenGeo = extrudeCentered(polyShape(SEVEN_PTS), 0.075, 0.022);
    const sevenMesh = new THREE.Mesh(sevenGeo, [sevenCapMat, sevenSideMat]);
    sevenMesh.position.set(0, 0.06, 0.2);
    root.add(sevenMesh);

    const sparkGeo = extrudeCentered(buildSparkShape(), 0.07, 0.024);
    const sparkMesh = new THREE.Mesh(sparkGeo, sparkMat);
    sparkMesh.position.set(0.52, 0.54, 0.22);
    root.add(sparkMesh);

    // Dual Orbital Fiber-Optic Rings + Data Nodes
    const orbitGroup = new THREE.Group();
    const torusGeoA = new THREE.TorusGeometry(0.98, 0.0085, 12, 96);
    const ringA = new THREE.Mesh(torusGeoA, ringMatA);
    ringA.rotation.set(Math.PI * 0.36, Math.PI * 0.12, 0);
    orbitGroup.add(ringA);

    const torusGeoB = new THREE.TorusGeometry(1.12, 0.006, 10, 96);
    const ringB = new THREE.Mesh(torusGeoB, ringMatB);
    ringB.rotation.set(-Math.PI * 0.28, -Math.PI * 0.18, 0.3);
    orbitGroup.add(ringB);

    const nodeGeo = new THREE.SphereGeometry(0.032, 16, 16);
    const nodeA = new THREE.Mesh(nodeGeo, nodeMat);
    const nodeB = new THREE.Mesh(nodeGeo, nodeMat);
    orbitGroup.add(nodeA, nodeB);

    root.add(orbitGroup);
    scene.add(root);

    // Initial resting pose (bowed down before dramatic wake / look-up)
    let wakeMix = wokenRef.current ? 1 : 0;
    let curRx = wakeMix ? 0.06 : 0.58;
    let curRy = wakeMix ? -0.14 : -0.28;
    let curY = wakeMix ? 0 : -0.34;
    let curCamZ = 3.85;
    let isVisible = true;

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.01 },
    );
    io.observe(wrap);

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
    const t0 = performance.now();

    const renderFrame = (now: number) => {
      rafId = requestAnimationFrame(renderFrame);
      if (!isVisible) return;

      const t = (now - t0) * 0.001;
      const targetWake = wokenRef.current ? 1 : 0;
      wakeMix += (targetWake - wakeMix) * 0.075;

      const sp = scrollRef.current;
      const ptr = pointerRef.current;

      // Target 3D orientation: bowed before wake -> upright interactive -> camera dive on scroll
      const baseRx = (1 - wakeMix) * 0.58 + wakeMix * (0.05 - ptr.ny * 0.36 - sp * 0.28);
      const baseRy = (1 - wakeMix) * -0.28 + wakeMix * (-0.12 + ptr.nx * 0.55 + sp * 0.55);
      const baseY = (1 - wakeMix) * -0.34 + Math.sin(t * 1.45) * 0.045 * wakeMix;
      const targetCamZ = 3.85 - Math.min(1, sp / 0.55) * 2.25;

      curRx += (baseRx - curRx) * 0.08;
      curRy += (baseRy - curRy) * 0.08;
      curY += (baseY - curY) * 0.08;
      curCamZ += (targetCamZ - curCamZ) * 0.1;

      root.rotation.x = curRx;
      root.rotation.y = curRy + Math.sin(t * 0.6) * 0.05 * wakeMix;
      root.rotation.z = Math.sin(t * 0.75) * 0.025 * wakeMix;
      root.position.y = curY;

      // Spark ignition & gentle pulse
      const sparkScale = (0.55 + wakeMix * 0.45) * (1 + Math.sin(t * 3.0) * 0.08);
      sparkMesh.scale.setScalar(sparkScale);
      sparkMesh.rotation.z = Math.sin(t * 1.1) * 0.14;
      sparkMat.emissiveIntensity = 0.2 + wakeMix * 0.5 + sp * 0.7;

      // Orbital fiber ring motion
      ringA.rotation.z = t * 0.28;
      ringB.rotation.z = -t * 0.2;
      orbitGroup.scale.setScalar(0.84 + wakeMix * 0.16 + sp * 0.25);

      const a1 = t * 0.9;
      nodeA.position.set(Math.cos(a1) * 0.98, Math.sin(a1) * 0.45, Math.sin(a1) * 0.85);
      const a2 = -t * 0.65 + 2.1;
      nodeB.position.set(Math.cos(a2) * 1.12, -Math.sin(a2) * 0.58, Math.sin(a2) * 0.92);

      // Camera dive + key light intensity boost on wake
      camera.position.z = curCamZ;
      keyLight.intensity = 1.1 + wakeMix * 1.9;
      rimLight.intensity = 1.0 + wakeMix * 1.6 + sp * 1.5;

      renderer.render(scene, camera);
    };

    if (reduced) {
      root.rotation.set(0.06, -0.14, 0);
      renderer.render(scene, camera);
    } else {
      rafId = requestAnimationFrame(renderFrame);
    }

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      vesselGeo.dispose();
      sevenGeo.dispose();
      sparkGeo.dispose();
      torusGeoA.dispose();
      torusGeoB.dispose();
      nodeGeo.dispose();
      vesselCapMat.dispose();
      vesselSideMat.dispose();
      sevenCapMat.dispose();
      sevenSideMat.dispose();
      sparkMat.dispose();
      ringMatA.dispose();
      ringMatB.dispose();
      nodeMat.dispose();
      renderer.dispose();
      if (host.contains(renderer.domElement)) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  // 2. Interactive 60fps Liquid Cursor Trail Reveal Overlay
  useEffect(() => {
    const canvas = liquidCanvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const coreCanvas = document.createElement("canvas");
    const coreCtx = coreCanvas.getContext("2d");
    const maskCanvas = document.createElement("canvas");
    const maskCtx = maskCanvas.getContext("2d");
    if (!coreCtx || !maskCtx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      for (const c of [canvas, coreCanvas, maskCanvas]) {
        c.width = width * dpr;
        c.height = height * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      coreCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      maskCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    let rafId = 0;
    const start = performance.now();

    const frame = (now: number) => {
      rafId = requestAnimationFrame(frame);
      const t = (now - start) * 0.001;
      const pts = pointsRef.current;

      ctx.clearRect(0, 0, width, height);
      if (pts.length === 0) return;

      for (let i = pts.length - 1; i >= 0; i -= 1) {
        const p = pts[i];
        p.age += 0.016;
        p.x += p.vx * 0.16;
        p.y += p.vy * 0.16;
        p.vx *= 0.92;
        p.vy *= 0.92;
        if (p.age >= p.maxAge) pts.splice(i, 1);
      }

      if (pts.length === 0) return;

      drawRevealedCore(coreCtx, width, height, t);

      maskCtx.clearRect(0, 0, width, height);
      for (let i = 0; i < pts.length; i += 1) {
        const p = pts[i];
        const life = 1 - p.age / p.maxAge;
        const scale = Math.sin(Math.min(1, p.age * 9) * (Math.PI / 2)) * Math.pow(life, 0.72);
        const r = Math.max(2, p.radius * scale);

        const wobbleX = Math.cos(t * 4.2 + p.wobbleSeed) * (r * 0.09);
        const wobbleY = Math.sin(t * 3.8 + p.wobbleSeed) * (r * 0.09);

        const g = maskCtx.createRadialGradient(
          p.x + wobbleX,
          p.y + wobbleY,
          r * 0.42,
          p.x + wobbleX,
          p.y + wobbleY,
          r,
        );
        g.addColorStop(0, "rgba(0,0,0,1)");
        g.addColorStop(0.76, "rgba(0,0,0,0.96)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        maskCtx.fillStyle = g;
        maskCtx.beginPath();
        maskCtx.arc(p.x + wobbleX, p.y + wobbleY, r, 0, Math.PI * 2);
        maskCtx.fill();
      }

      ctx.save();
      ctx.drawImage(coreCanvas, 0, 0, width, height);
      ctx.globalCompositeOperation = "destination-in";
      ctx.drawImage(maskCanvas, 0, 0, width, height);

      const head = pts[pts.length - 1];
      if (head) {
        const life = 1 - head.age / head.maxAge;
        const r = head.radius * Math.pow(life, 0.72) * 0.85;
        ctx.globalCompositeOperation = "source-atop";
        const rim = ctx.createRadialGradient(head.x - r * 0.3, head.y - r * 0.3, 1, head.x, head.y, r);
        rim.addColorStop(0, "rgba(255,255,255,0.32)");
        rim.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = rim;
        ctx.beginPath();
        ctx.arc(head.x, head.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const prev = pointerRef.current;
    const dx = prev.active ? x - prev.x : 0;
    const dy = prev.active ? y - prev.y : 0;
    const speed = Math.hypot(dx, dy);

    const nx = (x / rect.width - 0.5) * 2;
    const ny = (y / rect.height - 0.5) * 2;
    pointerRef.current = { x, y, nx, ny, active: true };

    const steps = Math.max(1, Math.min(8, Math.ceil(speed / 12)));
    const baseRadius = Math.min(rect.width * 0.19, 64 + Math.min(speed * 0.55, 34));

    for (let s = 1; s <= steps; s += 1) {
      const ratio = s / steps;
      const ix = prev.active ? prev.x + dx * ratio : x;
      const iy = prev.active ? prev.y + dy * ratio : y;
      pointsRef.current.push({
        x: ix,
        y: iy,
        vx: dx * 0.25,
        vy: dy * 0.25,
        radius: baseRadius * (0.85 + Math.random() * 0.22),
        age: 0,
        maxAge: 0.95,
        wobbleSeed: Math.random() * Math.PI * 2,
      });
    }

    if (pointsRef.current.length > 90) {
      pointsRef.current.splice(0, pointsRef.current.length - 90);
    }
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
    pointerRef.current.nx = 0;
    pointerRef.current.ny = 0;
  };

  return (
    <div
      ref={wrapRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative select-none touch-none ${className}`}
    >
      {/* Real-Time Three.js PBR 3D Monolith */}
      <div ref={webglHostRef} className="h-full w-full" aria-hidden="true" />

      {/* Velocity-Driven Liquid Cursor Reveal Canvas */}
      <canvas
        ref={liquidCanvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      />
    </div>
  );
}
