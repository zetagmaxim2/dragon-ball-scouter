import { createApp } from 'vue'
import App from './App.vue'
import { currentLocale, i18n, setLocale } from './i18n'

// Sets <html lang> to the language detected from the browser before the first render.
setLocale(currentLocale())

createApp(App).use(i18n).mount('#app')
