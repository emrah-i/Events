import { batch, createSignal, For, Show } from 'solid-js';
import { colors, flowerOf, maxParts, partNames, type AmountId, type BloomId, type ColorId, type FlowerId, type GreenId, type Part } from '../shared/design';
import { Segments, Swatches, Tiles } from './controls';
import { menu } from './menu';

const tints = Object.fromEntries((Object.keys(colors) as ColorId[]).map(id => [id, { id, name: colors[id].name, tone: colors[id].tones[1] }])) as Record<ColorId, { id: ColorId; name: string; tone: string }>;
/** Small pictures of every choice, saved by scripts/designer/pictures.mjs. The words beside them say what they show. */
export const Small = (props: { name: string }) => <img src={`/designer/${props.name}.webp`} width="160" height="120" alt="" loading="lazy" decoding="async" />;

const same = (a: Part, b: Part) => a.flower === b.flower && a.color === b.color;
/** What to add when someone asks for another kind of flower: these first, then anything else that is on. */
const favorites: Part[] = [{ flower: 'rose', color: 'white' }, { flower: 'hydrangea', color: 'white' }, { flower: 'ranunculus', color: 'cream' }];
const companions = [...favorites.filter(part => menu.bunches.some(item => same(item, part))), ...menu.bunches];
const kinds = ['One', 'Two', 'Three'].slice(0, Math.min(maxParts, menu.bunches.length)).map((name, i) => ({ id: String(i + 1), name }));
type Bunch = { parts: Part[]; amount: AmountId; bloom: BloomId; green: GreenId };

/** The flowers of a stage or a table: how many, which ones, their colors and the greenery. */
export function FlowerPicker(props: { value: Bunch; onChange: (patch: Partial<Bunch>) => void }) {
  const [active, setActive] = createSignal(0);
  const parts = () => props.value.parts;
  const part = () => parts()[Math.min(active(), parts().length - 1)];
  const setPart = (patch: Partial<Part>) => props.onChange({ parts: parts().map(item => item === part() ? { ...item, ...patch } : item) });
  /** Keeps the color already chosen when the flower comes in it. */
  const colorFor = (id: FlowerId): ColorId => { const list = menu.colorsOf({ flower: id }); return list.includes(part().color) ? part().color : list[0]; };
  function setKinds(count: number) {
    const next = parts().slice(0, count);
    while (next.length < count) next.push({ ...companions.find(option => !next.some(item => item.flower === option.flower)) ?? companions.find(option => !next.some(item => same(item, option))) ?? companions[0] });
    batch(() => { props.onChange({ parts: next }); setActive(Math.min(active(), count - 1)); });
  }
  return <>
    <Segments name="amount" legend="How many?" options={menu.amounts} value={props.value.amount} onChange={amount => props.onChange({ amount })} />
    <Segments always name="bloom" legend="Real or silk?" options={menu.blooms} value={props.value.bloom} onChange={bloom => props.onChange({ bloom })} />
    <Show when={menu.blooms.length > 1}><p class="d-under">The picture looks the same either way.</p></Show>
    <Segments name="kinds" legend="How many kinds or colors?" options={kinds} value={String(parts().length)} onChange={count => setKinds(+count)} />
    <ul role="list" class="d-parts" aria-label="Your flowers">
      <For each={[0, 1, 2]}>{index => <Show when={parts()[index]}>{item => <li classList={{ active: part() === item() }}>
        <button type="button" class="d-part" aria-pressed={part() === item()} onClick={() => setActive(index)}>
          <img src={`/designer/bloom-${item().flower}-${item().color}.webp`} width="48" height="48" alt="" />
          <span><small>{partNames[index]}</small><b>{colors[item().color].name} {flowerOf(item()).plural}</b></span>
        </button>
      </li>}</Show>}</For>
    </ul>
    <Swatches name="color" legend="Color" options={menu.colorsOf(part()).map(id => tints[id])} value={part().color} onChange={color => setPart({ color })} />
    <Tiles name="flower" kind="d-flowers" legend={`${partNames[parts().indexOf(part())]} flower`} options={menu.flowers} value={part().flower} onChange={flower => setPart({ flower, color: colorFor(flower) })}
      picture={id => <img src={`/designer/bloom-${id}-${colorFor(id)}.webp`} width="72" height="72" alt="" loading="lazy" />} />
    <Tiles name="green" kind="d-few" legend="Greenery" options={menu.greens} value={props.value.green} onChange={green => props.onChange({ green })} picture={id => <img src={`/designer/sprig-${id}.webp`} width="72" height="72" alt="" loading="lazy" />} />
  </>;
}
