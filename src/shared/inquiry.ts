import { eventTypes, guestRanges, looks } from './content';
import { clean, contactErrors, hasControl, isUpcoming, methods, normalizeContact, singleLine, type Method } from './validate';

export const fieldNames = ['type', 'date', 'undecided', 'guests', 'place', 'look', 'name', 'method', 'contact', 'note'] as const;
export type FieldName = typeof fieldNames[number];
export type FieldErrors = Partial<Record<FieldName, string>>;
export const noteLimit = 1500;

const types = new Set(eventTypes.map(item => item.id));
const lookNames = new Set(looks.map(look => look.name));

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
