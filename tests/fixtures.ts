export const futureDate = (days = 120) => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);
export const inquiry = (changes: Record<string, unknown> = {}) => ({
  type: 'wedding', date: futureDate(), guests: 'More than 300', place: 'Rockville, MD', look: 'Garden Table', name: 'Ayşe Demir',
  method: 'email', contact: 'ayse@example.com', note: 'Separate seating, please', website: '',
  key: 'b3b0c442-98fc-4c14-9afb-f4c8996fb924', token: 'token', ...changes,
});
