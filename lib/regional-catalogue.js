const { affiliateLink } = require('./affiliate');
const snapshot = require('../data/catalogue.json');
const manualFinds = require('../data/manual-finds.json');
const womensSourceFinds = require('../data/womens-source-finds.json');
const luluSourceFinds = require('../data/lulu-source-finds.json');
const sheetImages = require('../data/sheet-sync-image-overrides.json');
const { deduplicateProducts } = require('./deduplicate-products');
const images = require('../data/weidian-images.json');
const { applyImages, weidianId } = require('./weidian-images');
const removedWeidianListings = new Set(require('../data/removed-weidian-listings.json'));
const addedDates = require('../data/product-added-at.json');
const { additionKey } = require('./home-collections');
const categoryOrder = require('../data/category-order.json');
const hoodieProducts = new Set(require('../data/hoodie-products.json'));
const personallyBought = new Set(require('../data/personally-bought.json'));
const categoryRanks = Object.fromEntries(Object.entries(categoryOrder).map(([category, ids]) =>
  [category, new Map(ids.map((id, index) => [id, index]))]));
function withCategoryOrder(item) {
  const key = weidianId(item.link) || item.link;
  const overrides = key === '7880674652' ? { name: 'Lamar Jackson Jersey' }
    : item.id === 'f34ef4da604caa8bdfe3a73a' ? { name: 'Royal Oak Perpetual Calendar' }
    : item.id === 'b548e14c348d389409848f5f' ? { name: 'Buss Down Moissanite Watch Gold' }
    : item.id === 'a5c58058ffd3febafe9dd680' ? { name: 'Buss Down Moissanite Watch Silver' }
    : item.id === '98acb28403d2d90d0764ba33' ? { visibility: 'hidden' }
    : item.id === 'cb67252e6fc1bcdaf878f91e' ? { name: 'Audemars Piguet Royal Oak Selfwinding — Blue Dial' }
    : item.id === '8270c5bcca2a6953176e9467' ? { name: 'Audemars Piguet Royal Oak Offshore Diver Chronograph — White Dial' }
    : item.id === '02ff1cdcac2634aa03b84323' ? { name: 'Audemars Piguet Royal Oak Offshore Diver — Yellow Dial' }
    : item.id === '76ff9e809b0a6999a76fe58e' ? { name: 'Audemars Piguet Royal Oak Openworked — Rose Gold Tone' }
    : key === '7876132881' ? {
      name: 'Seiko 39mm Rainbow Bezel Watch Case — VK63 DIY (9 Versions)',
      prices: { ...item.prices, CNY: 663.04, USD: 107.68 },
      price_usd: 107.68,
    }
    : key === '7629278372' ? { image: '/owner-photos/dyson-hd08.jpg' }
    : key === '7629274778' ? { image: '/owner-photos/dyson-hd16.jpg' }
    : item.id === '40346506d3f4b6bddd206221' ? { image: '/owner-photos/dji-rsc2.jpg' }
    : item.id === '85882f1ca1b571d0e6be1bbf' ? { image: '/catalogue/apple-laptop.webp' }
    : key === '7629340798' ? { name: 'Designer Watch Cases' }
    : key === '7849411869' ? { image: '/owner-photos/bruce-wayne.webp' }
    : key === 'https://www.kakobuy.com/item/details?url=https%3A%2F%2Fitem.taobao.com%2Fitem.htm%3Fid%3D862069546755&affcode=ecdru' ? { image: '/owner-photos/ps5.jpg' } : {};
  const categories = item.categories.filter(category => category.toLowerCase() !== 'hoodies' || hoodieProducts.has(item.id));
  const category = item.category.toLowerCase() === 'hoodies' && !hoodieProducts.has(item.id) ? (categories[0] || '') : item.category;
  return { ...item, ...overrides, ...(sheetImages[item.id] ? {image:sheetImages[item.id]} : {}), ...(item.id==='6e308d72a0e101bbb916b542'?{image:'/owner-photos/day-date.jpg'}:{}), addedAt: addedDates[additionKey(item)] || null, categories, category, personallyBought: personallyBought.has(key), categoryOrder: { ...Object.fromEntries(Object.entries(categoryRanks)
    .filter(([, ranks]) => ranks.has(key))
    .map(([category, ranks]) => [category, ranks.get(key)])), ...item.categoryOrder } };
}
const { searchableItems } = require('./google-sheet');
const { applyWatchOpening } = require('./watch-opening');

// An explicit imported snapshot keeps the website usable without Google credentials.
// Refresh with scripts/import-sheet.cjs; the import date is retained in the snapshot.
const preparedItems = searchableItems([...applyWatchOpening(deduplicateProducts(applyImages([...snapshot.items, ...manualFinds, ...luluSourceFinds], images)).map(withCategoryOrder)), ...womensSourceFinds]
  // Exclude seller-confirmed removals across all imports, including future sheet refreshes.
  .filter(item => !removedWeidianListings.has(weidianId(item.link)))
  .map(item => ({ ...item, link: affiliateLink(item.link) })));
const compactItems = preparedItems.map(({ id, name, link, image, category, categories, visibility, prices, personallyBought, addedAt, audience, excludeFromJustAdded, categoryOrder, _search, _category, _categories }) => ({ id, name, link, image, category, categories, visibility, prices, personallyBought, addedAt, audience, excludeFromJustAdded, categoryOrder, _search, _category, _categories }));

const deliveryItems=compactItems.filter(i=>i.visibility!=='hidden').map(({_search,_category,_categories,...item})=>item);

async function catalogue(req, res) {
  res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  return res.status(200).json({
    items: req.query?.compact === '2' ? deliveryItems : req.query?.compact === '1' ? compactItems : preparedItems,
    importedAt: snapshot.importedAt,
    sourceUrl: snapshot.sourceUrl,
    collections: snapshot.collections,
  });
}
catalogue.items = preparedItems;
module.exports = catalogue;
