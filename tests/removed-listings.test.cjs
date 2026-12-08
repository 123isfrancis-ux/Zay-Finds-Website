const { test } = require('node:test');
const assert = require('node:assert/strict');
const catalogue = require('../lib/regional-catalogue');
const { weidianId } = require('../lib/weidian-images');
const removed = require('../data/removed-weidian-listings.json');

test('seller-confirmed removals stay out of every published catalogue format', async () => {
  assert.ok(removed.length > 0);
  assert.equal(new Set(removed).size, removed.length);
  for (const compact of [undefined, '1', '2']) {
    let items;
    const res = {setHeader(){}, status(){return this;}, json(body){items=body.items;}};
    await catalogue({method:'GET', query:{compact}},res);
    const published = new Set(items.map(i=>weidianId(i.link)));
    for (const id of removed) assert.ok(!published.has(id), id);
  }
});
