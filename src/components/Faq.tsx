import { createSignal, For } from 'solid-js';
import { faqs } from '../shared/content';
import { Fold } from './Fold';
import { Icon } from './Icon';

export function Faq() {
  const [open, setOpen] = createSignal<number>();
  return <div class="faq" data-reveal>
    <For each={faqs}>{(item, index) => <Fold open={open() === index()} onChange={now => setOpen(now ? index() : undefined)}
      summary={<><span>{item.question}</span><Icon name="plus" size={16} /></>}>
      <p>{item.answer}</p>
    </Fold>}</For>
  </div>;
}
