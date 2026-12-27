import { useId } from 'react';
import { PAGE, type Shape } from './shapes';
import './DocumentPreview.css';

const ANCHOR = { left: 'start', center: 'middle', right: 'end' } as const;

function ShapeView({ shape: s, gradientId }: { shape: Shape; gradientId: string }) {
  if (s.kind === 'line') return <line x1={s.x1} x2={s.x2} y1={s.y} y2={s.y} stroke={s.color} strokeWidth={0.75} />;
  if (s.kind === 'text') {
    return (
      <text x={s.x} y={s.y} fontSize={s.size} fontWeight={s.bold ? 700 : 400} fontStyle={s.italic ? 'italic' : undefined} fill={s.color} textAnchor={ANCHOR[s.align ?? 'left']}>
        {s.text}
      </text>
    );
  }
  const solid = typeof s.fill === 'string';
  return (
    <>
      {typeof s.fill !== 'string' && (
        <linearGradient id={gradientId}><stop stopColor={s.fill.from} /><stop offset="1" stopColor={s.fill.to} /></linearGradient>
      )}
      <rect x={s.x} y={s.y} width={s.w} height={s.h} rx={s.r ?? 0} fill={solid ? (s.fill as string) : `url(#${gradientId})`} />
    </>
  );
}

/** Dibuja las mismas formas que el PDF, página por página. */
export function DocumentPreview({ pages, label }: { pages: Shape[][]; label: string }) {
  const id = useId();
  return (
    <div className="doc-preview">
      {pages.map((shapes, p) => (
        <svg key={p} viewBox={`0 0 ${PAGE.width} ${PAGE.height}`} role="group" aria-label={`${label}, página ${p + 1}`}>
          {shapes.map((s, i) => <ShapeView key={i} shape={s} gradientId={`${id}-${p}-${i}`} />)}
        </svg>
      ))}
    </div>
  );
}
