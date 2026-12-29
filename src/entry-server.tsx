import { generateHydrationScript, renderToString } from 'solid-js/web';
import App from './App';
import { wide, wideSizes } from './components/Hero';
import { photoSources } from './components/Photo';
import { preview } from './lib/preview';
import { celebrations, lowestPrice, pages, site } from './shared/content';

export function renderPage(path: keyof typeof pages) {
  const home = path === '/';
  const canonical = site.url && home ? new URL('/', site.url).href : '';
  return {
    ...pages[path],
    html: renderToString(() => <App path={path} />),
    hydration: generateHydrationScript(),
    canonical,
    noindex: preview || !home || !canonical,
    image: canonical ? new URL('/images/stage-day-wide-960.webp', canonical).href : '',
    preload: home ? [
      { srcset: photoSources('stage-day-wide'), sizes: wideSizes, media: wide },
      { srcset: photoSources('stage-day-tall'), sizes: '100vw', media: '(max-width: 619.98px)' },
    ] : [],
    schema: canonical ? {
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      name: site.businessName,
      description: pages['/'].description,
      url: canonical,
      email: site.email,
      telephone: site.phonePlaceholder ? undefined : site.phone || undefined,
      areaServed: site.area,
      priceRange: `From $${lowestPrice}`,
      makesOffer: site.pricesConfirmed ? celebrations.map(item => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: `${item.name} decor`, description: item.line },
        priceSpecification: { '@type': 'PriceSpecification', minPrice: item.from, priceCurrency: 'USD' },
      })) : undefined,
    } : undefined,
  };
}
