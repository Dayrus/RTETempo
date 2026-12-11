const formatter = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit",
});
const colors = new Map([["bleu", "BLEU"], ["blanc", "BLANC"], ["rouge", "ROUGE"]]);

export async function collect() {
  const response = await fetch("https://jourtempo.fr/api/v1/tempo.json", { signal: AbortSignal.timeout(8000), redirect: "error" });
  if (!response.ok) throw Object.assign(new Error(), { code: `TEMPO_HTTP_${response.status}` });
  const data = await response.json();
  const now = new Date();
  const parts = Object.fromEntries(formatter.formatToParts(now).map(({ type, value }) => [type, value]));
  const today = `${parts.year}-${parts.month}-${parts.day}`;
  const tomorrow = new Date(Date.parse(today) + 86400000).toISOString().slice(0, 10);
  const fresh = Date.parse(data.perime_apres) > now.getTime();
  const updates = [];
  for (const [suffix, expected, day] of [["jour", today, data.aujourdhui], ["demain", tomorrow, data.demain]]) {
    const color = (fresh && day?.date === expected && colors.get(day.code)) || "INCONNU";
    updates.push({ device: "tempo", state: `couleur-${suffix}`, value: color });
    updates.push({ device: "tempo", state: `date-${suffix}`, value: expected });
  }
  return updates;
}
