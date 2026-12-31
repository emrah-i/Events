import { decode } from '../shared/design';
import { decodeTable } from '../shared/table';
import { fieldNames, validateFields, type FieldErrors } from '../shared/inquiry';
import { clean, isUuid, normalizeContact, type Method } from '../shared/validate';

export type Inquiry = {
  type: string; /** Empty when the date isn't decided. */ date: string; guests: string; place: string; look: string; /** Codes from the designer, or empty: a stage, and a guest table. */ design: string; table: string;
  name: string; method: Method; contact: string; note: string;
  key: string; token: string;
};

const allowed = new Set<string>([...fieldNames, 'design', 'table', 'key', 'token', 'website']);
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
  if (input.design && !decode(input.design) || input.table && !decodeTable(input.table)) return { ok: false, message: 'That design didn’t open. Refresh the page, then try again.' };
  const method = input.method as Method;
  return {
    ok: true,
    data: {
      type: input.type, date: clean(input.undecided) ? '' : input.date, guests: clean(input.guests),
      place: clean(input.place), look: clean(input.look), design: input.design ?? '', table: input.table ?? '', name: clean(input.name), method,
      contact: normalizeContact(method, clean(input.contact))!, note: clean(input.note),
      key: input.key.toLowerCase(), token,
    },
  };
}
