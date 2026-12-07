const { weidianId } = require('./weidian-images');
const AFFILIATE_CODE = 'ZAYFINDS';
const SIGNUP_URL = `https://www.kakobuy.com/register?affcode=${AFFILIATE_CODE}`;
const PRODUCT_HOST = 'item2.kakobuy.com';
const LEGACY_PRODUCT_HOSTS = new Set(['kakobuy.com', 'www.kakobuy.com', 'item.kakobuy.com']);
function affiliateLink(link) {
  try {
    let url = new URL(link);
    if (url.hostname === 'ikako.vip') {
      const id = weidianId(link);
      if (!id) return link;
      url = new URL(`https://${PRODUCT_HOST}/item/details`);
      url.searchParams.set('url', `https://weidian.com/item.html?itemID=${id}`);
    }
    if (url.pathname === '/item/details' && LEGACY_PRODUCT_HOSTS.has(url.hostname)) {
      url.hostname = PRODUCT_HOST;
    }
    if (/(^|\.)kakobuy\.com$/.test(url.hostname)) url.searchParams.set('affcode', AFFILIATE_CODE);
    return url.href;
  } catch { return link; }
}
module.exports = { affiliateLink, SIGNUP_URL };
