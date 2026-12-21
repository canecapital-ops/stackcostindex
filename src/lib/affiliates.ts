import affiliatesData from '../../data/affiliates.json';

export type VendorId = keyof typeof affiliatesData.vendors;

export function getVendor(id: VendorId) {
  return affiliatesData.vendors[id];
}

export function buildVendorUrl(id: VendorId, pageSlug: string, placement = 'cta-card'): string {
  const vendor = affiliatesData.vendors[id];
  const base = vendor.trackingUrl || vendor.officialUrl;
  // Partner links that must stay byte-exact (e.g. Railway referralCode) are emitted unchanged.
  if (vendor.trackingUrl && (vendor as { exactTrackingUrl?: boolean }).exactTrackingUrl) {
    return vendor.trackingUrl;
  }
  try {
    const url = new URL(base);
    if (vendor.trackingUrl) {
      url.searchParams.set(vendor.subIdParam, `${pageSlug}_${placement}`);
    } else {
      url.searchParams.set('utm_source', affiliatesData.subIdDefaults.utmSource);
      url.searchParams.set('utm_medium', affiliatesData.subIdDefaults.utmMedium);
      url.searchParams.set('utm_campaign', pageSlug);
      url.searchParams.set('utm_content', placement);
    }
    return url.toString();
  } catch {
    return base;
  }
}
