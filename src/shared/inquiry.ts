import { eventTypes, guestRanges, looks } from './content';
import { clean, contactErrors, hasControl, isUpcoming, isUuid, methods, normalizeContact, singleLine, type Method } from './validate';

export const fieldNames = ['type', 'date', 'undecided', 'guests', 'place', 'look', 'name', 'method', 'contact', 'note'] as const;
export type FieldName = typeof fieldNames[number];
export type FieldErrors = Partial<Record<FieldName, string>>;
export const noteLimit = 1500;

export type Inquiry = {
  type: string; /** Empty when the date isn't decided. */ date: string; guests: string; place: string; look: string;
  name: string; method: Method; contact: string; note: string;
  key: string; token: string;
};

const types = new Set(eventTypes.map(item => item.id));
const lookNames = new Set(looks.map(look => look.name));
const allowed = new Set<string>([...fieldNames, 'key', 'token', 'website']);

export function validateFields(input: Partial<Record<FieldName, string>>): FieldErrors {
  const value = (name: FieldName) => clean(input[name]);
  const errors: FieldErrors = {};
  if (!types.has(value('type'))) errors.type = 'Choose what you’re celebrating';
  if (!value('undecided') && !isUpcoming(value('date'))) errors.date = 'Choose an upcoming date, or check “Not decided yet”';
  if (!guestRanges.includes(value('guests'))) errors.guests = 'Choose the closest number';
  if (!value('place') || !singleLine(value('place'), 120)) errors.place = 'Enter a city or venue';
  if (value('look') && !lookNames.has(value('look'))) errors.look = 'Choose a look from the page';
  if (!value('name') || !singleLine(value('name'), 100)) errors.name = 'Enter your name';
  const method = value('method') as Method;
  if (!methods.includes(method)) errors.method = 'Choose how we should reply';
  else if (!normalizeContact(method, value('contact'))) errors.contact = contactErrors[method];
  if (value('note').length > noteLimit) errors.note = `Keep this under ${noteLimit.toLocaleString('en-US')} characters`;
  else if (hasControl(value('note'))) errors.note = 'Remove the unusual characters';
  return errors;
}

type Result = { ok: true; data: Inquiry } | { ok: false; message: string; fields?: FieldErrors };

export function validateInquiry(value: unknown): Result {
  if (!value || typeof value !== 'object' || Array.isArray(value)
    || Object.entries(value).some(([name, item]) => !allowed.has(name) || typeof item !== 'string')) {
    return { ok: false, message: 'Send a valid request.' };
  }
  const input = value as Record<string, string>;
  const token = input.token ?? '';
  if (!isUuid(input.key ?? '') || token.length > 2048) return { ok: false, message: 'Refresh the page, then try again.' };
  const fields = validateFields(input);
  if (Object.keys(fields).length) return { ok: false, message: 'Check the highlighted fields.', fields };
  const method = input.method as Method;
  return {
    ok: true,
    data: {
      type: input.type, date: clean(input.undecided) ? '' : input.date, guests: clean(input.guests),
      place: clean(input.place), look: clean(input.look), name: clean(input.name), method,
      contact: normalizeContact(method, clean(input.contact))!, note: clean(input.note),
      key: input.key.toLowerCase(), token,
    },
  };
}
