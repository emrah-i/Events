import type { JSX } from 'solid-js';

/** Line drawings that hang from the string of lights, by celebration id. `solid` parts are filled in. */
const drawings: Record<string, () => JSX.Element> = {
  engagement: () => <>
    <circle cx="39" cy="59" r="16" /><circle cx="61" cy="59" r="16" />
    <path class="solid" d="M54 29h14l5 6-12 9-12-9z" />
  </>,
  henna: () => <>
    <path d="M22 65h56c-3 7-8 9-14 9H36c-6 0-11-2-14-9zM44 65V48h12v17M29 65v-9h8v9M63 65v-9h8v9" />
    <path class="solid" d="M50 26c7 8 6 15 0 16-6-1-7-8 0-16zM33 43c4 5 3 8 0 9-3-1-4-4 0-9zM67 43c4 5 3 8 0 9-3-1-4-4 0-9z" />
  </>,
  wedding: () => <>
    <path d="M29 76V47a21 21 0 0 1 42 0v29M21 76h58" />
    <path d="M37 76c0-14 6-24 13-31 7 7 13 17 13 31" />
    <g class="solid"><circle cx="29" cy="50" r="4.500" /><circle cx="31" cy="38" r="5.500" /><circle cx="40" cy="28.500" r="5" /><circle cx="51" cy="25.500" r="4" /><circle cx="70" cy="42" r="4" /><circle cx="71" cy="51" r="5" /></g>
  </>,
  baby: () => <>
    <path d="M23 46h54c-1 14-9 21-27 21S24 60 23 46zM35 66l-4 10M65 66l4 10M25 73q25 11 50 0" />
    <path class="solid" d="M51 42V24c14 0 25 7 26 18z" />
  </>,
  family: () => <>
    <ellipse cx="35" cy="41" rx="11" ry="13" /><ellipse cx="65" cy="41" rx="11" ry="13" />
    <ellipse class="solid" cx="50" cy="33" rx="12" ry="14" />
    <path d="M35 54c0 10 13 11 14 23M65 54c0 10-13 11-14 23M50 47v30" />
  </>,
  more: () => <>
    <path d="M50 35V23M50 77V65M35 50H23M77 50H65M39.500 39.500l-8-8M68.500 68.500l-8-8M39.500 60.500l-8 8M68.500 31.500l-8 8" />
    <path class="solid" d="m50 41 2.700 6.300L59 50l-6.300 2.700L50 59l-2.700-6.300L41 50l6.300-2.700z" />
    <g class="solid"><circle cx="50" cy="18" r="2.800" /><circle cx="50" cy="82" r="2.800" /><circle cx="18" cy="50" r="2.800" /><circle cx="82" cy="50" r="2.800" /></g>
  </>,
  anniversary: () => <>
    <path d="M50 75C30 61 23 51 23 41a13.500 13.500 0 0 1 27-3 13.500 13.500 0 0 1 27 3c0 10-7 20-27 34z" />
    <path class="solid" d="M50 61c-9-6-13-11-13-16a6.500 6.500 0 0 1 13-1 6.500 6.500 0 0 1 13 1c0 5-4 10-13 16z" />
  </>,
};

export function Charm(props: { id: string }) {
  return <svg class="charm" aria-hidden="true" viewBox="0 0 100 100"><circle class="charm-disc" cx="50" cy="50" r="48" />{drawings[props.id]?.()}</svg>;
}
