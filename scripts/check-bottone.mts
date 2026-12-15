import { generateJSON, generateHTML } from '@tiptap/html'
import { editorExtensions } from '../src/components/admin/tiptapExtensions.ts'
const rt = (h: string) => generateHTML(generateJSON(h, editorExtensions), editorExtensions)
let fail = 0
const check = (n: string, ok: boolean, out: string) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + '\n   ' + out); if (!ok) fail++ }
const snip = '<p style="text-align: center;"><a class="bottone" target="_blank" rel="noopener" href="https://cantico2030.pages.dev/?utm_source=immaginare&utm_medium=blog">Entra nel Cantico</a></p>'
let o = rt(snip)
check('a) bottone resta', o.includes('class="bottone"') && o.includes('href="https://cantico2030.pages.dev/?utm_source=immaginare&amp;utm_medium=blog"') && o.includes('target="_blank"'), o)
o = rt('<p><a class="pippo" href="https://x.it">x</a></p>')
check('b) altra classe tolta', !o.includes('class="pippo"') && !o.includes('class=') && o.includes('href="https://x.it"'), o)
o = rt('<p><a href="https://x.it">x</a></p>')
check('c) link semplice', !o.includes('class='), o)
process.exit(fail ? 1 : 0)
