import { po } from 'gettext-parser'

/**
 * Translations compiled by `astro-gettext po2json`.
 * Only the fields used at runtime are required.
 */
export type Translations = {
  translations: {
    [msgctxt: string]: { [msgid: string]: { msgstr: string[] } }
  }
}

export class Trans<T extends string> {
  locales: { [key in T]?: Translations }
  poCache: { [key in T]?: string }

  constructor() {
    this.locales = {}
    this.poCache = {}
  }

  addLocaleFromPoString(locale: T, poContent: string) {
    if (this.poCache[locale] === poContent) {
      return
    }
    this.poCache[locale] = poContent
    this.locales[locale] = po.parse(poContent)
  }

  addLocale(locale: T, translations: Translations) {
    this.locales[locale] = translations
  }

  get(locale: T) {
    const t = (
      strings: TemplateStringsArray,
      ..._values: unknown[]
    ): string => {
      const l = this.locales[locale]?.translations['']
      if (!l) {
        console.warn(
          `Missing locale: ${locale}. Did you forget to call "addLocale" method?`,
        )
      }
      const msgid = strings[0] ?? ''
      return l?.[msgid]?.msgstr[0] || msgid // fallback to the primary text
    }
    return t
  }
}
