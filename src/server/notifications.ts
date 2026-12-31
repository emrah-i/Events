import { eventTypes, price, site, startingAt } from '../shared/content';
import { decode, encode, hasWords, recipe, withoutWords, type Design } from '../shared/design';
import { decodeTable, encodeTable, tableRecipe } from '../shared/table';
import { longDate } from '../shared/validate';
import { emailFrom, leadEmail } from './email';
import type { Env } from './env';
import type { Inquiry } from './inquiry';

const methodNames = { text: 'Text', whatsapp: 'WhatsApp', email: 'Email' };

/** A link that opens the reply in one tap. */
export function replyLink({ method, contact }: Pick<Inquiry, 'method' | 'contact'>) {
  if (method === 'whatsapp') return `https://wa.me/${contact.replace(/\D/g, '')}`;
  return method === 'text' ? `sms:${contact}` : `mailto:${contact}`;
}

export function inquiryEmails(data: Inquiry) {
  const type = eventTypes.find(entry => entry.id === data.type)!.name;
  const from = startingAt(data.type);
  const date = data.date ? longDate(data.date) : 'Not decided yet';
  const design = decode(data.design);
  const table = decodeTable(data.table);
  // The confirmation goes to an address a stranger typed, so its list and its link leave out every typed word.
  const drawn = (shown: Design | undefined, typed: boolean) => {
    const list = (title: string, lines: { label: string; value: string }[]) => ['', title, ...lines.map(({ label, value }) => `${label}: ${value}`)];
    const codes = [...(shown ? [`d=${encode(shown)}`] : []), ...(table ? [`t=${encodeTable(table)}`] : [])];
    return [
      ...(shown ? list('The stage design:', recipe(shown, typed)) : []), ...(table ? list('The guest tables:', tableRecipe(table)) : []),
      `See ${shown && table ? 'them' : 'it'}: ${new URL(`/design?${codes.join('&')}`, site.url || 'http://localhost:8802').href}`, '',
    ];
  };
  const choices = (typed: boolean) => [
    `Celebration: ${type}${from ? ` (from ${price(from)})` : ''}`,
    `Date: ${date}`,
    `Guests: ${data.guests}`,
    ...(data.look ? [`Look: ${data.look}`] : []),
    ...(design || table ? drawn(design && (typed ? design : withoutWords(design)), typed) : []),
  ];
  // The confirmation goes to an address a stranger typed, so it repeats only choices, never free text.
  const greeting = /^[\p{L}\p{M}’' -]+$/u.test(data.name) ? `Hi ${data.name},` : 'Hello,';
  const details = [
    ...choices(true),
    `City or venue: ${data.place}`,
    ...(data.note ? ['', 'Notes:', data.note] : []),
  ];
  const lead = {
    from: emailFrom, to: [leadEmail],
    ...(data.method === 'email' ? { reply_to: data.contact } : {}),
    subject: `Event request: ${type}, ${data.date ? date : 'date not decided'}`,
    text: `${details.join('\n')}\n\nName: ${data.name}\nReply by: ${methodNames[data.method]}, ${data.contact}\nOpen: ${replyLink(data)}\n\nReference: ${data.key}`,
  };
  // Only people who chose email gave us an address to confirm to.
  if (data.method !== 'email') return [lead];
  return [lead, {
    from: emailFrom, to: [data.contact], reply_to: site.email,
    subject: 'We received your event request',
    text: `${greeting}\n\nThank you for telling us about your celebration. We’ll reply within ${site.replyTime} to let you know if we’re free and talk through your ideas. Your date isn’t reserved until we confirm it with you.\n\n${choices(false).join('\n')}${design && hasWords(design) ? 'The wording for your signs is saved with your request.\n' : ''}\n\nNeed to change something? Just reply to this email.\n\n${site.businessName}`,
  }];
}

export async function sendInquiryEmails(env: Env, data: Inquiry): Promise<'accepted' | 'changed' | 'unavailable'> {
  const emails = inquiryEmails(data);
  try {
    const response = await fetch('https://api.resend.com/emails/batch', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
        // Resend ignores a repeat of the same key, so a retry never sends twice.
        'Idempotency-Key': `events/inquiry/${data.key}`,
      },
      body: JSON.stringify(emails),
      signal: AbortSignal.timeout(8000),
    });
    if (response.ok) {
      const result = await response.json<{ data?: { id?: unknown }[] }>();
      if (result.data?.length === emails.length && result.data.every(entry => typeof entry?.id === 'string' && entry.id)) return 'accepted';
    } else if (response.status === 409) {
      const result = await response.json<{ name?: string }>();
      if (result.name === 'invalid_idempotent_request') return 'changed';
    }
    console.error(JSON.stringify({ event: 'resend_failed', status: response.status }));
  } catch {
    // A timeout can follow acceptance. The next attempt repeats the same key and content.
    console.error(JSON.stringify({ event: 'resend_unreachable' }));
  }
  return 'unavailable';
}
