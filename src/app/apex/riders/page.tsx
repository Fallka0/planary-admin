"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ApexTabs, proText } from "@/components/console/apex";
import { Gate, useBusy } from "@/components/console/Shell";
import { Chip, ErrorCard, PageHead, Sk, Table, Td } from "@/components/console/ui";
import { CONSOLE } from "@/design/console-copy";
import { date, initials } from "@/lib/fmt";
import { useOrg } from "@/lib/org";
import type { ConsoleApi } from "@/lib/org-contract";

type List = ConsoleApi["GET /console/apex/riders"]["R"];

function Riders() {
  const [typed, setTyped] = useState("");
  const [term, setTerm] = useState("");
  useEffect(() => {
    const t = window.setTimeout(() => setTerm(typed.trim()), 250);
    return () => window.clearTimeout(t);
  }, [typed]);
  const { data, error, loading, reload } = useOrg<List>(`/console/apex/riders${term ? `?q=${encodeURIComponent(term)}` : ""}`);
  useBusy(loading);
  return (
    <>
      <PageHead title={CONSOLE.pages.apex.title} />
      <ApexTabs on="riders" />
      <div className="filters sec">
        <input className="inp finp" type="search" placeholder="Name or email" aria-label="Search riders" value={typed} onChange={(e) => setTyped(e.target.value)} />
      </div>
      {error && !data ? (
        <ErrorCard title={error.code === "not_connected" ? "Apex isn’t connected yet" : "Riders didn’t load"} error={error} onRetry={reload} />
      ) : (
        <section className="box">
          {!data ? (
            <Sk h={360} r={12} />
          ) : (
            <Table
              cols="minmax(0,2fr) 160px 90px 130px"
              colsS="minmax(0,1fr) auto"
              head={[{ h: "Rider" }, { h: "Pro" }, { h: "Devices", r: true, hide: true }, { h: "Last seen", r: true, hide: true }]}
            >
              {data.riders.map((r) => (
                <tr className="dt-r dt-link" key={r.id}>
                  <Td>
                    <Link href={`/apex/riders/${encodeURIComponent(r.id)}`} style={{ display: "flex", alignItems: "center", gap: 12, textDecoration: "none", color: "inherit" }}>
                      <span className="av av-l" aria-hidden="true">
                        {initials(r.name || r.email)}
                      </span>
                      <span style={{ display: "grid", gap: 2, minWidth: 0 }}>
                        <b>{r.name || "–"}</b>
                        <span className="box-s" style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                          {r.email}
                        </span>
                      </span>
                    </Link>
                  </Td>
                  <Td>{r.pro ? <Chip tone="ok">{proText(r)}</Chip> : <span className="box-s">Free</span>}</Td>
                  <Td r hide>
                    <span className="num">{r.devices}</span>
                  </Td>
                  <Td r hide>
                    <span className="num">{date(r.lastSeen)}</span>
                  </Td>
                </tr>
              ))}
            </Table>
          )}
          {data && !data.riders.length ? <p className="box-s" style={{ marginTop: 12 }}>{term ? "Nobody matches." : "No rider has opened Apex signed in yet."}</p> : null}
        </section>
      )}
    </>
  );
}

export default function ApexRidersPage() {
  return (
    <Gate areas={["apex"]}>
      <Riders />
    </Gate>
  );
}
