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
