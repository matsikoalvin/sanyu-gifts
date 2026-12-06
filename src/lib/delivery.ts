import { getArea } from "@/lib/catalog";

export type DestinationDetails = {
  area: NonNullable<ReturnType<typeof getArea>>;
  address: string;
  lat: number;
  lng: number;
};

export function buildDestination(
  areaId: string,
  landmark: string,
): DestinationDetails | null {
  const area = getArea(areaId);
  if (!area) return null;
  const cleanLandmark = landmark.trim().replace(/\s+/g, " ");
  if (cleanLandmark.length < 3) return null;
  return {
    area,
    address: `${cleanLandmark}, ${area.name}, Kampala`,
    lat: area.lat,
    lng: area.lng,
  };
}
