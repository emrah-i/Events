import { site } from '../shared/content';

/** Placeholder mark: an eight-pointed star. Replace this component (and favicon.svg) with the final logo. */
export function Logo() {
  return <span class="logo">
    <svg aria-hidden="true" width="34" height="34" viewBox="0 0 34 34">
      <path fill="currentColor" d="m17 0 5 5h7v7l5 5-5 5v7h-7l-5 5-5-5H5v-7l-5-5 5-5V5h7z" />
      <path class="logo-core" d="m17 9 2.300 5.700L25 17l-5.700 2.300L17 25l-2.300-5.700L9 17l5.700-2.300z" />
    </svg>
    <span>{site.businessName}</span>
  </span>;
}
