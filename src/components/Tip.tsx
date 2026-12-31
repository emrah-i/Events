/** Keeps a note on the screen and clear of the header. Call it as the pointer or keyboard reaches the thing the note is about. */
export function placeTip(event: Event) {
  const around = event.currentTarget as HTMLElement;
  const tip = around.querySelector<HTMLElement>('.tip');
  if (!tip) return;
  around.removeAttribute('data-hushed');
  const box = around.getBoundingClientRect();
  const left = box.left + (box.width - tip.offsetWidth) / 2;
  const kept = Math.max(12, Math.min(left, document.documentElement.clientWidth - 12 - tip.offsetWidth));
  tip.style.setProperty('--shift', `${kept - left}px`);
  if (!tip.hasAttribute('data-always-below')) tip.toggleAttribute('data-below', box.top - tip.offsetHeight < 100);
}

/** Escape puts the note away without moving. */
export function hushTip(event: KeyboardEvent) {
  if (event.key === 'Escape') (event.currentTarget as HTMLElement).setAttribute('data-hushed', '');
}

/** A see-through note that explains the thing next to it. Its parent needs the class "has-tip". */
export function Tip(props: { id: string; text: string; below?: boolean }) {
  return <span class="tip" role="tooltip" id={props.id} data-below={props.below ? '' : undefined} data-always-below={props.below ? '' : undefined}>{props.text}</span>;
}
