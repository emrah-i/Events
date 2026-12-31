import { generateHydrationScript, renderToString } from 'solid-js/web';
import App from './App';
import { wide, wideSizes } from './components/Hero';
import { photoSources } from './components/Photo';
import { preview } from './lib/preview';
import { celebrations, lowestPrice, pages, site } from './shared/content';

export function renderPage(path: keyof typeof pages) {
  const home = path === '/';
  const canonical = site.url && path !== '/404' ? new URL(path, site.url).href : '';
  return {
    ...pages[path],
    html: renderToString(() => <App path={path} />),
    hydration: generateHydrationScript(),
    canonical,
    noindex: preview || !canonical,
    image: canonical ? new URL(home ? '/images/stage-day-wide-960.webp' : '/images/stage-design-800.webp', canonical).href : '',
    preload: home ? [
      { srcset: photoSources('stage-day-wide'), sizes: wideSizes, media: wide },
      { srcset: photoSources('stage-day-tall'), sizes: '100vw', media: '(max-width: 619.98px)' },
    ] : [],
    schema: home && canonical ? {
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      name: site.businessName,
      description: pages['/'].description,
      url: canonical,
      logo: new URL('/icon-512.png', canonical).href,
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
