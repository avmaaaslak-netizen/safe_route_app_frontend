export const API_URL = "http://localhost:8001";

export async function fetchCities() {
  const res = await fetch(`${API_URL}/api/cities`);
  if (!res.ok) throw new Error("Failed to fetch cities");
  return res.json();
}

export async function fetchRoute(params: {
  city: string;
  origin_lat: number;
  origin_lon: number;
  dest_lat: number;
  dest_lon: number;
  time_of_day: number;
}) {
  const res = await fetch(`${API_URL}/api/route`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  if (!res.ok) throw new Error("Failed to calculate route");
  return res.json();
}
