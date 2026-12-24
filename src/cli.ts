import { glob, readFile, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { program } from '@commander-js/extra-typings'
import { po } from 'gettext-parser'

import { extract } from './extractor/extract.js'
import { renderPo } from './extractor/renderPo.js'
import { createPoEntries } from './extractor/createPoEntries.js'
import type { PoEntry } from './extractor/PoEntry.js'
import { keys } from './utils/keys.js'

const { version } = createRequire(import.meta.url)('../package.json') as {
  version: string
}

program
  .name('astro-gettext')
  .description('Simple gettext-style i18n solution for Astro')
  .version(version)

program
  .command('extract')
  .description('Extract astro files into po file')
  .requiredOption('--po <path>', 'po file to output')
  .option('--pattern <pattern>', 'glob pattern to extract', 'src/**/*.astro')
  .action(async (options) => {
    // 1. render po from exising one
    // 2. glob and read and extract all files
    // 3. render updated po file
    // 4. write out
    const exisingPoFileContent = await readFile(options.po, 'utf8').catch(
      () => '',
    )
    let entries: PoEntry[] = createPoEntries(exisingPoFileContent)
    const filePaths: string[] = []
    for await (const filePath of glob(options.pattern)) {
      filePaths.push(filePath)
    }
    for (const filePath of filePaths.sort()) {
      const astroFile = await readFile(filePath, 'utf8')
      entries = await extract(filePath, astroFile, entries)
    }
    await writeFile(options.po, renderPo(entries), 'utf8')
  })

program
  .command('po2json')
  .description('Compile .po file into json')
  .requiredOption('--po <path>', 'po file to input')
  .requiredOption('--output <path>', 'json file to output')
  .option('--pretty', 'output json becompe pretty if specified', false)
  .action(async (options) => {
    const poContent = await readFile(options.po, 'utf8')
    const indent = options.pretty ? 2 : 0
    const parsedPo = po.parse(poContent)
    const defaultTrans = parsedPo.translations['']
    if (defaultTrans) {
      keys(defaultTrans).forEach((key) => {
        delete defaultTrans[key]?.comments
      })
    }
    const generated = JSON.stringify(parsedPo, undefined, indent)
    await writeFile(options.output, generated, 'utf8')
  })

await program.parseAsync()
