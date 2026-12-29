import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import {
  faArrowRight, faCheck, faChevronLeft, faChevronRight, faCommentDots, faEnvelope, faLightbulb, faPhone, faPlus, faXmark,
} from '@fortawesome/free-solid-svg-icons';

// Import icons by name only. Everything not listed here is dropped from the build.
const icons = {
  arrow: faArrowRight,
  check: faCheck,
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

export function Icon(props: { name: IconName; size?: number; class?: string }) {
  const [width, height, , , path] = icons[props.name].icon;
  return <svg class={props.class} aria-hidden="true" width={props.size ?? 18} height={props.size ?? 18}
    viewBox={`0 0 ${width} ${height}`} fill="currentColor"><path d={path as string} /></svg>;
}
