"use client";

import { useState } from "react";
import { ApexTabs } from "@/components/console/apex";
import { Gate, useBusy } from "@/components/console/Shell";
import { Chip, ErrorCard, PageHead, Sk, Table, Td } from "@/components/console/ui";
import { CONSOLE } from "@/design/console-copy";
import { ago, dayTime } from "@/lib/fmt";
import { now, useOrg } from "@/lib/org";
import type { ApexCrash, ApexCrashGroup, ConsoleApi } from "@/lib/org-contract";

type List = ConsoleApi["GET /console/apex/crashes"]["R"];

const KIND: Record<ApexCrashGroup["kind"], string> = {
  crash: "Crash",
  hang: "Froze",
  cpu: "Too much CPU",
  disk: "Too many writes",
  launch: "Slow start",
};

/** One full report (MetricKit JSON), opened from its group. */
function Report({ id, onClose }: { id: number; onClose: () => void }) {
  const { data, error } = useOrg<ApexCrash>(`/console/apex/crashes/${id}`);
  return (
    <section className="box" style={{ marginTop: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
        <b>Latest report</b>
        <button className="btn btn-line" type="button" onClick={onClose}>
          Close
        </button>
      </div>
      {error ? (
        <p className="box-s">The report didn’t load.</p>
      ) : !data ? (
        <Sk h={200} r={12} />
      ) : (
        <>
          <p className="box-s" style={{ margin: "8px 0" }}>
            {dayTime(data.at)} · {data.appVersion ?? "unknown version"} · {data.os ?? "?"} · {data.model ?? "?"}
          </p>
          <pre className="num" style={{ maxHeight: 420, overflow: "auto", fontSize: 12, whiteSpace: "pre-wrap", wordBreak: "break-all" }}>
            {pretty(data.payload)}
          </pre>
        </>
      )}
    </section>
  );
}

function pretty(payload: string) {
  try {
    return JSON.stringify(JSON.parse(payload), null, 2);
  } catch {
    return payload;
  }
}

function Crashes() {
  const { data, error, loading, reload } = useOrg<List>("/console/apex/crashes");
  useBusy(loading);
  const [open, setOpen] = useState<number | null>(null);
  const t = now();

  return (
    <>
      <PageHead title={CONSOLE.pages.apex.title} />
      <ApexTabs on="crashes" />
      {error && !data ? (
        <ErrorCard title={error.code === "not_connected" ? "Apex isn’t connected yet" : "Crashes didn’t load"} error={error} onRetry={reload} />
      ) : (
        <section className="box">
          <p className="box-s" style={{ marginBottom: 12 }}>
            Crashes and freezes on riders’ phones in the last {data?.days ?? 14} days, grouped by what went wrong. iOS sends them once a day at most, without the rider’s name.
          </p>
          {!data ? (
            <Sk h={240} r={12} />
          ) : (
            <Table
              cols="120px minmax(0,1.6fr) 80px 120px minmax(0,1fr) 90px"
              colsS="minmax(0,1fr) auto"
              head={[{ h: "What" }, { h: "Where", hide: true }, { h: "Times", r: true }, { h: "Last" }, { h: "Versions", hide: true }, { h: "", r: true }]}
            >
              {data.groups.map((g) => (
                <tr className="dt-r" key={`${g.kind}-${g.signature}`}>
                  <Td>
                    <Chip tone={g.kind === "crash" ? "warn" : undefined}>{KIND[g.kind]}</Chip>
                  </Td>
                  <Td hide>
                    <span className="num" style={{ wordBreak: "break-all" }}>{g.signature}</span>
                  </Td>
                  <Td r>
                    <span className="num">{g.count}</span>
                  </Td>
                  <Td>
                    <span className="num" title={dayTime(g.last)}>{ago(g.last, t)}</span>
                  </Td>
                  <Td hide>
                    <span className="box-s">{g.versions.join(", ") || "?"}</span>
                  </Td>
                  <Td r>
                    <button className="btn btn-line" type="button" onClick={() => setOpen(g.latestId)}>
                      Open
                    </button>
                  </Td>
                </tr>
              ))}
            </Table>
          )}
          {data && !data.groups.length ? <p className="box-s" style={{ marginTop: 12 }}>No crashes reported. Good.</p> : null}
        </section>
      )}
      {open !== null ? <Report id={open} onClose={() => setOpen(null)} /> : null}
    </>
  );
}

export default function ApexCrashesPage() {
  return (
    <Gate areas={["apex"]}>
      <Crashes />
    </Gate>
  );
}
