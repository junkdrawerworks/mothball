// What Switchboard's front page says about Mothball. Switchboard imports this file from mothball.junkdrawer.works and
// hands it the records it has read from the ledger (read only, with the key it holds), so its lines follow Mothball's
// own rules in totes.js. No DOM and no ledger here: unit-tested in test/attention.test.mjs.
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
