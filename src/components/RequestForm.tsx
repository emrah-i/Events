import { createSignal, For, onMount, Show } from 'solid-js';
import { selectedLook, selectedType, selectLook, selectType } from '../lib/selection';
import { createSubmission } from '../lib/submission';
import { guestRanges, looks, mainTypes, moreCelebrations, otherType, price, site, startingAt } from '../shared/content';
import { noteLimit, validateFields } from '../shared/inquiry';
import type { Method } from '../shared/validate';
import { Choices, Field, FieldError, invalid } from './fields';
import { Icon } from './Icon';
import { Photo } from './Photo';

const contactFields = {
  text: { label: 'Mobile number', type: 'tel', autocomplete: 'tel', placeholder: '(301) 555-0123' },
  whatsapp: { label: 'WhatsApp number', type: 'tel', autocomplete: 'tel', placeholder: '(301) 555-0123' },
  email: { label: 'Email address', type: 'email', autocomplete: 'email', placeholder: 'name@example.com' },
} as const;
const replies = { text: 'text you', whatsapp: 'message you on WhatsApp', email: 'email you' };

/** Pass `design` or `table` to send a finished stage or guest table along with the request. */
export function RequestForm(props: { design?: string; table?: string }) {
  const form = createSubmission(validateFields);
  const [undecided, setUndecided] = createSignal(false);
  const [method, setMethod] = createSignal<Method>('text');
  const [today, setToday] = createSignal<string>();
  const look = () => looks.find(item => item.name === selectedLook());
  onMount(() => setToday(new Date().toLocaleDateString('en-CA')));

  return <Show when={!form.sent()} fallback={<div role="status" class="request-sent">
    <Icon name="check" size={28} class="text-poppy" />
    <h3 id="request-sent" tabindex="-1">{form.sent()!.preview ? 'Preview Request Accepted' : 'Request Sent'}</h3>
    <p>{form.sent()!.preview
      ? 'This is a preview, so nothing was sent.'
      : `Thank you, ${form.sent()!.values.name}. We’ll ${replies[form.sent()!.values.method as Method]} within ${site.replyTime} to let you know if we’re free. Your date isn’t reserved until we confirm it with you.`}</p>
    <button type="button" class="button button-quiet" onClick={() => { form.reset(); setUndecided(false); }}>Send Another Request</button>
  </div>}>
    <form method="post" action="/api/inquiries" aria-label="Event request" novalidate aria-busy={form.sending()}
      onSubmit={form.submit} onFocusIn={form.startVerification}
      onInput={event => form.clearError((event.target as HTMLInputElement).name)}>
      <Show when={props.design}><input type="hidden" name="design" value={props.design} /></Show>
      <Show when={props.table}><input type="hidden" name="table" value={props.table} /></Show>
      <Show when={look()}>{chosen => <div class="chosen-look">
        <input type="hidden" name="look" value={chosen().name} />
        <Photo id={chosen().photo} sizes="64px" decorative />
        <p>Your look<strong>{chosen().name}</strong></p>
        <button type="button" aria-label={`Remove ${chosen().name}`} onClick={() => selectLook('')}><Icon name="close" size={16} /></button>
      </div>}</Show>
      <Field name="type" label="What’s the occasion?" error={form.errors().type}>
        <select id="type" name="type" class="control" required {...invalid('type', form.errors().type)}
          onChange={event => selectType(event.currentTarget.value)}>
          <option value="" selected={!selectedType()}>Choose one</option>
          <For each={mainTypes}>{item => <option value={item.id} selected={selectedType() === item.id}>{item.name}</option>}</For>
          <For each={moreCelebrations.groups}>{group => <optgroup label={group.name}>
            <For each={group.items}>{item => <option value={item.id} selected={selectedType() === item.id}>{item.name}</option>}</For>
          </optgroup>}</For>
          <option value={otherType.id} selected={selectedType() === otherType.id}>{otherType.name}</option>
        </select>
        <Show when={startingAt(selectedType())}>{amount => <p class="field-hint">From {price(amount())}</p>}</Show>
      </Field>
      <Field name="date" label="When is it?" error={form.errors().date}>
        <div class="date-row">
          <input id="date" name="date" type="date" class="control" min={today()} disabled={undecided()} {...invalid('date', form.errors().date)} />
          <label class="check"><input type="checkbox" name="undecided" value="yes" checked={undecided()}
            onChange={event => { setUndecided(event.currentTarget.checked); form.clearError('date'); }} />Not decided yet</label>
        </div>
      </Field>
      <div class="field-pair">
        <Field name="guests" label="How many guests?" error={form.errors().guests}>
          <select id="guests" name="guests" class="control" required {...invalid('guests', form.errors().guests)}>
            <option value="">Choose one</option>
            <For each={guestRanges}>{range => <option value={range}>{range}</option>}</For>
          </select>
        </Field>
        <Field name="place" label="City or venue" error={form.errors().place}>
          <input id="place" name="place" class="control" maxlength={120} required {...invalid('place', form.errors().place)} />
        </Field>
      </div>
      <Field name="name" label="Your name" error={form.errors().name}>
        <input id="name" name="name" class="control" autocomplete="name" maxlength={100} required {...invalid('name', form.errors().name)} />
      </Field>
      <Choices name="method" legend="How should we reply?" value={method()} onChange={value => { setMethod(value); form.clearError('contact'); }} options={[
        { value: 'text', label: 'Text', icon: 'text' },
        { value: 'whatsapp', label: 'WhatsApp', icon: 'whatsapp' },
        { value: 'email', label: 'Email', icon: 'email' },
      ]} />
      <Field name="contact" label={contactFields[method()].label} error={form.errors().contact}>
        <input id="contact" name="contact" class="control" type={contactFields[method()].type} autocomplete={contactFields[method()].autocomplete}
          placeholder={contactFields[method()].placeholder} maxlength={254} required {...invalid('contact', form.errors().contact)} />
      </Field>
      <Field name="note" label={<>Anything else we should know? <span class="font-normal">(optional)</span></>} error={form.errors().note}>
        <textarea id="note" name="note" class="control" rows={3} maxlength={noteLimit} placeholder="Colors, budget, or traditions you’d like us to plan for" {...invalid('note', form.errors().note)} />
      </Field>
      <div class="honeypot" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off" /></label></div>
      <div ref={form.widget} />
      <Show when={form.message()}><p class="form-message" role="alert">{form.message()}</p></Show>
      <FieldError name="look" error={form.errors().look || form.errors().method} />
      <button type="submit" class="button button-primary w-full" disabled={!form.ready() || form.sending()}>
        {form.sending() ? 'Sending…' : 'Check My Date'}
      </button>
      <p class="text-center text-sm">No payment now. We only use your details to reply to this request.</p>
      <noscript><p class="form-message">This form needs JavaScript. You can also email us at {site.email}.</p></noscript>
    </form>
  </Show>;
}
