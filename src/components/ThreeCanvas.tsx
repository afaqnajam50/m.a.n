import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { buildStudioScene, detectSoftwareWebGL } from '../three/sceneBuilder';
import type { PerformanceBudget } from '../utils/portfolioLogic';

export type ScenePreset = 'orbit' | 'wireframe' | 'pulse';

interface ThreeCanvasProps {
  budget: PerformanceBudget;
  preset: ScenePreset;
  isDark: boolean;
  onDetectedSoftwareGl?: (isSoft: boolean) => void;
}

export function ThreeCanvas({ budget, preset, isDark, onDetectedSoftwareGl }: ThreeCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const budgetRef = useRef(budget);
  const presetRef = useRef(preset);
  const isDarkRef = useRef(isDark);
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });
  const scrollRef = useRef(0);
  const onSoftGlRef = useRef(onDetectedSoftwareGl);

  useEffect(() => {
    budgetRef.current = budget;
  }, [budget]);

  useEffect(() => {
    presetRef.current = preset;
  }, [preset]);

  useEffect(() => {
    isDarkRef.current = isDark;
  }, [isDark]);

  useEffect(() => {
    onSoftGlRef.current = onDetectedSoftwareGl;
  }, [onDetectedSoftwareGl]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    onSoftGlRef.current?.(isSoftwareGl);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, budgetRef.current.pixelRatioCap)
    );
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const handles = buildStudioScene(renderer, budgetRef.current.particleCount, isSoftwareGl);

    if (!isSoftwareGl) {
      renderer.compile(handles.scene, handles.camera);
    }

    let frameId = 0;
    let disposed = false;
    let contextLost = false;
    const startTime = performance.now();
    let prevTime = startTime;

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
    };

    const handleContextRestored = () => {
      contextLost = false;
      prevTime = performance.now();
      tick();
    };

    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      mouseRef.current.targetX = nx;
      mouseRef.current.targetY = ny;
    };

    const handleScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollRef.current = window.scrollY / maxScroll;
    };

    const handleResize = () => {
      if (disposed) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      handles.camera.aspect = w / h;
      handles.camera.updateProjectionMatrix();
      renderer.setPixelRatio(
        isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, budgetRef.current.pixelRatioCap)
      );
      renderer.setSize(w, h);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);
    handleScroll();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed || contextLost) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed || contextLost) return;
      const now = performance.now();
      const delta = Math.min((now - prevTime) / 1000, 0.05);
      prevTime = now;
      const elapsed = (now - startTime) / 1000;
      const activeBudget = budgetRef.current;
      const activePreset = presetRef.current;
      const dark = isDarkRef.current;

      // Adapt fog and particle opacity gently to theme
      if (handles.scene.fog instanceof THREE.FogExp2) {
        handles.scene.fog.color.setHex(dark ? 0x040812 : 0xeef4fb);
        handles.scene.fog.density = dark ? 0.032 : 0.02;
      }

      const speedScale = activeBudget.tier === 'eco' ? 0.35 : activePreset === 'pulse' ? 1.45 : 1.0;

      // Smooth exponential damping on mouse parallax
      mouseRef.current.x = THREE.MathUtils.damp(mouseRef.current.x, mouseRef.current.targetX, 5, delta);
      mouseRef.current.y = THREE.MathUtils.damp(mouseRef.current.y, mouseRef.current.targetY, 5, delta);

      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;
      const scrollRatio = scrollRef.current;

      // Position core cleanly on desktop right vs mobile upper-right backdrop
      const isCompact = window.innerWidth < 1024;
      const targetGroupX = isCompact ? 0.0 : 2.95 - scrollRatio * 2.4;
      const targetGroupY = isCompact ? 0.45 : 0.15 - scrollRatio * 0.7;

      handles.heroCoreGroup.position.x = THREE.MathUtils.damp(
        handles.heroCoreGroup.position.x,
        targetGroupX + mx * 0.35,
        4,
        delta
      );
      handles.heroCoreGroup.position.y = THREE.MathUtils.damp(
        handles.heroCoreGroup.position.y,
        targetGroupY + my * 0.25 + Math.sin(elapsed * 0.8) * 0.08,
        4,
        delta
      );

      // Core orbital kinematics
      handles.outerRing.rotation.z += delta * 0.28 * speedScale;
      handles.outerRing.rotation.y += delta * 0.12 * speedScale;
      handles.innerRing.rotation.x -= delta * 0.34 * speedScale;
      handles.innerRing.rotation.z += delta * 0.18 * speedScale;
      handles.crystalCore.rotation.y += delta * 0.42 * speedScale;
      handles.crystalCore.rotation.x += delta * 0.16 * speedScale;
      handles.wireLattice.rotation.y -= delta * 0.24 * speedScale;
      handles.satelliteGroup.rotation.y += delta * 0.6 * speedScale;

      // Toggle wireframe vs solid crystal visibility smoothly via preset
      handles.crystalCore.visible = activePreset !== 'wireframe';
      const pulseScale = activePreset === 'pulse' ? 1 + Math.sin(elapsed * 3.2) * 0.08 : 1;
      handles.wireLattice.scale.setScalar(
        THREE.MathUtils.damp(handles.wireLattice.scale.x, pulseScale, 6, delta)
      );

      // Particle field parallax & drift
      handles.particles.rotation.y = elapsed * 0.025 * speedScale + mx * 0.08;
      handles.particles.rotation.x = my * 0.05 + scrollRatio * 0.2;
      handles.floatingAccents.rotation.y = elapsed * 0.04 * speedScale - mx * 0.06;

      handles.camera.position.x = THREE.MathUtils.damp(handles.camera.position.x, mx * 0.45, 3.5, delta);
      handles.camera.position.y = THREE.MathUtils.damp(handles.camera.position.y, 0.2 + my * 0.3, 3.5, delta);
      handles.camera.lookAt(0, 0, -1);

      renderer.render(handles.scene, handles.camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      handles.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      data-testid="three-canvas-container"
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
    />
  );
}
