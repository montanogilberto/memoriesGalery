import { createAnimation, type AnimationBuilder } from '@ionic/react';

/** Entrada lenta con un pequeño rebote (regla común de toasts); fundido simple con movimiento reducido. */
export const toastEnterAnimation: AnimationBuilder = (baseEl: HTMLElement, opts) => {
  const wrapperEl = (baseEl.shadowRoot ?? baseEl).querySelector<HTMLElement>('.toast-wrapper')!;
  const { position, top, bottom } = opts as { position: string; top: string; bottom: string };
  const rest = position === 'top' ? top : bottom;
  wrapperEl.style.setProperty('transform', `translateY(${rest})`);

  const wrapper = createAnimation().addElement(wrapperEl);
  const root = createAnimation().addElement(baseEl).addAnimation(wrapper);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    wrapper.fromTo('opacity', 0.01, 1);
    return root.duration(400);
  }

  const dir = position === 'top' ? -1 : 1;
  const at = (px: number) => `translateY(calc(${rest} + ${dir * px}px))`;
  const start = wrapperEl.clientHeight + 40;
  wrapper.keyframes([
    { offset: 0, transform: at(start), opacity: '0.01' },
    { offset: 0.3, transform: at(start * 0.4), opacity: '1' },
    { offset: 0.6, transform: at(-14), opacity: '1' },
    { offset: 0.76, transform: at(6), opacity: '1' },
    { offset: 1, transform: at(0), opacity: '1' },
  ]);
  return root.easing('ease-in-out').duration(1200);
};
