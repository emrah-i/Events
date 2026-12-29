import { For, Show } from 'solid-js';
import { Faq } from './components/Faq';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Icon } from './components/Icon';
import { Logo } from './components/Logo';
import { Looks } from './components/Looks';
import { MobileBar } from './components/MobileBar';
import { Photo } from './components/Photo';
import { RequestForm } from './components/RequestForm';
import { Reviews } from './components/Reviews';
import { RoomPlan } from './components/RoomPlan';
import { selectType } from './lib/selection';
import { celebrations, price, roomParts, site, steps, telephone } from './shared/content';

function Celebrations() {
  return <section id="celebrations" aria-labelledby="celebrations-title">
    <div class="shell section">
      <h2 id="celebrations-title">What Are You <span class="lights-underline">Celebrating?</span></h2>
      <ul role="list" class="celebrations">
        <For each={celebrations}>{(item, index) => <li>
          <Photo id={item.photo} sizes={index() ? '(min-width: 900px) 30vw, (min-width: 620px) 45vw, 100vw' : '(min-width: 900px) 60vw, 100vw'} />
          <div>
            <h3>{item.name}</h3>
            <Show when={item.turkish}><p class="turkish" lang="tr">{item.turkish}</p></Show>
            <p>{item.line}</p>
            <p class="from">From {price(item.from)}</p>
            <a class="text-link" href="#request" onClick={() => selectType(item.id)}>{item.action}<Show when={index()}><span class="sr-only"> for {item.name}</span></Show> <Icon name="arrow" size={13} /></a>
          </div>
        </li>}</For>
      </ul>
    </div>
  </section>;
}

function Room() {
  return <section id="room" class="room" aria-labelledby="room-title">
    <div class="shell section room-grid">
      <div class="room-copy">
        <h2 id="room-title">One Crew for the <span class="lights-underline">Whole Room</span></h2>
        <p class="lead after-heading">Your hall provides the tables, and we decorate them along with the rest of the room. Pick only what you need. We take it all down at the end of the night.</p>
        <ol role="list" class="room-list">
          <For each={roomParts}>{part => <li><h3>{part.name}</h3><p>{part.line}</p></li>}</For>
        </ol>
      </div>
      <RoomPlan />
    </div>
  </section>;
}

function Questions() {
  return <section id="questions" class="border-t border-line" aria-labelledby="questions-title">
    <div class="shell section questions">
      <div>
        <h2 id="questions-title">Before You <span class="lights-underline">Book</span></h2>
        <p class="after-heading">Something else on your mind? {telephone
          ? <>Call or text <a class="inline-link" href={telephone}>{site.phone}</a>.</>
          : <>Email <a class="inline-link" href={`mailto:${site.email}`}>{site.email}</a>.</>}</p>
      </div>
      <Faq />
    </div>
  </section>;
}

function Request() {
  return <section id="request" class="request" aria-labelledby="request-title">
    <div class="shell section request-grid">
      <div class="request-copy">
        <h2 id="request-title">Is Your Date <span class="lights-underline">Open?</span></h2>
        <ol role="list" class="steps">
          <For each={steps}>{step => <li><h3>{step.title}</h3><p>{step.line}</p></li>}</For>
        </ol>
      </div>
      <div class="request-card"><RequestForm /></div>
    </div>
  </section>;
}

function Footer() {
  return <footer id="footer" class="site-footer">
    <div class="shell footer-grid">
      <div class="footer-brand"><Logo /><p>Wedding and event decor for {site.area}.</p></div>
      <ul role="list">
        <Show when={telephone}><li><a class="text-link" href={telephone}>{site.phone}</a></li></Show>
        <li><a class="text-link" href={`mailto:${site.email}`}>{site.email}</a></li>
        <Show when={site.instagram}><li><a class="text-link" href={site.instagram} rel="noopener">Instagram</a></li></Show>
      </ul>
      <details class="privacy" id="privacy">
        <summary>How we use your details</summary>
        <p>When you send a request, we use your name, contact details, and event details to reply and plan your setup. Cloudflare hosts this site and helps block spam, and Resend delivers the email to us. We don’t sell your details, use advertising cookies, or add you to a mailing list. To have your details deleted, email {site.email}.</p>
      </details>
      <p class="text-sm">© {new Date().getUTCFullYear()} {site.legalName || site.businessName}</p>
    </div>
  </footer>;
}

function NotFound() {
  return <main id="main" class="not-found">
    <a href="/" aria-label={`${site.businessName} home`}><Logo /></a>
    <h1>This Page Isn’t Here</h1>
    <p>The link may be old or mistyped.</p>
    <a class="button button-primary" href="/">Back to the Home Page</a>
  </main>;
}

export default function App(props: { path: string }) {
  return <Show when={props.path === '/' || props.path === '/index.html'} fallback={<NotFound />}>
    <a href="#main" class="skip-link">Skip to content</a>
    <Header />
    <main id="main" tabindex="-1">
      <Hero />
      <Celebrations />
      <Room />
      <Looks />
      <Reviews />
      <Questions />
      <Request />
    </main>
    <Footer />
    <MobileBar label="Check My Date" />
  </Show>;
}
