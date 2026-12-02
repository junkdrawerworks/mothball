import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COLLS, look } from '../js/attention.js';
import { SAMPLE } from '../js/sample.js';

// Switchboard's read(coll): the collection's records as the ledger lists them, deleted ones left out.
const reader = data => coll => (data[coll] || []).filter(d => !d._deleted);
const sample = reader(Object.fromEntries(COLLS.map(c => [c, SAMPLE['mothball.' + c]])));
const nov = new Date(2026, 10, 26);

test('reads the two collections Mothball keeps', () => {
  assert.deepEqual(COLLS, ['totes', 'builds']);
});

test("Needs a look is the home page's season notice", () => {
  assert.deepEqual(look(sample, nov), [{ text: 'Totes: Christmas is next month. Tote 02 comes down.', href: './' }]);
  const totes = [{ id: '10', name: 'Tree lights', season: 'christmas' }, { id: '3', name: 'Wreath', season: 'christmas', packed: '2026-01-02' },
    { id: '04', name: 'Out already', season: 'christmas', out: true }, { id: '05', name: 'Gone', season: 'christmas', _deleted: true }];
  assert.deepEqual(look(reader({ totes }), new Date(2026, 11, 3)), [{ text: 'Totes: Christmas is here. Totes 3 and 10 come down.', href: './' }], 'by number, out and deleted ones left out');
});

test('nothing coming down, nothing said', () => {
  assert.deepEqual(look(sample, new Date(2026, 3, 10)), [], 'April: no season here or next month');
  assert.deepEqual(look(reader({ totes: [{ id: '02', name: 'Porch train', season: 'christmas', out: true }] }), nov), [], 'every Christmas tote is out');
  assert.deepEqual(look(reader({}), nov), []);
});

test("Find anything is Mothball's own search (findIn): tote names, contents and build cards, in its order", async () => {
  const { things } = await import('../js/attention.js');
  const { findIn } = await import('../js/totes.js');
  const { found } = await import('../js/kit/find.js');
  const totes = [...SAMPLE['mothball.totes'], { id: '10', name: 'Spare fuses box', place: 'Garage', items: ['Spare fuses', "Za'atar tin"], builds: ['porch-train', 'gone'] }];
  const builds = [...SAMPLE['mothball.builds'], { id: 'loose', name: 'Loose lights', season: 'other' }];
  const all = things(reader({ totes, builds }));
  assert.deepEqual(all.find(t => t.name === 'Spare fuses'), { name: 'Spare fuses', where: 'Tote 10 · Spare fuses box', href: '#10', texts: ['Spare fuses'] });
  assert.deepEqual(all.find(t => t.name === 'Spare fuses box'), { name: 'Spare fuses box', where: 'Tote 10 · Garage', href: '#10', texts: ['Spare fuses box'] });
  assert.deepEqual(all.at(-1), { name: 'Loose lights (build)', where: 'Build card, in no tote', href: '#/build/loose', texts: ['Loose lights'] });
  // what Switchboard finds is what Mothball's box finds, in the same order (the app passes totes by number, cards by name)
  const byNum = [...totes].sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true })), byName = [...builds].sort((a, b) => a.name.localeCompare(b.name));
  for (const q of ['fuses', 'porch', 'zaatar', 'lights', 'train', 'aa batteries', 'nothing here']) {
    const own = findIn(q, byNum, byName).map(x => x.what === 'card' ? `${x.text} (build)` : x.text);
    assert.deepEqual(all.filter(t => found(q, ...t.texts)).map(t => t.name), own, q);
  }
});

test('Check a tag: a tote sticker names the tote, and t/1 names tote 01 when there is no tote 1', async () => {
  const { tags } = await import('../js/attention.js');
  assert.deepEqual(tags(sample), { '01': { name: 'Pumpkins and the porch web', where: 'Tote 01' }, '02': { name: 'Porch train', where: 'Tote 02' },
    1: { name: 'Pumpkins and the porch web', where: 'Tote 01' }, 2: { name: 'Porch train', where: 'Tote 02' } });
  const own = tags(reader({ totes: [{ id: '01', name: 'Lights' }, { id: '1', name: 'A tote of its own' }] }));
  assert.equal(own['1'].name, 'A tote of its own');
  assert.deepEqual(tags(reader({})), {});
});
