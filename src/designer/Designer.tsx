import { faArrowLeft, faBookmark, faDownload, faLink, faRotateLeft, faShareNodes, faShuffle, faXmark } from '@fortawesome/free-solid-svg-icons';
import { batch, createEffect, createMemo, createSignal, For, Match, on, onCleanup, Show, Switch } from 'solid-js';
import { Glyph, Icon } from '../components/Icon';
import { Logo } from '../components/Logo';
import { RequestForm } from '../components/RequestForm';
import { dimmed } from '../lib/selection';
import { site } from '../shared/content';
import {
  applyLook, canFill, canPrint, colors, decode, encode, firstDesign, hardToRead, hasFlowers, inOrder, isPanel, isTable, isWall, looks, materials,
  palettes, readable, recipe, sizeOf, tidyWords, usesAccent, usesFabric, wordLimits,
  flowery as floweryExtras, type Design, type ExtraId, type SignId,
} from '../shared/design';
import { estimate, estimateTable, showsEstimate } from '../shared/estimate';
import { applyTableLook, decodeTable, encodeTable, tableFlowers, tableLooks, tableRecipe, type Table } from '../shared/table';
import { Checks, Segments, Swatches, Tiles } from './controls';
import './designer.css';
import { menu } from './menu';
import { FlowerPicker, Small } from './pickers';
import scans from './scene/scans.json';
import { address, disclaimer, savePicture } from './scene/studio';
import { Stage } from './Stage';
import { PaletteDots, TableBasics, TableSteps, tableSteps, words } from './TableSteps';

const allSteps = [['start', 'Start'], ['backdrop', 'Backdrop'], ['flowers', 'Flowers'], ['words', 'Words'], ['front', 'Extras'], ['request', 'Request']] as const;
/** A step goes away when everything in it is switched off. "None" is always there, so one choice means nothing to choose. */
const steps = allSteps.filter(([id]) => id === 'words' ? menu.signs.length > 1 || menu.has('writing', 'marquee') || menu.has('writing', 'welcome') : id !== 'front' || menu.seats.length > 1 || menu.extras.length);
type Step = typeof allSteps[number][0] | typeof tableSteps[number][0];
type Mode = 'stage' | 'table';
const swapped = (missing: readonly string[]) => missing.length ? `Not available right now, so we swapped or left out: ${[...new Set(missing)].join(', ')}.` : '';
/** The choices that are on, as in "a flower wall, a head table, or flowers from Extras." */
const either = (list: readonly (string | false)[]) => new Intl.ListFormat('en-US', { type: 'disjunction' }).format(list.filter(item => item !== false));
const smooth = either([menu.has('arches', 'panels') && 'arched panels', menu.has('arches', 'wavy') && 'wavy panels', menu.has('arches', 'layered') && 'a stepped arch', menu.has('archFills', 'cover') && menu.frames.some(({ id }) => canFill({ frame: id })) && 'an arch with a fitted cover']);
const flowery = either([menu.frames.length > 1 && menu.covers.length > 1 && 'an arch', menu.has('backdrops', 'flowers') && 'a flower wall', menu.has('seats', 'table') && 'a head table', menu.extras.some(({ id }) => floweryExtras.includes(id)) && 'flowers from “Extras”']);
/** Stages and tables kept on this device only. */
type Kept = { code: string; picture: string };
const shelves = { stage: 'kept-stages', table: 'kept-tables' } as const;
const mostKept = 8;
function readKept(mode: Mode): Kept[] {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(shelves[mode]) ?? '[]');
    const opens = mode === 'stage' ? decode : decodeTable;
    return Array.isArray(list) ? list.filter((item): item is Kept => !!opens(item?.code) && /^data:image\/(?:webp|jpeg|png);base64,[\w+/=]+$/.test(item?.picture)).slice(0, mostKept) : [];
  } catch { return []; }
}

