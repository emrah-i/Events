import { logo, mira, words } from '../shared/logo';

/** "EVENTS BY" is black and "Mira" red on light colors. Both are white on dark ones. */
export function Logo() {
  return <svg class="logo" aria-hidden="true" viewBox={`0 0 ${logo.width} ${logo.height}`} width={logo.width} height={logo.height}>
    <path class="logo-words" d={words} />
    <path class="logo-mira" d={mira} />
  </svg>;
}
