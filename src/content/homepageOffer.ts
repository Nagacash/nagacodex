/**
 * Homepage offer flags. Unresolved values stay null/false so UI can hide blocks
 * instead of inventing copy or showing placeholders.
 */
export type HomepageOfferConfig = {
  bookingUrl: string | null;
  callDurationMinutes: number | null;
  deliveryBusinessDays: number | null;
  priceEur: number | null;
  showTaxWording: boolean;
  includePostHandoverSupport: boolean;
  includeHostingExclusionLine: boolean;
};

export const homepageOffer: HomepageOfferConfig = {
  bookingUrl: 'https://cal.com/nagacodex-ogbut4/30min',
  callDurationMinutes: 30,
  deliveryBusinessDays: null,
  priceEur: 1690,
  showTaxWording: false,
  includePostHandoverSupport: false,
  includeHostingExclusionLine: false,
};

/** Section index of #offer after homepage reorder (hero=0, offer=1). */
export const OFFER_SECTION_INDEX = 1;

/** Section index of case studies. */
export const CASE_STUDIES_SECTION_INDEX = 2;

/** Contact section index: last of 13 sections, after Naga Radio (index 11). */
export const CONTACT_SECTION_INDEX = 12;

/** Naga Studio DAW section, just before contact. */
export const STUDIO_SECTION_INDEX = 10;

/** Work grid section index (shifted after TrueQuill at index 3). */
export const WORK_SECTION_INDEX = 5;
