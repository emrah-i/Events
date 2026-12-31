import { For } from 'solid-js';

const tables = [[74, 268], [74, 366], [74, 464], [406, 268], [406, 366], [406, 464]] as const;
const chairs = [0, 60, 120, 180, 240, 300].map(angle => [Math.cos(angle * Math.PI / 180) * 33, Math.sin(angle * Math.PI / 180) * 33].map(Math.round));
const bulbs = [[60, 187], [105, 199], [150, 205], [195, 208], [240, 209], [285, 208], [330, 205], [375, 199], [420, 187]] as const;
const labels = [[1, 128, 50], [2, 240, 118], [3, 240, 532], [4, 181, 324], [5, 74, 366], [6, 60, 187], [7, 330, 522]] as const;

/** A hall seen from above. The numbers match `roomParts` in shared/content.ts. */
export function RoomPlan() {
  return <svg class="room-plan" data-draw viewBox="0 0 480 580" role="img" aria-label="Plan of a hall: the stage and couple’s table at one end, a music table facing them across the dance floor, guest tables on both sides, doorways on both sides of the music table, and an aisle that curves from the right doorway around the music and up the middle to the stage.">
    <path class="plan-wall" d="M118 566H16V14h448v552H362M182 566H298" />
    <path class="plan-line" d="M118 566a32 32 0 0 1 32-32M182 566a32 32 0 0 0-32-32M298 566a32 32 0 0 1 32-32M362 566a32 32 0 0 0-32-32" />
    <rect class="plan-stage" x="92" y="26" width="296" height="124" rx="4" />
    <path class="plan-drape" d="M100 32c24 26 46 26 70 0 24 26 46 26 70 0 24 26 46 26 70 0 24 26 46 26 70 0" />
    <circle class="plan-seat" cx="226" cy="76" r="9" /><circle class="plan-seat" cx="254" cy="76" r="9" />
    <circle class="plan-line" cx="190" cy="78" r="8" /><circle class="plan-line" cx="290" cy="78" r="8" />
    <rect class="plan-table" x="166" y="94" width="148" height="24" rx="3" />
    <rect class="plan-table" x="200" y="518" width="80" height="28" rx="3" />
    <path class="plan-line" d="M227 505q13-10 26 0M218 493q22-16 44 0M209 481q31-23 62 0" />
    <rect class="plan-floor" x="138" y="226" width="204" height="196" rx="4" />
    <path class="plan-aisle" pathLength="1" d="M330 525C330 440 240 480 240 386V150" />
    <For each={tables}>{([x, y]) => <g>
      <circle class="plan-table" cx={x} cy={y} r="23" />
      <For each={chairs}>{([dx, dy]) => <circle class="plan-line" cx={x + dx} cy={y + dy} r="5" />}</For>
    </g>}</For>
    <path class="plan-wire" d="M16 168c100 56 348 56 448 0" />
    <For each={bulbs}>{([x, y]) => <circle class="plan-bulb" cx={x} cy={y} r="4.500" />}</For>
    <For each={labels}>{([number, x, y]) => <g class="plan-label">
      <circle cx={x} cy={y} r="16" /><text x={x} y={y + 6} text-anchor="middle">{number}</text>
    </g>}</For>
  </svg>;
}
