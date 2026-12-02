/** Регистр, «ё», пунктуация и пробелы не влияют на сравнение ответов. */
export const normalize = (s: string): string =>
{
  return s.toLowerCase().replace(/ё/g, 'е').replace(/[^\p{L}\p{N}.,]+/gu, ' ').trim();
}
