import { createSignal } from 'solid-js';

/** Choices made elsewhere on the page that the request form picks up. */
export const [selectedType, selectType] = createSignal('');
export const [selectedLook, selectLook] = createSignal('');
/** True after someone dims the lights in the hero. */
export const [dimmed, setDimmed] = createSignal(false);
