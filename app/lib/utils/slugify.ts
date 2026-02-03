/**
 * Converte uma string em um slug amigável para URL.
 * Remove acentos, caracteres especiais e substitui espaços por hifens.
 */
export function slugify(text: string): string {
  return text
    .toString()
    .normalize('NFD') // Normaliza para decompor caracteres acentuados
    .replace(/[\u0300-\u036f]/g, '') // Remove os acentos
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-') // Substitui espaços por -
    .replace(/[^\w-]+/g, '') // Remove caracteres não alfanuméricos (exceto hifens)
    .replace(/--+/g, '-') // Substitui múltiplos hifens por um único
    .replace(/^-+/, '') // Remove hifens do início
    .replace(/-+$/, ''); // Remove hifens do fim
}
