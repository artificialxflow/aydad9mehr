export type SafePlaceUi = {
  id: string;
  name: string;
  category: string;
  latitude: number;
  longitude: number;
  phone: string | null;
  rating: number;
  isFavorite?: boolean;
};

export function dbSafePlaceToUi(
  row: {
    id: string;
    name: string;
    category: string;
    latitude: number;
    longitude: number;
    phone: string | null;
    rating: number;
  },
  favoriteIds?: Set<string>,
): SafePlaceUi {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    latitude: row.latitude,
    longitude: row.longitude,
    phone: row.phone,
    rating: row.rating,
    isFavorite: favoriteIds?.has(row.id),
  };
}
