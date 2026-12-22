// <fighter-card>: the app's fighter card as a standard web component, for any page.
//
//   <script src="/widget/fighter-card.iife.js" defer></script>
//   <fighter-card fighter-id="1"></fighter-card>
//
// Attributes: fighter-id, locale ("en" | "fr"), selected.
// Event: fighter-select, detail { id, name, race }. It bubbles.
//
// Styles live in a Shadow DOM, so the page's CSS and the card's CSS can't break each other.
// To theme it, set these custom properties on the element or any parent (see widget-demo.html):
//   --fighter-card-width, -font, -surface, -plate, -text, -reading, -lock, -aura, -slant
import { defineCustomElement } from 'vue'
import cardCss from '@/components/fighter-card/fighter-card.css?inline'
import type { FighterSelectDetail } from './events'
// .ce.vue: Vue keeps the prop types in production, which it needs to turn fighter-id="1" into 1.
import FighterCard from './FighterCardElement.ce.vue'
import hostCss from './host.css?inline'

export type { FighterSelectDetail }

export const FighterCardElement = defineCustomElement(FighterCard, { styles: [hostCss, cardCss] })

// A page may load the script twice (or two micro-frontends may each bring it): define once.
if (!customElements.get('fighter-card')) {
  customElements.define('fighter-card', FighterCardElement)
}

declare global {
  interface HTMLElementTagNameMap {
    'fighter-card': InstanceType<typeof FighterCardElement>
  }
  interface HTMLElementEventMap {
    'fighter-select': CustomEvent<FighterSelectDetail>
  }
}
