// Seguro para o cliente: não lê nenhuma chave.
export type TmdbImageSize = "w154" | "w185" | "w342" | "w500" | "w1280" | "original";

export function getTmdbImageUrl(path: string | null | undefined, size: TmdbImageSize = "w342") {
  return path ? `https://image.tmdb.org/t/p/${size}${path}` : null;
}
