import { po, type GetTextTranslation } from 'gettext-parser'

import { type PoEntry, escapeMsgId } from './PoEntry.js'
import { keys } from '../utils/keys.js'

export function createPoEntries(input: string): PoEntry[] {
  const res = po.parse(input)
  const defaultContextMessages = res.translations['']

  if (!defaultContextMessages) {
    return []
  }

  return keys(defaultContextMessages).map((msgid) => {
    const trans = defaultContextMessages[msgid] as GetTextTranslation
    return {
      msgid: escapeMsgId(trans.msgid),
      msgstr: escapeMsgId(trans.msgstr[0] as string),
      comments: [],
    }
  })
}
