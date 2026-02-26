type Language = 'en' | 'es';

export function getLocalizedContent(
  item: any,
  fieldName: string,
  language: Language
): string {
  if (language === 'es') {
    const spanishField = `${fieldName}ES`;
    const spanishValue = item?.[spanishField];
    if (spanishValue && spanishValue.trim() !== '') {
      return spanishValue;
    }
  }
  
  return item?.[fieldName] || '';
}
