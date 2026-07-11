/**
 * Resolve a locale-aware field from an object containing both
 * Chinese (field) and English (fieldEn) versions.
 * Falls back to the Chinese field if the English one is empty.
 */
export function resolveLocaleField<T extends Record<string, any>>(
  item: T,
  locale: string,
  field: keyof T,
  fieldEn: keyof T
): T[keyof T] {
  if (locale === 'en' && item[fieldEn]) return item[fieldEn]
  return item[field]
}

/**
 * Transform a database model row to return locale-appropriate fields.
 * This keeps the API response contract the same while returning the
 * correct language version based on the locale parameter.
 */
export function localizeProduct(item: any, locale: string) {
  if (locale !== 'en') return item
  return {
    ...item,
    name: item.nameEn || item.name,
    description: item.descriptionEn || item.description,
    content: item.contentEn || item.content,
    specs: item.specsEn || item.specs,
    features: item.featuresEn || item.features,
    scenarios: item.scenariosEn || item.scenarios,
  }
}

export function localizeNews(item: any, locale: string) {
  if (locale !== 'en') return item
  return {
    ...item,
    title: item.titleEn || item.title,
    summary: item.summaryEn || item.summary,
    content: item.contentEn || item.content,
  }
}

export function localizeDownload(item: any, locale: string) {
  if (locale !== 'en') return item
  return {
    ...item,
    name: item.nameEn || item.name,
    description: item.descriptionEn || item.description,
  }
}

export function localizeBanner(item: any, locale: string) {
  if (locale !== 'en') return item
  return {
    ...item,
    title: item.titleEn || item.title,
    description: item.descriptionEn || item.description,
  }
}

export function localizeCategory(item: any, locale: string) {
  if (locale !== 'en') return item
  return {
    ...item,
    name: item.nameEn || item.name,
    description: item.descriptionEn || item.description,
  }
}

export function localizeContact(item: any, locale: string) {
  if (locale !== 'en') return item
  return {
    ...item,
    companyName: item.companyNameEn || item.companyName,
    address: item.addressEn || item.address,
    workingHours: item.workingHoursEn || item.workingHours,
  }
}