/** Words for a sign. What is typed is tidied for the sign, but never changed under the customer's fingers. */
function Wording(props: { field: keyof typeof wordLimits; label: string; hint: string; value: string; onChange: (value: string) => void }) {
  const [typed, setTyped] = createSignal(props.value);
  let wait: ReturnType<typeof setTimeout> | undefined;
  createEffect(on(() => props.value, value => { if (tidyWords(props.field, typed()) !== value) setTyped(value); }));
  onCleanup(() => clearTimeout(wait));
  const send = () => { clearTimeout(wait); props.onChange(tidyWords(props.field, typed())); };
  return <div class="field d-group">
    <label class="field-label" for={`d-${props.field}`}>{props.label}</label>
    <input id={`d-${props.field}`} class="control" type="text" autocomplete="off" maxlength={wordLimits[props.field]} aria-describedby={`d-${props.field}-hint`} value={typed()}
      onInput={event => { setTyped(event.currentTarget.value); clearTimeout(wait); wait = setTimeout(send, 450); }} onChange={send} />
    <p class="d-under" id={`d-${props.field}-hint`}>{props.hint}</p>
  </div>;
}

export function Designer() {
  const asked = new URLSearchParams(location.search);
  const [sharedStage, sharedTable] = [asked.get('d'), asked.get('t')];
  const [openedStage, openedTable] = [decode(sharedStage), decodeTable(sharedTable)];
  const startStage = menu.offered(openedStage ?? firstDesign);
  const startTable = openedTable && menu.offeredTable(openedTable);
  const [design, setDesign] = createSignal<Design>(startStage.design);
  /** Nothing until someone opens the guest tables. */
  const [table, setTable] = createSignal<Table | undefined>(startTable?.table);
  const [mode, setMode] = createSignal<Mode>(table() && (location.hash === '#tables' || !openedStage) ? 'table' : 'stage');
  /** Whether they chose anything for the stage, so a table by itself doesn't send a stage nobody asked for. */
  const [staged, setStaged] = createSignal(!!openedStage);
  const [picked, setPicked] = createSignal<Partial<Record<Mode, boolean>>>({});
  const [past, setPast] = createSignal<{ mode: Mode; design: Design; table?: Table; staged: boolean }[]>([]);
  const [step, setStep] = createSignal<Step>('start');
  const [notice, setNotice] = createSignal(sharedStage && !openedStage || sharedTable && !openedTable ? `That link didn’t open, so here’s a ${mode()} to start from.`
    : swapped([...openedStage ? startStage.missing : [], ...startTable?.missing ?? []]));
  const [switching, setSwitching] = createSignal(false);
  const [above, setAbove] = createSignal(false);
  const [keptStages, setKeptStages] = createSignal(readKept('stage'));
  const [keptTables, setKeptTables] = createSignal(readKept('table'));
  let heading: HTMLHeadingElement | undefined;
  let panel!: HTMLDivElement;
  let relight: ((low: boolean) => Promise<void>) | undefined;

  const onTable = () => mode() === 'table';
  const code = createMemo(() => encode(design()));
  const tableCode = createMemo(() => { const now = table(); return now && encodeTable(now); });
  const sends = { stage: () => picked().stage ?? (staged() || !table()), table: () => !!table() && (picked().table ?? true) };
  const sentStage = () => sends.stage() ? code() : undefined;
  const sentTable = () => sends.table() ? tableCode() : undefined;
  const nowCode = () => onTable() ? tableCode()! : code();
  const kept = () => onTable() ? keptTables() : keptStages();
  const has = (id: ExtraId) => design().extras.includes(id);

  // The address always holds the design, so a refresh, bookmark or copied link brings it back.
  createEffect(on([sentStage, sentTable, mode], ([d, t]) => {
    const parts = [d && `d=${d}`, t && `t=${t}`].filter(Boolean).join('&');
    history.replaceState(null, '', `/design${parts && `?${parts}`}${onTable() && d ? '#tables' : ''}`);
  }, { defer: !sharedStage && !sharedTable }));

  const remember = () => setPast(list => [...list.slice(-49), { mode: mode(), design: design(), table: table(), staged: staged() }]);
  /** Any change can bring something that is switched off, such as a color that only some fabrics have. */
  const update = (wanted: Design) => {
    const next = menu.offered(wanted).design;
    if (encode(next) === code()) return;
    batch(() => { remember(); setDesign(next); setStaged(true); setNotice(''); });
  };
  const change = (patch: Partial<Design>) => update({ ...design(), ...patch });
  const updateTable = (wanted: Table) => {
    const next = menu.offeredTable(wanted).table;
    if (encodeTable(next) === tableCode()) return;
    batch(() => { remember(); setTable(next); setNotice(''); });
  };
  const changeTable = (patch: Partial<Table>) => updateTable({ ...table()!, ...patch });
  const undo = () => {
    const last = past().at(-1);
    if (!last) return;
    batch(() => { setDesign(last.design); setTable(last.table ?? table()); setStaged(last.staged); setPast(list => list.slice(0, -1)); if (last.mode !== mode()) { setMode(last.mode); setStep('start'); } });
  };
  function show(next: Mode) {
    if (next === mode()) return;
    batch(() => {
      // The first table comes in the stage's own flowers and colors.
      if (next === 'table' && !table()) setTable(staged() ? menu.matchStage(applyTableLook(0), design()) : menu.offeredTable(applyTableLook(0)).table);
      setMode(next);
      setStep('start');
      setNotice('');
    });
  }
  const toggle = (id: ExtraId, on: boolean) => change({ extras: inOrder(on ? [...design().extras, id] : design().extras.filter(extra => extra !== id)) });
  function setSign(sign: SignId) {
    const next = { ...design(), sign };
    // Lettering needs words to show, and printing needs something smooth to print on.
    if (sign !== 'none' && !next.words) next.words = 'Better Together';
    if (sign === 'vinyl' && !canPrint(next) && canFill(next)) next.fill = 'cover';
    // Only when lettering is first added. After that the color is the customer's.
    update(design().sign === 'none' && sign !== 'none' ? readable(next, menu.inks) : next);
  }
  /** Opens a stage or table kept earlier, and says what has changed since. */
  function reopen(code: string) {
    if (onTable()) {
      const { table, missing } = menu.offeredTable(decodeTable(code)!);
      updateTable(table);
      setNotice(swapped(missing));
    } else {
      const { design, missing } = menu.offered(decode(code)!);
      update(design);
      setNotice(swapped(missing));
    }
  }
  const looksHere = () => onTable() ? menu.tableLooks : menu.looks;
  const colorways = createMemo(() => onTable() ? menu.colorwaysForTable(table()!) : menu.colorwaysFor(design()));
  function keep(list: Kept[], done: string) {
    try { localStorage.setItem(shelves[mode()], JSON.stringify(list)); (onTable() ? setKeptTables : setKeptStages)(list); setNotice(done); } catch { setNotice('This browser won’t let us save here. Copy the link instead.'); }
  }
  function keepThis() {
    const from = document.querySelector<HTMLCanvasElement>('.d-picture')!;
    const small = document.createElement('canvas');
    [small.width, small.height] = [240, 180];
    // The middle of the picture, cut to the shape of the frame.
    const wide = Math.min(from.width, from.height * 4 / 3);
    const high = wide * .75;
    small.getContext('2d')!.drawImage(from, (from.width - wide) / 2, (from.height - high) / 2, wide, high, 0, 0, 240, 180);
    keep([{ code: nowCode(), picture: small.toDataURL('image/jpeg', .8) }, ...kept().filter(item => item.code !== nowCode())].slice(0, mostKept), 'Kept on this device. Find it under Start.');
  }
  const canShare = 'share' in navigator && matchMedia('(pointer: coarse)').matches;
  async function shareLink() {
    try { await navigator.share({ title: `My ${words[mode()].thing} from ${site.businessName}`, url: location.href }); } catch { /* They closed the share sheet. */ }
  }
  async function lights() {
    if (switching()) return;
    setSwitching(true);
    try { await relight?.(!dimmed()); } finally { setSwitching(false); }
  }
  function go(next: Step) {
    setStep(next);
    queueMicrotask(() => {
      const top = panel.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(panel).scrollMarginTop);
      if (scrollY > top) scrollTo({ top, behavior: 'instant' });
      heading?.focus({ preventScroll: true });
    });
  }
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(location.href);
      setNotice(`Link copied. Anyone with it can open ${sends.stage() && sends.table() ? 'your stage and table' : `this ${words[mode()].thing}`}.`);
    } catch { setNotice('Copy the address at the top of your browser to share it.'); }
  }
  async function save() {
    try { await savePicture(onTable() ? table()! : design()); setNotice('Picture saved.'); } catch { setNotice('The picture didn’t save. Try a screenshot instead.'); }
  }
  const list = (): readonly (readonly [Step, string])[] => onTable() ? tableSteps : steps;
  const at = () => list().findIndex(([id]) => id === step());
  const title = (text: string) => <h2 ref={heading} tabindex="-1">{text}</h2>;

  return <>
    <a href="#d-panel" class="skip-link">Skip to the choices</a>
    <header class="site-header d-header">
      <div class="shell flex h-full items-center justify-between gap-3">
        <a href="/" aria-label={`${site.businessName} home`}><Logo /></a>
        <a class="text-link d-home" href="/">Back<span> to the site</span></a>
      </div>
    </header>
    <main id="main" class="d-layout" data-step={step()}>
      <div class="d-stage">
        <Stage subject={onTable() ? table()! : design()} onSign={setAbove} lights={change => { relight = change; }}
          onFail={reason => setNotice(reason === 'browser' ? 'This browser can’t draw the picture. You can still choose everything and send your request.' : 'The picture didn’t load. Check your connection, then choose again.')} />
        <p class="d-mark" aria-hidden="true"><Logo /><span>{address}</span></p>
        <button type="button" class="d-lights" onClick={lights} aria-busy={switching()}><Icon name="light" size={16} />{dimmed() ? 'Lights Up' : 'Dim the Lights'}</button>
        <Show when={onTable()} fallback={<p class="d-size"><b>{sizeOf(design()).name} Stage</b> about {sizeOf(design()).width / 12} feet wide<Show when={showsEstimate}>, about ${estimate(design()).toLocaleString('en-US')}</Show></p>}>
          <p class="d-size"><b>{table()!.shape === 'long' ? 'Long' : 'Round'} Guest Table</b> about {table()!.shape === 'long' ? 8 : 5} feet {table()!.shape === 'long' ? 'long' : 'across'}<Show when={showsEstimate}>, about ${estimateTable(table()!).toLocaleString('en-US')} each</Show></p>
        </Show>
        <p class="d-render">{disclaimer(words[mode()].thing).split('. ')[0]}. <span>{disclaimer(words[mode()].thing).split('. ')[1]}</span></p>
        <div class="d-tools">
          <button type="button" onClick={keepThis}><Glyph icon={faBookmark} size={15} />Keep</button>
          <button type="button" onClick={undo} disabled={!past().length}><Glyph icon={faRotateLeft} size={16} />Undo</button>
          <Show when={onTable() ? tableFlowers(table()!) : hasFlowers(design())}><button type="button" onClick={() => onTable() ? changeTable({ seed: (table()!.seed + 1) % 1000 }) : change({ seed: (design().seed + 1) % 1000 })}><Glyph icon={faShuffle} size={16} />Rearrange</button></Show>
        </div>
        <p class="d-notice" role="status" data-visible={notice() ? '' : undefined}>{notice()}</p>
      </div>

      <div class="d-panel" id="d-panel" ref={panel} tabindex="-1">
        <h1>{words[mode()].title}</h1>
        <div class="d-switch" role="group" aria-label="What to design">
          <button type="button" aria-pressed={!onTable()} onClick={() => show('stage')}>Stage</button>
          <button type="button" aria-pressed={onTable()} onClick={() => show('table')}>Guest Tables</button>
        </div>
        <nav class="d-steps" aria-label="Steps">
          <For each={list()}>{([id, name]) => <button type="button" aria-current={step() === id ? 'step' : undefined} onClick={() => go(id)}>{name}</button>}</For>
        </nav>

        <div class="d-body">
          <Switch>
            <Match when={step() === 'start'}>
              {title(looksHere().length ? 'Start From a Look' : 'Start With the Basics')}
              {/* Two lists, so each starts from its first look on a phone. */}
              <Show when={looksHere().length}><Show when={onTable()} fallback={<ul role="list" class="d-looks" aria-label="Looks">
                <For each={menu.looks}>{item => { const index = looks.indexOf(item); return <li><button type="button" onClick={() => update(applyLook(index, design().seed))}><Small name={`look-${index}`} />{item.name}</button></li>; }}</For>
              </ul>}>
                <ul role="list" class="d-looks" aria-label="Looks">
                  <For each={menu.tableLooks}>{item => { const index = tableLooks.indexOf(item); return <li><button type="button" onClick={() => updateTable(applyTableLook(index, table()!))}><Small name={`table-${index}`} />{item.name}</button></li>; }}</For>
                </ul>
              </Show></Show>
              <Show when={onTable() && staged()}><button type="button" class="button button-quiet d-match" onClick={() => { const next = menu.matchStage(table()!, design()); if (encodeTable(next) === tableCode()) setNotice('It already matches your stage.'); else updateTable(next); }}>Match My Stage</button></Show>
              <Show when={kept().length}>
                <h3 class="d-sub">Kept on This Device</h3>
                <ul role="list" class="d-looks" aria-label={`Kept ${words[mode()].thing}s`}>
                  <For each={kept()}>{(item, index) => <li class="d-kept">
                    <button type="button" aria-label={`Open kept ${words[mode()].thing} ${index() + 1}`} onClick={() => reopen(item.code)}><img src={item.picture} width="240" height="180" alt="" />{words[mode()].kept} {index() + 1}</button>
                    <button type="button" class="d-drop" aria-label={`Remove kept ${words[mode()].thing} ${index() + 1}`} onClick={() => keep(kept().filter(other => other !== item), 'Removed.')}><Glyph icon={faXmark} size={14} /></button>
                  </li>}</For>
                </ul>
              </Show>
              <Show when={colorways().length}><fieldset class="d-group">
                <legend class="field-label">Colors that go together</legend>
                <div class="d-palettes"><For each={colorways()}>{item => <button type="button" onClick={() => onTable() ? updateTable(menu.paintTable(table()!, palettes.indexOf(item))) : update(menu.paint(design(), palettes.indexOf(item)))}>
                  <PaletteDots tones={[materials[item.cloth].tone, materials[item.accent].tone, colors[item.flowers[0]].tones[1]]} />{item.name}
                </button>}</For></div>
              </fieldset></Show>
              <Show when={onTable()} fallback={<>
              <Segments name="size" legend="How big?" options={menu.sizes} value={design().size} onChange={size => change({ size })} />
              <p class="d-hint">The backdrop is about {sizeOf(design()).width / 12} feet wide and {sizeOf(design()).height / 12} feet tall. We’ll fit it to your room.</p>
              <Segments name="room" legend="Where will it stand?" options={menu.rooms} value={design().room} onChange={room => change({ room })} />
              </>}><TableBasics table={table()!} onChange={changeTable} /></Show>
            </Match>

            <Match when={onTable() && step() !== 'request'}><TableSteps step={step()} table={table()!} onChange={changeTable} heading={title} /></Match>

            <Match when={step() === 'backdrop'}>
              {title(menu.frames.length > 1 ? 'Draping and Arch' : 'Draping')}
              <Tiles name="drape" kind="d-four" legend="Behind" options={menu.drapes} value={design().drape} onChange={drape => change({ drape })} picture={id => <Small name={`drape-${id}`} />} />
              <Show when={!['none', 'flowers', 'greenery'].includes(design().drape)}><Swatches name="drape-color" legend={isWall(design()) ? 'Wall color' : 'Draping color'} options={menu.clothsFor(design(), 'drapeColor')} value={design().drapeColor} onChange={drapeColor => change({ drapeColor })} /></Show>
              <Show when={design().drape === 'flowers'}><p class="d-hint">Choose its flowers under “Flowers.”</p></Show>
              <Tiles name="frame" kind="d-four" legend="Arch" options={menu.frames} value={design().frame} onChange={frame => change({ frame })} picture={id => <Small name={`frame-${id}`} />} />
              <Show when={canFill(design())}>
                <Tiles name="fill" kind="d-few" legend="Inside the arch" options={menu.fills} value={design().fill} onChange={fill => change({ fill })} picture={id => <Small name={`fill-${id}`} />} />
                <Show when={!['open', 'greenery'].includes(design().fill)}><Swatches name="fill-color" legend="Fabric in the arch" options={menu.clothsFor(design(), 'fillColor')} value={design().fillColor} onChange={fillColor => change({ fillColor })} /></Show>
              </Show>
              <Show when={usesFabric(design())}><Segments name="fabric" legend="Kind of fabric" options={menu.fabrics} value={design().fabric} onChange={fabric => change({ fabric })} /></Show>
              <Show when={usesAccent(design())}>
                <Swatches name="accent" legend={`${[design().drape === 'swags' && 'Swag', design().drape === 'curtains' && 'Curtain', isPanel(design()) && 'Panel', design().frame === 'canopy' && 'Canopy', has('bows') && 'Bow'].filter(Boolean).join(' and ')} color`}
                  options={menu.clothsFor(design(), 'accent')} value={design().accent} onChange={accent => change({ accent })} />
              </Show>
              <Segments name="metal" legend="Metal" options={menu.metals} value={design().metal} onChange={metal => change({ metal })} />
            </Match>

            <Match when={step() === 'flowers'}>
              {title('Choose the Flowers')}
              <Show when={design().frame !== 'none'}>
                <Tiles name="cover" kind="d-four" legend="On the arch" options={menu.covers} value={design().cover} onChange={cover => change({ cover })} picture={id => <Small name={`cover-${id}`} />} />
              </Show>
              <Show when={hasFlowers(design())} fallback={<p>There are no flowers in this stage yet. {design().frame !== 'none' && menu.covers.length > 1 ? `Choose where they go on the arch${menu.extras.some(({ id }) => floweryExtras.includes(id)) ? ', or add some from “Extras.”' : '.'}` : flowery && `Add ${flowery} first.`}</p>}>
                <FlowerPicker value={design()} onChange={change} />
              </Show>
            </Match>

            <Match when={step() === 'words'}>
              {title('Names and Lettering')}
              <Tiles name="sign" kind="d-few" legend="On the backdrop" options={menu.signsFor(design())} value={design().sign} onChange={setSign} picture={id => <Small name={`sign-${id}`} />} />
              <Show when={smooth && menu.has('signs', 'vinyl') && !menu.signsFor(design()).some(({ id }) => id === 'vinyl')}><p class="d-hint">Printed lettering needs something smooth behind it. Under “Backdrop,” choose {smooth}.</p></Show>
              <Show when={design().sign !== 'none'}>
                <Wording field="words" label="What should it say?" hint="Your names, a date, or a few words. Up to 40 letters." value={design().words} onChange={words => change({ words })} />
                <Show when={above()}><p class="d-hint">The words don’t fit inside this arch, so they hang above it. For words inside, choose a lower seat, a larger stage, or fewer words.</p></Show>
                <Show when={hardToRead(design(), above())}><p class="d-hint">This color is close to what’s behind it, so the words may be hard to read. Try a lighter or darker one.</p></Show>
                <Segments name="script" legend="Style" options={menu.scripts} value={design().script} onChange={script => change({ script })} />
                <Segments name="sign-size" legend="Size" options={menu.signSizes} value={design().signSize} onChange={signSize => change({ signSize })} />
                <Show when={design().sign === 'neon'} fallback={<Swatches name="ink" legend="Lettering color" options={menu.clothsFor(design(), 'ink')} value={design().ink} onChange={ink => change({ ink })} />}>
                  <Swatches name="neon" legend="Neon color" options={menu.neons} value={design().neon} onChange={neon => change({ neon })} />
                </Show>
              </Show>
              <Show when={menu.has('writing', 'marquee')}><Wording field="marquee" label="Big light-up letters" hint="Initials, a number, or a short word such as LOVE. Up to 8. Leave it empty for none." value={design().marquee} onChange={marquee => change({ marquee })} /></Show>
              <Show when={menu.has('writing', 'welcome')}><Wording field="welcome" label="Welcome sign on an easel" hint="Such as “Welcome to our engagement.” Leave it empty for none." value={design().welcome} onChange={welcome => change({ welcome })} /></Show>
              <p class="d-hint">Anyone with the link to your stage can read these words. We’ll check the spelling with you before anything is made.</p>
            </Match>

            <Match when={step() === 'front'}>
              {title('Seats and Extras')}
              <Tiles name="seat" kind="d-four" legend="In the middle" options={menu.seats} value={design().seat} onChange={seat => change({ seat })} picture={id => <Small name={`seat-${id}`} />} />
              <Show when={design().seat !== 'none'}>
                <p class="d-hint">{isTable(design()) ? 'Your hall provides the table and chairs. We dress the table with cloth, flowers, and candles.' : 'We’ll go over the seats with you, or plan around ones your hall has.'}</p>
                <Swatches name="seat-color" legend={isTable(design()) ? 'Tablecloth color' : 'Seat color'} options={menu.clothsFor(design(), 'seatColor')} value={design().seatColor} onChange={seatColor => change({ seatColor })} />
              </Show>
              <Checks legend="Extras" options={menu.extras} value={design().extras} onChange={toggle} picture={id => <Small name={`extra-${id}`} />} />
              <Show when={has('uplights')}><Swatches name="uplight" legend="Uplight color" options={menu.uplights} value={design().uplight} onChange={uplight => change({ uplight })} /></Show>
              <Show when={has('cake')}><p class="d-hint">The cake is yours to bring. We dress the stands around it.</p></Show>
              <Show when={has('carpet')}><Swatches name="carpet" legend="Carpet color" options={menu.clothsFor(design(), 'carpet')} value={design().carpet} onChange={carpet => change({ carpet })} /></Show>
              <Show when={has('balloons')}>
                <Swatches name="balloon" legend="Main balloon color" options={menu.clothsFor(design(), 'balloons')} value={design().balloons[0]} onChange={color => change({ balloons: [color, design().balloons[1]] })} />
                <Swatches name="balloon-second" legend="Second balloon color" options={menu.clothsFor(design(), 'balloons')} value={design().balloons[1]} onChange={color => change({ balloons: [design().balloons[0], color] })} />
              </Show>
            </Match>

            <Match when={step() === 'request'}>
              {title(sends.stage() && sends.table() ? 'Send Us Your Designs' : sends.table() ? 'Send Us Your Table' : 'Send Us Your Stage')}
              <Show when={table()} fallback={<dl class="d-recipe"><For each={recipe(design(), true)}>{line => <div><dt>{line.label}</dt><dd>{line.value}</dd></div>}</For></dl>}>
                <For each={[{ id: 'stage', name: 'Your stage', lines: () => recipe(design(), true) }, { id: 'table', name: 'Your guest tables', lines: () => tableRecipe(table()!) }] as const}>{item => <section class="d-send" aria-label={item.name}>
                  <label class="check"><input type="checkbox" checked={sends[item.id]()} onChange={event => setPicked({ ...picked(), [item.id]: event.currentTarget.checked })} /><b>{item.name}</b></label>
                  <Show when={sends[item.id]()}><dl class="d-recipe"><For each={item.lines()}>{line => <div><dt>{line.label}</dt><dd>{line.value}</dd></div>}</For></dl></Show>
                </section>}</For>
              </Show>
              <div class="d-share">
                <Show when={canShare}><button type="button" class="button button-quiet" onClick={shareLink}><Glyph icon={faShareNodes} size={15} />Share</button></Show>
                <button type="button" class="button button-quiet" onClick={copyLink}><Glyph icon={faLink} size={15} />Copy Link</button>
                <button type="button" class="button button-quiet" onClick={save}><Glyph icon={faDownload} size={15} />Save Picture</button>
              </div>
              <Show when={showsEstimate}><p class="d-estimate">Rough estimate: <b>${((sends.stage() ? estimate(design()) : 0) + (sends.table() ? estimateTable(table()!) * (table()!.count || 1) : 0)).toLocaleString('en-US')}</b>{sends.table() && !table()!.count ? ', with one guest table' : ''}</p></Show>
              <p class="d-hint">The picture is only a render. We’ll confirm the details and the price with you before anything is final.</p>
              <div class="d-form"><RequestForm design={sentStage()} table={sentTable()} /></div>
            </Match>
          </Switch>
          <details class="d-credits">
            <summary>About the pictures</summary>
            <p>{disclaimer(words[mode()].thing)} Some flowers were made from these 3D scans, cropped, simplified, and recolored. All are shared under <a href="https://creativecommons.org/licenses/by/4.0/" rel="license noopener" target="_blank">CC BY 4.0</a>.</p>
            <ul role="list"><For each={Object.values(scans)}>{({ title, by, id }) => <li><a href={`https://sketchfab.com/3d-models/${id}`} rel="noopener" target="_blank">{title}</a> by {by}</li>}</For></ul>
          </details>
        </div>

        <Show when={step() !== 'request'}><div class="d-next">
          <Show when={list()[at() - 1]}>{previous => <button type="button" class="button button-quiet d-back" aria-label={`Back to ${previous()[1]}`} onClick={() => go(previous()[0])}><Glyph icon={faArrowLeft} size={16} /></button>}</Show>
          <button type="button" class="button button-primary" onClick={() => go(list()[at() + 1][0])}>Next: {list()[at() + 1][1]}</button>
        </div></Show>
      </div>
    </main>
  </>;
}
