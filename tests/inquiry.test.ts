import { expect, it } from 'vitest';
import { inquiryEmails, replyLink } from '../src/server/notifications';
import { site } from '../src/shared/content';
import { validateInquiry, type Inquiry } from '../src/shared/inquiry';
import { inquiry } from './fixtures';

const env = { EMAIL_FROM: 'Events <hello@events.example>', LEAD_EMAIL: 'owner@events.example' };
const accept = (changes = {}): Inquiry => {
  const result = validateInquiry(inquiry(changes));
  if (!result.ok) throw new Error(JSON.stringify(result));
  return result.data;
};

it('allows a request without a date or a look', () => {
  const data = accept({ date: '', undecided: 'yes', look: '' });
  expect(data).toMatchObject({ date: '', look: '' });
  expect(inquiryEmails(env, data)[0].subject).toBe('Event request: Wedding, date not decided');
  expect(validateInquiry(inquiry({ date: '' }))).toMatchObject({ ok: false, fields: { date: expect.any(String) } });
});

it('names each field that needs fixing', () => {
  const result = validateInquiry(inquiry({ type: 'gala', date: '2020-01-01', guests: 'lots', place: '', look: 'Ice Palace', name: ' ', contact: 'nope' }));
  expect(Object.keys((result as { fields: object }).fields)).toEqual(['type', 'date', 'guests', 'place', 'look', 'name', 'contact']);
});

it('rejects unknown fields, wrong types and bad keys', () => {
  for (const value of [null, [], 'text', inquiry({ admin: 'yes' }), inquiry({ name: 5 }), inquiry({ key: '1' })]) expect(validateInquiry(value).ok).toBe(false);
});

it('sends the owner everything and lets them reply in one tap', () => {
  const [lead, confirmation, ...rest] = inquiryEmails(env, accept());
  expect(rest).toEqual([]);
  expect(lead).toMatchObject({ to: ['owner@events.example'], reply_to: 'ayse@example.com' });
  for (const detail of ['Wedding (from $3,500)', 'More than 300', 'Rockville, MD', 'Garden Table', 'Separate seating, please']) expect(lead.text).toContain(detail);
  expect(confirmation).toMatchObject({ to: ['ayse@example.com'], reply_to: site.email });
  expect(confirmation.text).toContain('isn’t reserved until we confirm');
});

it('never repeats free text to an address a stranger typed', () => {
  const spam = 'http://spam.example';
  const [, confirmation] = inquiryEmails(env, accept({ name: `Win at ${spam}`, note: spam, place: spam }));
  expect(confirmation.text).not.toContain('spam.example');
  expect(confirmation.text).toMatch(/^Hello,/);
});

it('emails only the owner when the customer prefers a phone', () => {
  const data = accept({ method: 'whatsapp', contact: '+90 532 123 45 67' });
  expect(inquiryEmails(env, data)).toHaveLength(1);
  expect(replyLink(data)).toBe('https://wa.me/905321234567');
});
