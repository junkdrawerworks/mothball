// What Switchboard's front page says about Mothball. Switchboard imports this file from mothball.junkdrawer.works and
// hands it the records it has read from the ledger (read only, with the key it holds), so its lines follow Mothball's
// own rules in totes.js and its search's (findIn). No DOM and no ledger here: unit-tested in test/attention.test.mjs.
// read(coll): that collection's records, deleted ones left out. A link is relative to Mothball's address.
import { comingDown } from './totes.js';

export const COLLS = ['totes', 'builds'];
const byNumber = ts => [...ts].sort((a, b) => String(a.id).localeCompare(String(b.id), undefined, { numeric: true }));

// Needs a look: [{ text, href }], [] when nothing does. The home page's notice for the season that's here or next month,
// while any of its totes is still put away ('Totes: Christmas is next month. Totes 01 and 02 come down.').
export function look(read, now = new Date()) {
  const soon = comingDown(byNumber(read('totes')), now);
  return soon ? [{ text: `Totes: ${soon.head.trim()} ${soon.text}`, href: './' }] : [];
}

// Find anything: what Mothball's own search (totes.js findIn) looks through, in its order: each tote by its name, its
// contents lines and the build cards in it, under its number ('Tote 03 · Christmas lights', opening the tote), then
// the cards in no tote (opening the card). texts: the one text each is found by, as findIn finds it.
export function things(read) {
  const cards = [...read('builds')].sort((a, b) => String(a.name).localeCompare(String(b.name))), byId = new Map(cards.map(b => [b.id, b]));
  const packed = new Set(), out = [];
  for (const t of byNumber(read('totes'))) {
    const href = '#' + t.id, under = [`Tote ${t.id}`, t.name].filter(Boolean).join(' \u00b7 ');
    out.push({ name: String(t.name ?? ''), where: [`Tote ${t.id}`, t.place].filter(Boolean).join(' \u00b7 '), href, texts: [t.name] });
    for (const line of t.items || []) out.push({ name: String(line), where: under, href, texts: [line] });
    for (const id of t.builds || []) {
      const b = byId.get(id);
      if (b) { packed.add(id); out.push({ name: `${b.name} (build)`, where: under, href, texts: [b.name] }); }
    }
  }
  for (const b of cards) if (!packed.has(b.id)) out.push({ name: `${b.name} (build)`, where: 'Build card, in no tote', href: '#/build/' + b.id, texts: [b.name] });
  return out;
}

// Check a tag: what each sticker is for, { id: { name, where } }. A tote's sticker: the tote by its name and number,
// and a sticker written t/1 for a tote that's 01 now opens (and names) tote 01, as Mothball does.
export function tags(read) {
  const totes = read('totes'), out = Object.fromEntries(totes.map(t => [t.id, { name: String(t.name ?? ''), where: `Tote ${t.id}` }]));
  for (const t of totes) if (/^0[0-9]$/.test(t.id) && !out[t.id.slice(1)]) out[t.id.slice(1)] = out[t.id];
  return out;
}
