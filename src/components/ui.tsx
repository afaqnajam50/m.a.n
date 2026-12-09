import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const reducedMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* GSAP scroll reveal */
export function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (reducedMotion() || !ref.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current,
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9, delay, ease: 'power3.out', scrollTrigger: { trigger: ref.current, start: 'top 92%', once: true } },
      );
    });
    return () => ctx.revert();
  }, [delay]);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/* 3D tilt card (desktop pointers only) */
export function Tilt({ children, className = '', as = 'article' }: { children: ReactNode; className?: string; as?: 'div' | 'article' }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion() || !matchMedia('(pointer: fine)').matches) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      gsap.to(el, { rotateY: px * 9, rotateX: -py * 9, transformPerspective: 900, duration: 0.4, ease: 'power2.out' });
      el.style.setProperty('--mx', `${(px + 0.5) * 100}%`);
      el.style.setProperty('--my', `${(py + 0.5) * 100}%`);
    };
    const leave = () => gsap.to(el, { rotateX: 0, rotateY: 0, duration: 0.6, ease: 'power3.out' });
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      gsap.killTweensOf(el);
    };
  }, []);
  const Tag = as as 'div';
  return (
    <Tag ref={ref as React.RefObject<HTMLDivElement>} className={`card tilt ${className}`}>
      {children}
    </Tag>
  );
}

/* Desktop custom cursor */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!matchMedia('(pointer: fine)').matches || reducedMotion()) return;
    const d = dot.current!, r = ring.current!;
    document.documentElement.classList.add('has-cursor');
    gsap.set([d, r], { xPercent: -50, yPercent: -50, opacity: 0 });
    const rx = gsap.quickTo(r, 'x', { duration: 0.35, ease: 'power3' });
    const ry = gsap.quickTo(r, 'y', { duration: 0.35, ease: 'power3' });
    const move = (e: PointerEvent) => {
      gsap.set(d, { x: e.clientX, y: e.clientY, opacity: 1 });
      gsap.set(r, { opacity: 1 });
      rx(e.clientX);
      ry(e.clientY);
      r.classList.toggle('on', !!(e.target as Element)?.closest?.('a,button,summary,label,select,[role=button]'));
    };
    const out = () => gsap.set([d, r], { opacity: 0 });
    window.addEventListener('pointermove', move);
    document.addEventListener('pointerleave', out);
    return () => {
      document.documentElement.classList.remove('has-cursor');
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', out);
    };
  }, []);
  return (
    <>
      <div ref={ring} className="cursor-ring" aria-hidden />
      <div ref={dot} className="cursor-dot" aria-hidden />
    </>
  );
}

/* Background video: only plays while its section is in view */
export function VideoBackdrop({ src }: { src: string }) {
  const v = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = v.current;
    const host = el?.parentElement;
    if (!el || !host) return;
    const reduce = reducedMotion();
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !reduce && !document.hidden) el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.12 },
    );
    io.observe(host);
    const vis = () => {
      if (document.hidden) el.pause();
    };
    document.addEventListener('visibilitychange', vis);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', vis);
      el.pause();
    };
  }, []);
  return (
    <div className="backdrop" aria-hidden>
      <video ref={v} src={src} muted loop playsInline preload="metadata" disablePictureInPicture />
    </div>
  );
}

export function Scene({ video, className = '', children, id, bare }: { video: string; className?: string; children: ReactNode; id?: string; bare?: boolean }) {
  return (
    <div className={`scene ${className}`} id={id}>
      <VideoBackdrop src={video} />
      {bare ? children : <div className="wrap">{children}</div>}
    </div>
  );
}

export function SectionHead({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <Reveal className="section-head">
      <div className="eyebrow">{eyebrow}</div>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
    </Reveal>
  );
}
