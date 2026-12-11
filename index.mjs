const formatter = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit",
});
const colors = new Map([["bleu", "BLEU"], ["blanc", "BLANC"], ["rouge", "ROUGE"]]);

const counterFields = [["quota", "quota"], ["passes", "tombes"], ["restants", "restants"]];
const providerFields = ["api", "documentation", "attribution", "site", "source", "source_url"];

function sortedEntries(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return [];
  return Object.entries(value).sort(([a], [b]) => a.localeCompare(b, "fr"));
}

export async function collect() {
  const response = await fetch("https://jourtempo.fr/api/v1/tempo.json", { signal: AbortSignal.timeout(8000), redirect: "error" });
  if (!response.ok) throw Object.assign(new Error(), { code: `TEMPO_HTTP_${response.status}` });
  const data = await response.json();
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw Object.assign(new Error(), { code: "TEMPO_INVALID_RESPONSE" });
  }
  const now = new Date();
  const parts = Object.fromEntries(formatter.formatToParts(now).map(({ type, value }) => [type, value]));
  const today = `${parts.year}-${parts.month}-${parts.day}`;
  const tomorrow = new Date(Date.parse(today) + 86400000).toISOString().slice(0, 10);
  const fresh = Date.parse(data.perime_apres) > now.getTime();
  const updates = [];
  const publish = (state, value) => updates.push({ device: "tempo", state, value });
  for (const [suffix, expected, day] of [["jour", today, data.aujourdhui], ["demain", tomorrow, data.demain]]) {
    const color = (fresh && day?.date === expected && colors.get(day.code)) || "INCONNU";
    updates.push({ device: "tempo", state: `couleur-${suffix}`, value: color });
    updates.push({ device: "tempo", state: `date-${suffix}`, value: expected });
  }
  const season = data.saison;
  for (const [state, value] of [
    ["saison-periode", season?.periode], ["saison-debut", season?.debut],
    ["saison-fin", season?.fin], ["compteurs-au", season?.jusqu_au],
    ["collecte-le", data.collecte_le], ["perime-apres", data.perime_apres],
  ]) {
    publish(state, typeof value === "string" ? value : "");
  }

  let validCounters = fresh;
  for (const color of colors.keys()) {
    for (const [field, property] of counterFields) {
      const value = season?.compteurs?.[color]?.[property];
      if (!Number.isSafeInteger(value) || value < 0) validCounters = false;
      else if (fresh) publish(`${field}-${color}`, value);
    }
  }
  publish("compteurs-valides", validCounters);
  publish("donnees-fraiches", fresh);

  const calendar = sortedEntries(data.calendrier).flatMap(([date, color]) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return [];
    if (colors.has(color)) return [[date, colors.get(color)]];
    return color === "inconnu" ? [[date, "INCONNU"]] : [];
  });
  publish("calendrier", Object.fromEntries(calendar));
  publish("legende", Object.fromEntries(sortedEntries(data.legende).filter(([, label]) => typeof label === "string")));
  publish("source", Object.fromEntries(providerFields.filter(key => typeof data[key] === "string").map(key => [key, data[key]])));
  return updates;
}
