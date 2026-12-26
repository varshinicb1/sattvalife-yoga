import type { Plugin } from 'vite'
import { editableJson } from '../src/lib/editable'

/** Writes /editable.json: the built-in text, prices, classes and photo slots the admin page starts from. */
export function editable(): Plugin {
  return {
    name: 'sattvalife-editable',
    apply: 'build',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'editable.json', source: JSON.stringify(editableJson()) })
    },
  }
}
