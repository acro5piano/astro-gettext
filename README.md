An Astro i18n library in GNU gettext style. Inspired by [ttag](https://ttag.js.org/)

# Project Status

astro-gettext is still experimental, but covers most of use-cases for simple static websites build with Astro.

# Why

- Astro is awesome. It brings simpler syntax for the static website era.
- I'm a big fan of i18n using GNU gettext pattern.
- There's no such library to combine them. [Lingui still don't support Astro](https://github.com/lingui/js-lingui/issues/1640) (on Sep, 2023)

# Getting Started

## Install

```sh
pnpm add astro-gettext
# or
npm install astro-gettext
```

Requires Node.js 22.12 or later.

## Implementation

**1. Setup translation**

By creating a translation instance, you can declare your supported languages:

```ts
// src/locale.ts
import { Trans } from 'astro-gettext'

export const trans = new Trans<'en' | 'ja'>()
```

**2. Wrap strings with `t` tag**

```astro
---
// src/pages/index.astro
import { trans } from '../locale'

// Depending on your environment, implement a logic to retrieve the current locale.
const locale = Astro.url.pathname.startsWith('/ja') ? 'ja' : 'en'
const t = trans.get(locale)
---
<div>
  <h1>{t`Hello World!`}</h1>
</div>
```

**3. Setup localization**

```sh
npx astro-gettext extract --po ja.po
```

This will create a new `ja.po` file with all appropriate translation templates for the Japanese language:

```po
# ja.po
#: src/pages/index.astro:8
msgid "Hello World!"
msgstr ""
```

Let's add your translation by filling `msgstr`:

```po
# ja.po
#: src/pages/index.astro:8
msgid "Hello World!"
msgstr "こんにちは！"
```

**4. Load translations**

Convert the `.po` into JSON file so that Astro can load them in runtime:

```sh
npx astro-gettext po2json --po locales/ja.po --output src/ja.json --pretty
```

It will produce a json file like this:

```json
{
  "charset": "utf-8",
  "translations": {
    "": {
      "Hello World!": {
        "msgid": "Hello World!",
        "msgstr": ["こんにちは！"]
      }
    }
  }
}
```

Finally, update the translation instance:

```ts
// src/locale.ts
import { Trans } from 'astro-gettext'
import ja from './ja.json' // <--- This

export const trans = new Trans<'en' | 'ja'>()
trans.addLocale('ja', ja) // <--- This
```

Well Done! Then you will see your Astro app is translated, in a manner of gettext.

## Programmatic extraction

The main entry `astro-gettext` only contains the runtime (`Trans`), so your site doesn't bundle the Astro compiler. The extractor used by the CLI is available from a separate entry:

```ts
import { createPoEntries, extract, renderPo } from 'astro-gettext/extractor'
```

# Development

```sh
pnpm install
pnpm typecheck
pnpm test
pnpm build
```

# TODO

- [ ] Support i18n in the gray-matter TS code area using [ts-morph](https://github.com/dsherret/ts-morph)
- [ ] Variable support
- [ ] Context support
- [ ] `ngettext` support
- [ ] Covers `.ts` files using TypeScript compiler API - meaning this library truly become `ttag` replacement.
- [ ] Astro frontend integrations?
