export const samples = [
  { en: "Pushpanjali", ml: "പുഷ്പാഞ്ജലി" },
  { en: "Ganapathi Homam", ml: "ഗണപതി ഹോമം" },
  { en: "Kadum Payasam", ml: "കടുംപായസം" },
  { en: "Neyvilakku", ml: "നെയ്‌വിളക്ക്" },
];
export const empty = {
  phone: "",
  email: "",
  payment: "",
  offerings: [] as typeof samples,
};
export type Media = { id: string; caption: string };
export type Entry = {
  id: string;
  category: string;
  details: string;
  created: string;
  status: string;
};
export function today() {
  return new Date(Date.now() + 19800000).toISOString().slice(0, 10);
}
export const isPhone = (s: string) =>
  /^\+?[0-9 ()-]{7,22}$/.test(s) && /^\d{7,15}$/.test(s.replace(/\D/g, ""));
export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
