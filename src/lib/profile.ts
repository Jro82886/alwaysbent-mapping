export async function getProfile() {
  const r = await fetch("/api/profile", { cache: "no-store" });
  if (!r.ok) throw new Error("load profile failed");
  return r.json();
}

export async function saveProfile(p: any) {
  const r = await fetch("/api/profile", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(p)
  });
  if (!r.ok) throw new Error("save profile failed");
  return r.json();
}

export interface Profile {
  id?: string;
  name?: string;
  boat_name?: string;
  home_port?: string;
  home_center?: {
    lat: number;
    lng: number;
    zoom: number;
  };
  inserted_at?: string;
  updated_at?: string;
}