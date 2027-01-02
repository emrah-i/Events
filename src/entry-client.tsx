import { hydrate, render } from 'solid-js/web';
import App from './App';
// DESIGNER OFF: import App, { isDesigner } from './App';
// DESIGNER OFF: import { site } from './shared/content';
import './styles.css';

const root = document.getElementById('root')!;
const path = window.location.pathname;
const view = () => <App path={path} />;
// DESIGNER OFF: put this block back in front of the next line, as `} else if`.
// if (isDesigner(path)) {
//   // Loaded only here, so the home page stays small.
//   import('./designer/Designer').then(({ Designer }) => {
//     root.textContent = '';
//     render(() => <Designer />, root);
//   }).catch(() => {
//     const status = document.getElementById('designer-status');
//     if (status) status.textContent = `The designer didn’t load. Refresh the page, or email us at ${site.email}.`;
//   });
if (root.childElementCount) hydrate(view, root);
else render(view, root);
