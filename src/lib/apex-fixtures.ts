// Sample Apex data for the Console's fixture mode (NEXT_PUBLIC_CONSOLE_DATA=fixtures).

import type { ApexConfig, ApexCrash, ApexCrashGroup, ApexKey, ApexReport, ApexRider, ApexRiderDetail, ApexStats } from "./org-contract";

// The fixtures' fixed clock (FIXTURE_NOW in org.ts). Not imported: org.ts loads these fixtures,
// so importing back would read it before it's set.
const FIXTURE_NOW = Date.parse("2026-10-20T20:11:00+02:00");

const DAY = 86_400_000;

export function apexStats(): ApexStats {
  return {
    riders: 14, activeRiders7d: 9, proRiders: 6, keysMade: 12, keysRedeemed: 6, ridesBackedUp: 83, ridesLast7d: 11, crews: 3, crewRides: 4, devices: 16,
    appVersions: [{ version: "0.2.0", devices: 11 }, { version: "0.1.0", devices: 5 }],
  };
}

const keys: ApexKey[] = [
  { code: "APEX-7K2M-QX9P", days: null, maxUses: 1, uses: 1, note: "Riding friends", redeemBy: null, createdBy: "owner@planary.test", createdAt: FIXTURE_NOW - 9 * DAY, revokedAt: null },
  { code: "APEX-H4TR-W2NB", days: null, maxUses: 1, uses: 0, note: "Riding friends", redeemBy: null, createdBy: "owner@planary.test", createdAt: FIXTURE_NOW - 9 * DAY, revokedAt: null },
  { code: "APEX-Z8PL-C3VD", days: 90, maxUses: 25, uses: 7, note: "Töff-Treff Bern", redeemBy: FIXTURE_NOW + 60 * DAY, createdBy: "lea@planary.test", createdAt: FIXTURE_NOW - 3 * DAY, revokedAt: null },
  { code: "APEX-M9QS-T6HJ", days: 30, maxUses: 1, uses: 0, note: "Shared by mistake", redeemBy: null, createdBy: "lea@planary.test", createdAt: FIXTURE_NOW - 2 * DAY, revokedAt: FIXTURE_NOW - DAY },
];

export const apexKeys = () => ({ keys });

const riders: ApexRider[] = [
  { id: "r_anna", name: "Anna Keller", email: "anna.keller@example.ch", firstSeen: FIXTURE_NOW - 40 * DAY, lastSeen: FIXTURE_NOW - 3600_000, devices: 2, pro: true, until: null, source: "key" },
  { id: "r_jonas", name: "Jonas Meier", email: "jonas.meier@example.ch", firstSeen: FIXTURE_NOW - 12 * DAY, lastSeen: FIXTURE_NOW - 2 * DAY, devices: 1, pro: true, until: FIXTURE_NOW + 80 * DAY, source: "key" },
  { id: "r_lina", name: "Lina Brunner", email: "lina.brunner@example.ch", firstSeen: FIXTURE_NOW - 5 * DAY, lastSeen: FIXTURE_NOW - 5 * DAY, devices: 1, pro: false, until: null, source: null },
];

export function apexRiders(q: URLSearchParams) {
  const term = (q.get("q") ?? "").toLowerCase();
  return { riders: riders.filter((r) => !term || r.name.toLowerCase().includes(term) || r.email.includes(term)) };
}

export function apexRider(id: string): ApexRiderDetail {
  const r = riders.find((x) => x.id === id) ?? riders[0]!;
  const { devices: deviceCount, ...base } = r;
  return {
    ...base,
    grants: r.pro ? [{ id: 1, source: "key", keyCode: "APEX-7K2M-QX9P", until: r.until, createdAt: r.firstSeen, revokedAt: null, revokedBy: null }] : [],
    devices: [
      { id: "d1", model: "iPhone19,4", os: "iOS 27.3", appVersion: "0.2.0", firstSeen: r.firstSeen, lastSeen: r.lastSeen, signedOutAt: null },
      ...(deviceCount > 1 ? [{ id: "d2", model: "iPhone17,1", os: "iOS 27.2", appVersion: "0.1.0", firstSeen: r.firstSeen, lastSeen: r.lastSeen - 9 * DAY, signedOutAt: null }] : []),
    ],
    ridesBackedUp: 12,
    crews: 1,
  };
}

export function apexConfig(): ApexConfig {
  return {
    freeRidesPerDay: 3, minVersion: "0.1.0", latestVersion: "0.2.0", banner: { text: "Grimsel and Furka open early this year!", tone: "info" },
    features: { groups: true, crews: true, weather: true, rideCheck: true, passStatus: true, reports: true }, groupsRequirePro: false,
  };
}

const reports: ApexReport[] = [
  { id: "rep1", kind: "slippery", lat: 46.7466, lon: 7.4535, createdAt: FIXTURE_NOW - 40 * 60_000, expiresAt: FIXTURE_NOW + 5 * 3600_000, confirms: 3, goneVotes: 0, active: true, removedAt: null, removedBy: null, by: { id: "r_anna", name: "Anna Keller", email: "anna.keller@example.ch" } },
  { id: "rep2", kind: "roadworks", lat: 46.5603, lon: 8.3375, createdAt: FIXTURE_NOW - 26 * 3600_000, expiresAt: FIXTURE_NOW + 46 * 3600_000, confirms: 1, goneVotes: 0, active: true, removedAt: null, removedBy: null, by: { id: "r_jonas", name: "Jonas Meier", email: "jonas.meier@example.ch" } },
  { id: "rep3", kind: "animal", lat: 46.83, lon: 7.71, createdAt: FIXTURE_NOW - 5 * 3600_000, expiresAt: FIXTURE_NOW - 4 * 3600_000, confirms: 0, goneVotes: 2, active: false, removedAt: FIXTURE_NOW - 4.5 * 3600_000, removedBy: "riders", by: { id: "r_lina", name: "Lina Brunner", email: "lina.brunner@example.ch" } },
];

export const apexReports = () => ({ reports });

const crashGroups: ApexCrashGroup[] = [
  { kind: "crash", signature: "EXC_BAD_ACCESS · SIGSEGV · iosApp+1844212", count: 4, last: FIXTURE_NOW - 3 * 3_600_000, latestId: 12, versions: ["0.2.0 (14)"], systems: ["iPhone OS 26.1"] },
  { kind: "hang", signature: "hang iosApp+912440 3s", count: 2, last: FIXTURE_NOW - 26 * 3_600_000, latestId: 9, versions: ["0.2.0 (13)", "0.2.0 (14)"], systems: ["iPhone OS 26.0", "iPhone OS 26.1"] },
];
export const apexCrashes = () => ({ days: 14, groups: crashGroups });
export const apexCrash = (id: string): ApexCrash => ({
  id: Number(id), at: FIXTURE_NOW - 3 * 3_600_000, kind: "crash", signature: crashGroups[0].signature, appVersion: "0.2.0 (14)", os: "iPhone OS 26.1", model: "iPhone17,1",
  payload: JSON.stringify({ exceptionType: 1, signal: 11, callStackTree: { callStacks: [] } }, null, 2),
});
