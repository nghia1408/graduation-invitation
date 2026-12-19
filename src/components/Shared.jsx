import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';

export function Reveal({ children, className = '', delay = 0, effect = 'up' }) {
  const reduced = useReducedMotion();
  const anchor = useRef(null);
  const inView = useInView(anchor, { once: true, amount: 0.12 });
  const enter = {
    up: { opacity: 0, y: 24 }, left: { opacity: 0, x: -20 },
    right: { opacity: 0, x: 20 }, fade: { opacity: 0 },
    signature: { opacity: 0, clipPath: 'inset(0 100% 0 0)' },
  }[effect];
  const visible = effect === 'signature' ? { opacity: 1, clipPath: 'inset(0 -4% 0 -4%)' } : { opacity: 1, x: 0, y: 0 };
  // Observe the unclipped wrapper; a fully clipped element has no intersection.
  if (effect === 'signature') return <div ref={anchor} className={className}><motion.div className="signature-ink" initial={reduced ? false : enter} animate={inView || reduced ? visible : enter} transition={{ duration: reduced ? 0 : 1.4, delay: reduced ? 0 : delay, ease: [0.22, 1, 0.36, 1] }}>{children}</motion.div></div>;
  return <motion.div className={className} initial={reduced ? false : enter} whileInView={visible} viewport={{ once: true, amount: 0.12 }} transition={{ duration: effect === 'signature' ? 1.4 : 0.85, delay, ease: [0.22, 1, 0.36, 1] }}>{children}</motion.div>;
}

export function Photo({ photo, className = '', eager = false, ...props }) {
  return <img src={photo?.src || '/images/decorations/photo-placeholder.svg'} alt={photo?.alt || 'Kỷ niệm tốt nghiệp'} width={photo?.width} height={photo?.height} className={className} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} decoding="async" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = '/images/decorations/photo-placeholder.svg'; }} {...props} />;
}

export function SectionHeading({ eyebrow, title, subtitle, id }) {
  return <div className="section-heading">{eyebrow && <p className="eyebrow">{eyebrow}</p>}<h2 id={id} className="script">{title}</h2>{subtitle && <p className="heading-subtitle script">{subtitle}</p>}</div>;
}
