import celebrationList from '../content/celebrations.json';
import lookList from '../content/looks.json';
import moreList from '../content/more-celebrations.json';
import photoList from '../content/photos.json';
import siteConfig from '../content/site.json';

export type PhotoId = keyof typeof photoList;
export const photo = (id: PhotoId) => photoList[id];

type Review = { name: string; occasion?: string; text: string };
export const site = { ...siteConfig, reviews: siteConfig.reviews as Review[] };
export const telephone = site.phone && `tel:${site.phone.replace(/[^+\d]/g, '').replace(/^(\d{10})$/, '+1$1')}`;

export type Celebration = { id: string; name: string; turkish: string; from: number; photo: PhotoId; line: string };
export const celebrations = celebrationList as Celebration[];
export const price = (amount: number) => `$${amount.toLocaleString('en-US')}`;
export const startingAt = (id: string) => celebrations.find(item => item.id === id)?.from;
export const lowestPrice = Math.min(...celebrations.map(item => item.from));

/** Everything else we decorate, shown together under the last charm. Each has its own type on the request form. */
export const moreCelebrations = moreList as { photos: PhotoId[]; groups: { id: string; name: string; items: { id: string; name: string; /** One line for customers who don’t know the word. */ about: string; /** Whose tradition it is, shown in parentheses. */ tradition?: string }[] }[] };

export type Look = { photo: PhotoId; name: string };
export const looks = lookList as Look[];

export const mainTypes = [
  { id: 'wedding', name: 'Wedding' },
  { id: 'engagement', name: 'Engagement or promise' },
  { id: 'henna', name: 'Henna night' },
  { id: 'baby', name: 'Baby’s celebration' },
  { id: 'family', name: 'Birthday or family event' },
  { id: 'anniversary', name: 'Anniversary' },
];
export const otherType = { id: 'other', name: 'Something else' };
/** Every type a request can have. */
export const eventTypes = [...mainTypes, ...moreCelebrations.groups.flatMap(group => group.items), otherType];

export const guestRanges = ['Under 50', '50 to 100', '100 to 200', '200 to 300', 'More than 300', 'Not sure yet'];

/** Numbers match the labels on the room plan in RoomPlan.tsx. */
export const roomParts = [
  { name: 'Stage and backdrop', line: 'Draping, flowers, or an arch, sized to fit your hall.' },
  { name: 'The couple’s table', line: 'Flowers and candles across the front, with draping behind your seats.' },
  { name: 'Music table', line: 'Your DJ or musicians’ table, decorated to match the room.' },
  { name: 'Dance floor', line: 'Kept clear and wide, with the decor planned around it.' },
  { name: 'Guest tables', line: 'Linens, centerpieces, and candles for your hall’s tables.' },
  { name: 'Lighting', line: 'Warm light on the stage and string lights overhead.' },
  { name: 'Entrance and aisle', line: 'An open walk from the door to the stage, with carpet if you’d like it. We plan it around where your hall’s doors are.' },
];

export const steps = [
  { title: 'Tell us your date', line: 'It takes about two minutes, and there’s nothing to pay here.' },
  { title: 'We plan the room together', line: `Within ${site.replyTime}, we’ll tell you if we’re free, talk through your ideas, and send a price.` },
  { title: 'We set it all up', line: 'We finish before your guests arrive and take everything down after they leave.' },
];

export const faqs = [
  { question: 'What changes the price?', answer: 'The size of the stage, how many tables we decorate, fresh or silk flowers, and the distance to your venue. The “from” prices cover a simple setup with delivery and takedown. You’ll have the full price in writing before you decide.' },
  { question: 'How early should we book?', answer: 'For weddings, six months or more is best, especially for Saturdays in summer. Engagements and henna nights often need only four to six weeks. If your date is close, ask anyway.' },
  { question: 'Can you plan the room around our traditions?', answer: 'Yes. Tell us how you celebrate. Separate seating, a longer head table, a clear walk for the bride’s entrance, or extra floor for dancing all change the layout, so we plan the decor around them from the start.' },
  { question: 'Do you decorate homes and gardens?', answer: 'Yes. Many engagements and henna nights are at home, and we decorate the tables you have or rent. Send us a photo or two of the space, and we’ll suggest what fits.' },
  { question: 'Can we use our own ideas or photos?', answer: 'Please do. The looks on this page are starting points. Send us a picture you love, and we’ll tell you how close we can get within your budget.' },
];

export const pages = {
  '/': {
    title: `Wedding, Engagement, and Henna Night Decor in the DMV | ${site.businessName}`,
    description: `Stage, table, and hall decor for weddings, engagements, henna nights, and family events in ${site.area}. We set it all up and take it all down.`,
  },
  '/design': {
    title: `Design Your Stage and Guest Tables | ${site.businessName}`,
    description: 'Choose the backdrop, arch, flowers, seats, and lettering for your stage, and dress your guest tables to match. See a computer picture and send it to us with your date.',
  },
  '/404': { title: `Page Not Found | ${site.businessName}`, description: 'This page doesn’t exist.' },
};
