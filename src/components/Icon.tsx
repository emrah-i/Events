import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import type { IconDefinition } from '@fortawesome/fontawesome-common-types';
import {
  faArrowRight, faCheck, faChevronDown, faChevronLeft, faChevronRight, faCommentDots, faEnvelope, faLightbulb, faPhone, faPlus, faXmark,
} from '@fortawesome/free-solid-svg-icons';

// Import icons by name only. Everything not listed here is dropped from the build.
const icons = {
  arrow: faArrowRight,
  check: faCheck,
  chevron: faChevronDown,
  close: faXmark,
  email: faEnvelope,
  light: faLightbulb,
  next: faChevronRight,
  phone: faPhone,
  plus: faPlus,
  previous: faChevronLeft,
  text: faCommentDots,
  whatsapp: faWhatsapp,
} as const;
export type IconName = keyof typeof icons;

/** Draws an icon that only one page needs, so the others don’t download it. */
export function Glyph(props: { icon: IconDefinition; size?: number; class?: string }) {
  const [width, height, , , path] = props.icon.icon;
  return <svg class={props.class} aria-hidden="true" width={props.size ?? 18} height={props.size ?? 18}
    viewBox={`0 0 ${width} ${height}`} fill="currentColor"><path d={path as string} /></svg>;
}
export function Icon(props: { name: IconName; size?: number; class?: string }) {
  return <Glyph icon={icons[props.name]} size={props.size} class={props.class} />;
}
