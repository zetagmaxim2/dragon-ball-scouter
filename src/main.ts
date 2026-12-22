import '@fontsource-variable/saira/wdth.css'
import './styles/tokens.css'
import './styles/base.css'
import './components/fighter-card/fighter-card.css'
import { createPinia } from 'pinia'
import { createApp } from 'vue'
import App from './App.vue'
import { currentLocale, i18n, setLocale } from './i18n'
import { createAppRouter } from './router'

// Sets <html lang> to the language detected from the browser before the first render.
setLocale(currentLocale())

createApp(App).use(createPinia()).use(i18n).use(createAppRouter()).mount('#app')
