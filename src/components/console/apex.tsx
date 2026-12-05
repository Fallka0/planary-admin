"use client";

import Link from "next/link";
import type { ApexKey, ApexRider } from "@/lib/org-contract";
import { date } from "@/lib/fmt";

/** Overview, Keys, Riders, Reports, Crashes and Config: the pages of the Apex section. */
export function ApexTabs({ on }: { on: "overview" | "keys" | "riders" | "reports" | "crashes" | "config" }) {
  const tabs: [typeof on, string, string][] = [
    ["overview", "Overview", "/apex"],
    ["keys", "Pro keys", "/apex/keys"],
    ["riders", "Riders", "/apex/riders"],
    ["reports", "Reports", "/apex/reports"],
    ["crashes", "Crashes", "/apex/crashes"],
    ["config", "App config", "/apex/config"],
  ];
  return (
    <nav className="filters sec" aria-label="Apex">
      {tabs.map(([id, label, href]) => (
        <Link key={id} className={`fchip${on === id ? " on" : ""}`} href={href} aria-current={on === id ? "page" : undefined}>
          {label}
        </Link>
      ))}
    </nav>
  );
}

/** "Unlimited", "1 year", "90 days". */
export function proLength(days: number | null) {
  if (days === null) return "Unlimited";
  if (days % 365 === 0) return days === 365 ? "1 year" : `${days / 365} years`;
  return days === 1 ? "1 day" : `${days} days`;
}

/** A rider's Pro in words: "Unlimited", "until 12.06.2027", "No". */
export function proText(r: Pick<ApexRider, "pro" | "until">) {
  if (!r.pro) return "No";
  return r.until === null ? "Unlimited" : `until ${date(r.until)}`;
}

/** A key's state: "Revoked", "Used up", "2 of 5 used", "Unused". */
export function keyState(k: ApexKey) {
  if (k.revokedAt) return "Revoked";
  if (k.uses >= k.maxUses) return "Used up";
  if (k.redeemBy && k.redeemBy < Date.now()) return "Expired";
  return k.uses ? `${k.uses} of ${k.maxUses} used` : k.maxUses > 1 ? `Unused, ${k.maxUses} uses` : "Unused";
}
