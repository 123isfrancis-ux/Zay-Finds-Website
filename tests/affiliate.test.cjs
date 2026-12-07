const {test}=require('node:test');
const assert=require('node:assert/strict');
const {affiliateLink,SIGNUP_URL}=require('../lib/affiliate');
test('affiliate rewrite preserves product destination and uses ZAYFINDS',()=>{
 const link='https://item.kakobuy.com/item/details?url=https%3A%2F%2Fitem.taobao.com%2Fitem.htm%3Fid%3D862069546755&affcode=ecdru';
 const rewritten=new URL(affiliateLink(link));
 assert.equal(rewritten.hostname,'item2.kakobuy.com');
 assert.equal(rewritten.searchParams.get('url'),new URL(link).searchParams.get('url'));
 assert.equal(rewritten.searchParams.get('affcode'),'ZAYFINDS');
 assert.equal(SIGNUP_URL,'https://www.kakobuy.com/register?affcode=ZAYFINDS');
 const short=new URL(affiliateLink('https://ikako.vip/8xhgp'));
 assert.equal(short.hostname,'item2.kakobuy.com');
 assert.equal(short.searchParams.get('affcode'),'ZAYFINDS');
 assert.equal(short.searchParams.get('url'),'https://weidian.com/item.html?itemID=7711854130');
});

test('Kakobuy product links migrate without changing other destinations or parameters',()=>{
 const query='url=https%3A%2F%2Fitem.taobao.com%2Fitem.htm%3Fid%3D678924703138&affcode=ZAYFINDS&variant=blue';
 for (const host of ['www.kakobuy.com','kakobuy.com','item.kakobuy.com','item2.kakobuy.com']) {
  assert.equal(affiliateLink(`https://${host}/item/details?${query}#option`),`https://item2.kakobuy.com/item/details?${query}#option`);
 }
 assert.equal(affiliateLink(SIGNUP_URL),SIGNUP_URL);
 assert.equal(affiliateLink('https://latterhouse.ca/'),'https://latterhouse.ca/');
});
