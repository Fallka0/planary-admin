"use client";

import { useState } from "react";
import { ApexTabs } from "@/components/console/apex";
import { Gate, useBusy, useConsole } from "@/components/console/Shell";
import { useAct } from "@/components/console/useAct";
import { ErrorCard, PageHead, ReadOnlyNote, Sk } from "@/components/console/ui";
import { CONSOLE } from "@/design/console-copy";
import { useOrg } from "@/lib/org";
import type { ApexConfig } from "@/lib/org-contract";

const FEATURES: [keyof ApexConfig["features"], string, string][] = [
  ["groups", "Group rides", "Live group rides with a code."],
  ["crews", "Crews and chat", "The Groups tab: crews, chat, crew rides."],
  ["weather", "Weather along the ride", "MeteoSwiss forecasts on the routes screen (Pro)."],
  ["rideCheck", "Ride check", "Good to ride / with care / leave the bike."],
  ["passStatus", "Pass status", "Open and closed passes in planning."],
  ["reports", "Hazard reports", "Riders report gravel, accidents, closures; shown and spoken on rides."],
];

function Config() {
  const { can } = useConsole();
  const edit = can("apex", "edit");
  const { data, error, loading, reload } = useOrg<ApexConfig>("/console/apex/config");
  useBusy(loading);
  const { run, busy, error: saveError, toast } = useAct();
  // Edits on top of what's saved; null means "as saved".
  const [edits, setEdits] = useState<ApexConfig | null>(null);
  const draft = edits ?? data;

  if (error && !data) return <ErrorCard title={error.code === "not_connected" ? "Apex isn’t connected yet" : "The app config didn’t load"} error={error} onRetry={reload} />;
  const changed = !!(draft && data && JSON.stringify(draft) !== JSON.stringify(data));
  const set = (change: Partial<ApexConfig>) => setEdits((d) => { const base = d ?? data; return base ? { ...base, ...change } : base; });

  return (
    <>
      <PageHead title={CONSOLE.pages.apex.title}>
        {edit ? (
          <button
            className="btn btn-ink"
            type="button"
            disabled={!changed || busy}
            onClick={async () => {
              if (draft && (await run("/console/apex/config", draft, "Config saved: phones pick it up within a minute"))) {
                setEdits(null);
                reload();
              }
            }}
          >
            Save
          </button>
        ) : null}
      </PageHead>
      <ApexTabs on="config" />
      {!edit ? <ReadOnlyNote>Your role can see the app config but not change it.</ReadOnlyNote> : null}
      {saveError ? (
        <p className="box-s sec" role="alert" style={{ color: "var(--err)" }}>
          {saveError}
        </p>
      ) : null}
      {!draft ? (
        <Sk h={480} r={12} />
      ) : (
        <fieldset disabled={!edit} style={{ border: 0, padding: 0, margin: 0, display: "grid", gap: 16 }}>
          <section className="box" aria-labelledby="ft-h">
            <div className="box-h">
              <h2 id="ft-h" className="box-t">
                Features
              </h2>
            </div>
            <p className="box-s">Switch a feature off if something breaks; it disappears from the app at the next launch.</p>
            <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
              {FEATURES.map(([key, label, hint]) => (
                <label key={key} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                  <input type="checkbox" checked={draft.features[key]} onChange={(e) => set({ features: { ...draft.features, [key]: e.target.checked } })} />
                  <span style={{ display: "grid", gap: 2 }}>
                    <b>{label}</b>
                    <span className="box-s">{hint}</span>
                  </span>
                </label>
              ))}
              <label style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                <input type="checkbox" checked={draft.groupsRequirePro} onChange={(e) => set({ groupsRequirePro: e.target.checked })} />
                <span style={{ display: "grid", gap: 2 }}>
                  <b>Group rides and crews need Pro</b>
                  <span className="box-s">Off while friends are testing; on when Pro can be bought.</span>
                </span>
              </label>
            </div>
          </section>

          <section className="box" aria-labelledby="lm-h">
            <div className="box-h">
              <h2 id="lm-h" className="box-t">
                Limits and versions
              </h2>
            </div>
            <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}>
              <label style={{ display: "grid", gap: 6 }}>
                <span className="f-l">Free rides a day</span>
                <input className="inp" type="number" min={0} max={100} value={draft.freeRidesPerDay} onChange={(e) => set({ freeRidesPerDay: Math.max(0, Math.min(100, Number(e.target.value) || 0)) })} />
              </label>
              <label style={{ display: "grid", gap: 6 }}>
                <span className="f-l">Minimum app version</span>
                <input className="inp" type="text" value={draft.minVersion} onChange={(e) => set({ minVersion: e.target.value })} />
                <span className="box-s">Older versions must update to keep working.</span>
              </label>
              <label style={{ display: "grid", gap: 6 }}>
                <span className="f-l">Latest app version</span>
                <input className="inp" type="text" value={draft.latestVersion} onChange={(e) => set({ latestVersion: e.target.value })} />
                <span className="box-s">Older versions get a gentle “update available”.</span>
              </label>
            </div>
          </section>

          <section className="box" aria-labelledby="bn-h">
            <div className="box-h">
              <h2 id="bn-h" className="box-t">
                Banner for all riders
              </h2>
            </div>
            <div style={{ display: "grid", gap: 10 }}>
              <input
                className="inp"
                type="text"
                maxLength={240}
                placeholder="E.g. Grimsel and Furka open early this year!"
                value={draft.banner?.text ?? ""}
                onChange={(e) => set({ banner: e.target.value.trim() ? { text: e.target.value, tone: draft.banner?.tone ?? "info" } : null })}
                aria-label="Banner text"
              />
              {draft.banner ? (
                <select className="sel" style={{ width: "auto" }} value={draft.banner.tone} onChange={(e) => set({ banner: { text: draft.banner!.text, tone: e.target.value === "warning" ? "warning" : "info" } })} aria-label="Banner tone">
                  <option value="info">Info</option>
                  <option value="warning">Warning</option>
                </select>
              ) : (
                <span className="box-s">No banner. Write something to show one on the plan screen.</span>
              )}
            </div>
          </section>
        </fieldset>
      )}
      {toast}
    </>
  );
}

export default function ApexConfigPage() {
  return (
    <Gate areas={["apex"]}>
      <Config />
    </Gate>
  );
}
