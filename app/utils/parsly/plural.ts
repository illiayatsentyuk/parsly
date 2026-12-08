/** Picks the Ukrainian plural form: 1 рядок, 2 рядки, 5 рядків. */
export function pluralizeUk(count: number, one: string, few: string, many: string): string {
  const lastDigit = count % 10;
  const lastTwoDigits = count % 100;
  if (lastDigit === 1 && lastTwoDigits !== 11) {
    return one;
  }
  if (lastDigit >= 2 && lastDigit <= 4 && (lastTwoDigits < 10 || lastTwoDigits >= 20)) {
    return few;
  }
  return many;
}
