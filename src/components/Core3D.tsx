import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export type PerfMode = 'eco' | 'auto' | 'high';

const PARTICLES: Record<PerfMode, number> = { eco: 450, auto: 1100, high: 2600 };
const DPR_CAP: Record<PerfMode, number> = { eco: 1, auto: 1.5, high: 2 };

const cssColor = (name: string, fallback: string) => {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
};

/** Fixed full-screen Three.js layer: orbital core + particle field with mouse parallax and scroll depth. */
export default function Core3D({ mode }: { mode: PerfMode }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: mode !== 'eco', powerPreference: 'high-performance' });
    } catch {
      return; // no WebGL: the page still works without the 3D layer
    }
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let dprCap = DPR_CAP[mode];
    let count = PARTICLES[mode];
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.z = 7;

    const accent = new THREE.Color(cssColor('--accent', '#ff4d7d'));
    const accent2 = new THREE.Color(cssColor('--accent2', '#ff9a6c'));

    // Orbital core
    const core = new THREE.Group();
    const shell = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.15, 1),
      new THREE.MeshBasicMaterial({ color: accent, wireframe: true, transparent: true, opacity: 0.55 }),
    );
    const inner = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.62, 0),
      new THREE.MeshBasicMaterial({ color: accent2, transparent: true, opacity: 0.28 }),
    );
    const ringMat = new THREE.MeshBasicMaterial({ color: accent2, transparent: true, opacity: 0.6 });
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.01, 8, 160), ringMat);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.008, 8, 160), ringMat);
    ring1.rotation.x = Math.PI / 2.4;
    ring2.rotation.set(Math.PI / 3, 0.6, 0.4);
    const orbiters = [0, 1, 2].map((i) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), new THREE.MeshBasicMaterial({ color: i === 1 ? accent : accent2 }));
      core.add(m);
      return m;
    });
    core.add(shell, inner, ring1, ring2);
    scene.add(core);

    // Particle field
    const max = PARTICLES.high;
    const pos = new Float32Array(max * 3);
    for (let i = 0; i < max; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 28;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 18;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 18;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    pGeo.setDrawRange(0, count);
    const pMat = new THREE.PointsMaterial({ size: 0.04, color: accent2, transparent: true, opacity: 0.75, depthWrite: false, sizeAttenuation: true });
    const points = new THREE.Points(pGeo, pMat);
    scene.add(points);

    let w = 0, h = 0;
    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = (e: PointerEvent) => {
      mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove);

    // Theme-aware colours
    const recolor = () => {
      accent.set(cssColor('--accent', '#ff4d7d'));
      accent2.set(cssColor('--accent2', '#ff9a6c'));
      (shell.material as THREE.MeshBasicMaterial).color.copy(accent);
      (inner.material as THREE.MeshBasicMaterial).color.copy(accent2);
      ringMat.color.copy(accent2);
      pMat.color.copy(accent2);
    };
    const mo = new MutationObserver(recolor);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    let raf = 0;
    let last = performance.now();
    let acc = 0, frames = 0, lowStreak = 0;
    const t0 = performance.now();
    const frameGap = mode === 'eco' ? 1000 / 30 : 0;

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (document.hidden) return;
      const dt = now - last;
      if (dt < frameGap) return;
      last = now;

      // Auto mode: step quality down if frames are slow.
      if (mode === 'auto') {
        acc += dt;
        frames++;
        if (frames >= 90) {
          const avg = acc / frames;
          if (avg > 26) lowStreak++;
          else lowStreak = 0;
          if (lowStreak >= 2 && (count > 500 || dprCap > 1)) {
            count = Math.max(450, Math.floor(count * 0.6));
            dprCap = 1;
            pGeo.setDrawRange(0, count);
            resize();
            lowStreak = 0;
          }
          acc = 0;
          frames = 0;
        }
      }

      const t = (now - t0) / 1000;
      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;

      const doc = document.documentElement;
      const progress = Math.min(1, window.scrollY / Math.max(1, doc.scrollHeight - window.innerHeight));
      const mobile = w < 820;
      const side = mobile ? 0 : Math.cos(progress * Math.PI * 5) * 2.9;

      const k = reduce ? 0 : 1;
      core.position.x += (side - core.position.x) * 0.06;
      core.position.y += ((mobile ? 1.4 : 0) - progress * 1.2 - core.position.y) * 0.06;
      const s = mobile ? 0.7 : 1 - progress * 0.25;
      core.scale.setScalar(s);
      core.rotation.y = t * 0.25 * k + mouse.x * 0.5;
      core.rotation.x = t * 0.1 * k + mouse.y * 0.35;
      ring1.rotation.z = t * 0.4 * k;
      ring2.rotation.z = -t * 0.28 * k;
      orbiters.forEach((o, i) => {
        const a = t * (0.7 + i * 0.25) * k + i * 2.1;
        const r = i === 1 ? 2.45 : 1.95;
        o.position.set(Math.cos(a) * r, Math.sin(a * (i + 1)) * 0.35, Math.sin(a) * r);
      });

      points.rotation.y = progress * 1.6 + t * 0.015 * k;
      points.rotation.x = progress * 0.4;
      camera.position.x += (mouse.x * 0.6 - camera.position.x) * 0.04;
      camera.position.y += (-mouse.y * 0.4 - camera.position.y) * 0.04;
      camera.position.z = 7 - progress * 2.2;
      camera.lookAt(0, 0, 0);

      // Fade the 3D layer after the hero so text stays readable.
      const fade = Math.min(1, window.scrollY / (window.innerHeight * 0.9));
      canvas.style.opacity = String(1 - fade * 0.68);

      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      mo.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose?.();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose?.();
      });
      renderer.dispose();
    };
  }, [mode]);

  return <canvas ref={ref} className="core3d" aria-hidden />;
}
