import { createSignal, For, onCleanup, onMount, Show } from 'solid-js';
import { Celebrations } from './components/Celebrations';
import { Faq } from './components/Faq';
import { Fold } from './components/Fold';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Icon } from './components/Icon';
import { Lit, StringLights } from './components/Lights';
import { Logo } from './components/Logo';
import { Looks } from './components/Looks';
import { MobileBar } from './components/MobileBar';
import { PictureCredits } from './components/PictureCredits';
import { RequestForm } from './components/RequestForm';
import { Reviews } from './components/Reviews';
import { RoomPlan } from './components/RoomPlan';
import { revealOnScroll, scrollLinks } from './lib/motion';
import { roomParts, site, steps } from './shared/content';

function Room() {
  return <section id="room" class="room" aria-labelledby="room-title">
    <div class="shell section room-grid">
      <div class="room-copy">
        <h2 id="room-title" data-reveal>One Crew for the <Lit>Whole Room</Lit></h2>
        <p class="lead after-heading" data-reveal>Your hall provides the tables, and we decorate them along with the rest of the room. Pick only what you need. We take it all down at the end of the night.</p>
        <ol role="list" class="room-list" data-reveal="each">
          <For each={roomParts}>{part => <li><h3>{part.name}</h3><p>{part.line}</p></li>}</For>
        </ol>
      </div>
      <RoomPlan />
    </div>
  </section>;
}

/** The two pictures are the same render with the lights up and down, so "Dim the Lights" works here too. */
function DesignYourOwn() {
  return <section id="idea" aria-labelledby="idea-title">
    <div class="shell section design-own">
      <div data-reveal>
        <div class="design-own-pictures">
          <img src="/images/stage-design-800.webp" srcset="/images/stage-design-800.webp 800w, /images/stage-design.webp 1500w" sizes="(min-width: 900px) 55vw, 100vw" width="1500" height="1000" alt="Computer picture of a stage with a round flower arch, a sofa, and candles" loading="lazy" decoding="async" />
          <img class="evening" src="/images/stage-design-evening-800.webp" srcset="/images/stage-design-evening-800.webp 800w, /images/stage-design-evening.webp 1500w" sizes="(min-width: 900px) 55vw, 100vw" width="1500" height="1000" alt="" loading="lazy" decoding="async" />
        </div>
        <p class="picture-note">This is a computer picture, not a photo of our work.</p>
        <PictureCredits />
      </div>
      <div data-reveal>
        <h2 id="idea-title">Have Your <Lit>Own Idea?</Lit></h2>
        <p class="after-heading">Tell us the colors, the flowers, and the feeling you want. We’ll plan the stage around them, and dress your guest tables to match.</p>
        <a class="button button-quiet" href="#request">Tell Us Your Idea</a>
        {/* DESIGNER OFF:
        <h2 id="design-title">Picture Your <Lit>Own Stage</Lit></h2>
        <p class="after-heading">Choose the backdrop, arch, flowers, seats, and even the words on the sign, and watch a computer picture of your stage come together. Then dress your guest tables to match, and send it all to us with your date.</p>
        <a class="button button-quiet" href="/design">Design Your Stage</a> */}
      </div>
    </div>
  </section>;
}

function Questions() {
  return <section id="questions" aria-labelledby="questions-title">
    <div class="shell section questions">
      <div data-reveal>
        <h2 id="questions-title">Before You <Lit>Book</Lit></h2>
        <p class="after-heading">Something else on your mind? Email <a class="inline-link" href={`mailto:${site.email}`}>{site.email}</a>.</p>
      </div>
      <Faq />
    </div>
  </section>;
}

function Request() {
  return <section id="request" class="request" aria-labelledby="request-title">
    <StringLights />
    <div class="shell section request-grid">
      <div class="request-copy">
        <h2 id="request-title" data-reveal>Is Your <Lit>Date Open?</Lit></h2>
        <ol role="list" class="steps" data-reveal="each">
          <For each={steps}>{step => <li><h3>{step.title}</h3><p>{step.line}</p></li>}</For>
        </ol>
      </div>
      <div class="request-card" data-reveal><RequestForm /></div>
    </div>
  </section>;
}

function Footer() {
  const [open, setOpen] = createSignal(false);
  return <footer id="footer" class="site-footer">
    <div class="shell footer-grid">
      <div class="footer-brand"><Logo /><p>Wedding and event decor for {site.area}.</p></div>
      <Fold class="privacy" id="privacy" open={open()} onChange={setOpen} summary={<><span>How we use your details</span><Icon name="chevron" size={12} /></>}>
        <p>When you send a request, we use your name, contact details, and event details to reply and plan your setup. Cloudflare hosts this site and helps block spam, and Resend delivers the email to us. We don’t sell your details, use advertising cookies, or add you to a mailing list. To have your details deleted, email {site.email}.</p>
      </Fold>
      <ul role="list" class="footer-contact">
        <li><a class="text-link" href={`mailto:${site.email}`}>{site.email}</a></li>
        <Show when={site.instagram}><li><a class="text-link" href={site.instagram} rel="noopener">Instagram</a></li></Show>
      </ul>
      <p class="copyright">© {new Date().getUTCFullYear()} {site.legalName || site.businessName}</p>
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

// DESIGNER OFF: the page at /design.
// /** Shown until the stage designer loads. The designer replaces it in the browser. */
// function DesignPlaceholder() {
//   return <main id="main" class="not-found">
//     <a href="/" aria-label={`${site.businessName} home`}><Logo /></a>
//     <h1>Design Your Stage</h1>
//     <p id="designer-status">Setting up the room…</p>
//     <noscript><p>The designer needs JavaScript. You can also email us at {site.email}.</p></noscript>
//   </main>;
// }
//
// export const isDesigner = (path: string) => /^\/design(?:\/|\.html)?$/.test(path);

export default function App(props: { path: string }) {
  onMount(() => { for (const stop of [scrollLinks(), revealOnScroll()]) onCleanup(stop); });
  // DESIGNER OFF: the fallback was {isDesigner(props.path) ? <DesignPlaceholder /> : <NotFound />}.
  return <Show when={props.path === '/' || props.path === '/index.html'} fallback={<NotFound />}>
    <a href="#main" class="skip-link">Skip to content</a>
    <Header />
    <main id="main" tabindex="-1">
      <Hero />
      <Celebrations />
      <Room />
      <Looks />
      <DesignYourOwn />
      <Reviews />
      <Questions />
      <Request />
    </main>
    <Footer />
    <MobileBar label="Check My Date" />
  </Show>;
}
