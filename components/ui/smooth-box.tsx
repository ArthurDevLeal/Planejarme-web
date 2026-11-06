'use client';

import { cn } from '@/lib/utils';
import { useLayoutEffect, useRef, type ComponentProps, type CSSProperties, type ReactNode } from 'react';

// Mesma curva do SmoothShape do Kotlin: arco começa em 1.28×r, alças em 0.22×a.
function smoothPath(w: number, h: number, radius: number) {
  const a = Math.min(radius * 1.28, w / 2, h / 2);
  const c = a * 0.22;
  return `M${a} 0L${w - a} 0C${w - c} 0 ${w} ${c} ${w} ${a}L${w} ${h - a}C${w} ${h - c} ${w - c} ${h} ${w - a} ${h}L${a} ${h}C${c} ${h} 0 ${h - c} 0 ${h - a}L0 ${a}C0 ${c} ${c} 0 ${a} 0Z`;
}

type Props = Omit<ComponentProps<'div'>, 'ref'> & {
  radius?: number;
  border?: number;
  borderTop?: string;
  borderBottom?: string;
  fill?: string;
  className?: string;
  /** Layout do conteúdo (flex, gap, padding): os filhos ficam no elemento interno. */
  innerClassName?: string;
  /** Sombra de vidro. clip-path corta box-shadow, então a sombra vem de um wrapper com drop-shadow. */
  lift?: boolean;
  /** Com `lift`, `className` vai para o wrapper; esta classe fica no elemento recortado. */
  boxClassName?: string;
  style?: CSSProperties;
  children?: ReactNode;
};

export function SmoothBox({
  radius = 28,
  border = 1,
  borderTop = 'var(--glass-edge-top)',
  borderBottom = 'var(--glass-edge-bottom)',
  fill = 'var(--card)',
  className = '',
  innerClassName,
  lift = false,
  boxClassName,
  style,
  children,
  ...props
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const innerRadius = Math.max(0, radius - border);

  // Direto no DOM: com estado, cada card renderizaria de novo ao montar e o recorte chegaria um frame depois.
  useLayoutEffect(() => {
    const outer = ref.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;
    const ro = new ResizeObserver(([e]) => {
      const { inlineSize: w, blockSize: h } = e.borderBoxSize[0];
      outer.style.clipPath = `path("${smoothPath(w, h, radius)}")`;
      outer.style.borderRadius = '';
      inner.style.clipPath = `path("${smoothPath(w - 2 * border, h - 2 * border, innerRadius)}")`;
      inner.style.borderRadius = '';
    });
    ro.observe(outer);
    return () => ro.disconnect();
  }, [radius, border, innerRadius]);

  const box = (
    <div
      ref={ref}
      className={lift ? cn('h-full', boxClassName) : className}
      {...props}
      style={{
        ...style,
        padding: border,
        background: `linear-gradient(${borderTop}, ${borderBottom})`,
        borderRadius: radius,
      }}
    >
      <div
        ref={innerRef}
        data-smooth-inner
        // Fill as a class so a consumer `bg-*` in innerClassName replaces it via tailwind-merge.
        className={cn('bg-(--smooth-fill)', innerClassName)}
        style={{
          height: '100%',
          ['--smooth-fill' as string]: fill,
          borderRadius: innerRadius,
        }}
      >
        {children}
      </div>
    </div>
  );

  if (!lift) return box;
  return (
    <div className={className} style={{ filter: 'var(--glass-lift)' }}>
      {box}
    </div>
  );
}
