import { For, Match, Show, Switch, type JSX } from 'solid-js';
import { materials } from '../shared/design';
import { mostTables, tableFlowers, touchesInOrder, usesMetal, type Table, type TouchId } from '../shared/table';
import { Checks, Segments, Swatches, Tiles } from './controls';
import { menu } from './menu';
import { FlowerPicker, Small } from './pickers';

const steps = [['start', 'Start'], ['cloth', 'Linens'], ['center', 'Centerpiece'], ['places', 'Places'], ['request', 'Request']] as const;
/** A step goes away when everything in it is switched off. "None" is always there, so one choice means nothing to choose. */
export const tableSteps = steps.filter(([id]) => id === 'center' ? menu.centers.length > 1 || menu.touches.length : id !== 'places' || menu.napkins.length > 1 || menu.chargers.length > 1);

/** Every step of the guest table except the first and the last, which it shares with the stage. */
export function TableSteps(props: { step: string; table: Table; onChange: (patch: Partial<Table>) => void; heading: (text: string) => JSX.Element }) {
  const table = () => props.table;
  const toggle = (id: TouchId, on: boolean) => props.onChange({ touches: touchesInOrder(on ? [...table().touches, id] : table().touches.filter(item => item !== id)) });
  return <Switch>
    <Match when={props.step === 'cloth'}>
      {props.heading('Dress the Table')}
      <Swatches name="cloth" legend="Tablecloth color" options={menu.clothsForTable(table(), 'cloth')} value={table().cloth} onChange={cloth => props.onChange({ cloth })} />
      <Tiles name="linen" kind="d-few" legend="Kind of cloth" options={menu.linens} value={table().linen} onChange={linen => props.onChange({ linen })} picture={id => <Small name={`linen-${id}`} />} />
      <Tiles name="layer" kind="d-few" legend="Over it" options={menu.layers} value={table().layer} onChange={layer => props.onChange({ layer })} picture={id => <Small name={`layer-${id}`} />} />
      <Show when={table().layer !== 'none'}><Swatches name="layer-color" legend={`${table().layer === 'runner' ? 'Runner' : 'Overlay'} color`} options={menu.clothsForTable(table(), 'layerColor')} value={table().layerColor} onChange={layerColor => props.onChange({ layerColor })} /></Show>
      <Tiles name="chairs" kind="d-few" legend="Your hall’s chairs" options={menu.chairs} value={table().chairs} onChange={chairs => props.onChange({ chairs })} picture={id => <Small name={`chairs-${id}`} />} />
      <Show when={table().chairs !== 'plain'}>
        <Swatches name="sash" legend="Sash color" options={menu.clothsForTable(table(), 'sash')} value={table().sash} onChange={sash => props.onChange({ sash })} />
        <Show when={table().chairs === 'cover'}><p class="d-hint">The covers match your tablecloth: {materials[table().cloth].name.toLowerCase()}.</p></Show>
      </Show>
    </Match>
    <Match when={props.step === 'center'}>
      {props.heading('Choose the Centerpiece')}
      <Tiles name="center" kind="d-few" legend="In the middle" options={menu.centers} value={table().center} onChange={center => props.onChange({ center })} picture={id => <Small name={`center-${id}`} />} />
      <Show when={['tall', 'vase'].includes(table().center)}><p class="d-hint">The flowers sit above eye level, so guests can see each other across the table.</p></Show>
      <Show when={usesMetal(table())}><Segments name="metal" legend="Metal" options={menu.metals} value={table().metal} onChange={metal => props.onChange({ metal })} /></Show>
      <Show when={tableFlowers(table())}><FlowerPicker value={table()} onChange={props.onChange} /></Show>
      <Checks legend="Around it" options={menu.touches} value={table().touches} onChange={toggle} picture={id => <Small name={`touch-${id}`} />} />
    </Match>
    <Match when={props.step === 'places'}>
      {props.heading('Set Each Place')}
      <Tiles name="napkin" kind="d-four" legend="Napkins" options={menu.napkins} value={table().napkin} onChange={napkin => props.onChange({ napkin })} picture={id => <Small name={`napkin-${id}`} />} />
      <Show when={table().napkin !== 'none'}><Swatches name="napkin-color" legend="Napkin color" options={menu.clothsForTable(table(), 'napkinColor')} value={table().napkinColor} onChange={napkinColor => props.onChange({ napkinColor })} /></Show>
      <Tiles name="charger" kind="d-few" legend="Charger plates" options={menu.chargers} value={table().charger} onChange={charger => props.onChange({ charger })} picture={id => <Small name={`charger-${id}`} />} />
      <p class="d-hint">{menu.chargers.length > 1 ? 'A charger is a wide plate that sits under the dinner plate. ' : ''}The plates, glasses, and silverware in the picture are your hall’s or caterer’s.</p>
    </Match>
  </Switch>;
}

/** The rest of the first step: the table's shape, how many there are, and the room. */
export function TableBasics(props: { table: Table; onChange: (patch: Partial<Table>) => void }) {
  return <>
    <Segments name="shape" legend="What shape are your hall’s tables?" options={menu.shapes} value={props.table.shape} onChange={shape => props.onChange({ shape })} />
    <div class="field d-group">
      <label class="field-label" for="d-count">How many tables, more or less?</label>
      <input id="d-count" class="control d-count" type="number" inputmode="numeric" min="1" max={mostTables} aria-describedby="d-count-hint" value={props.table.count || ''}
        onChange={event => { const count = Math.min(mostTables, Math.max(0, Math.round(+event.currentTarget.value || 0))); event.currentTarget.value = count ? String(count) : ''; props.onChange({ count }); }} />
      <p class="d-under" id="d-count-hint">Leave it empty if you don’t know yet. Most round tables seat 8 to 10 guests.</p>
    </div>
    <Segments name="room" legend="Where will they stand?" options={menu.rooms} value={props.table.room} onChange={room => props.onChange({ room })} />
    <p class="d-hint">Your hall provides the tables and chairs. We dress them.</p>
  </>;
}
/** What the page calls each thing. */
export const words = {
  stage: { title: 'Design Your Stage', thing: 'stage', kept: 'Stage' },
  table: { title: 'Design Your Guest Tables', thing: 'table', kept: 'Table' },
} as const;
export const PaletteDots = (props: { tones: readonly string[] }) => <svg viewBox="0 0 66 26" aria-hidden="true"><For each={props.tones}>{(tone, i) => <circle cx={13 + i() * 20} cy="13" r="12" fill={tone} />}</For></svg>;
