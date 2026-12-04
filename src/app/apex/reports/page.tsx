"use client";

import { ApexTabs } from "@/components/console/apex";
import { Gate, useBusy, useConsole } from "@/components/console/Shell";
import { useAct } from "@/components/console/useAct";
import { Chip, ErrorCard, PageHead, ReadOnlyNote, Sk, Table, Td } from "@/components/console/ui";
import { CONSOLE } from "@/design/console-copy";
import { ago, dayTime } from "@/lib/fmt";
import { now, useOrg } from "@/lib/org";
import type { ApexReport, ConsoleApi } from "@/lib/org-contract";

type List = ConsoleApi["GET /console/apex/reports"]["R"];

const KIND: Record<ApexReport["kind"], string> = {
  slippery: "Gravel or oil",
  accident: "Accident",
  roadworks: "Roadworks",
  closed: "Road closed",
  animal: "Animal",
  ice: "Snow or ice",
};

function state(r: ApexReport) {
  if (r.active) return <Chip tone="ok">Showing</Chip>;
  if (r.removedBy === "riders") return <Chip>Gone (riders)</Chip>;
  if (r.removedAt) return <Chip tone="warn">Removed</Chip>;
  return <span className="box-s">Expired</span>;
}

function Reports() {
  const { can } = useConsole();
  const edit = can("apex", "edit");
  const { data, error, loading, reload } = useOrg<List>("/console/apex/reports");
  useBusy(loading);
  const { run, busy, toast } = useAct();
  const t = now();

  return (
    <>
      <PageHead title={CONSOLE.pages.apex.title} />
      <ApexTabs on="reports" />
      {!edit ? <ReadOnlyNote>Your role can see reports but not remove them.</ReadOnlyNote> : null}
      {error && !data ? (
        <ErrorCard title={error.code === "not_connected" ? "Apex isn’t connected yet" : "Reports didn’t load"} error={error} onRetry={reload} />
      ) : (
        <section className="box">
          <p className="box-s" style={{ marginBottom: 12 }}>
            What riders report on the road. Riders confirm or clear them; remove anything wrong or abusive.
          </p>
          {!data ? (
            <Sk h={320} r={12} />
          ) : (
            <Table
              cols="150px minmax(0,1.2fr) 120px 90px 130px 110px"
              colsS="minmax(0,1fr) auto"
              head={[{ h: "Hazard" }, { h: "Where", hide: true }, { h: "Reported" }, { h: "Confirmed", r: true, hide: true }, { h: "State", hide: true }, { h: "", r: true }]}
            >
              {data.reports.map((r) => (
                <tr className="dt-r" key={r.id}>
                  <Td>
                    <b>{KIND[r.kind]}</b>
                    <div className="box-s">{r.by.name || r.by.email || r.by.id}</div>
                  </Td>
                  <Td hide>
                    <a className="num" href={`https://maps.apple.com/?ll=${r.lat},${r.lon}&q=${encodeURIComponent(KIND[r.kind])}`} target="_blank" rel="noreferrer">
                      {r.lat.toFixed(4)}, {r.lon.toFixed(4)}
                    </a>
                  </Td>
                  <Td>
                    <span className="num" title={dayTime(r.createdAt)}>{ago(r.createdAt, t)}</span>
                  </Td>
                  <Td r hide>
                    <span className="num">{r.confirms}</span>
                  </Td>
                  <Td hide>{state(r)}</Td>
                  <Td r>
                    {edit && r.active ? (
                      <button
                        className="btn btn-line"
                        type="button"
                        disabled={busy}
                        onClick={async () => {
                          if (window.confirm(`Remove this ${KIND[r.kind].toLowerCase()} report? Riders stop seeing it.`)) {
                            if (await run(`/console/apex/reports/${encodeURIComponent(r.id)}/remove`, {}, "Report removed")) reload();
                          }
                        }}
                      >
                        Remove
                      </button>
                    ) : null}
                  </Td>
                </tr>
              ))}
            </Table>
          )}
          {data && !data.reports.length ? <p className="box-s" style={{ marginTop: 12 }}>No reports yet.</p> : null}
        </section>
      )}
      {toast}
    </>
  );
}

export default function ApexReportsPage() {
  return (
    <Gate areas={["apex"]}>
      <Reports />
    </Gate>
  );
}
