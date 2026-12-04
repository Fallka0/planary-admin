"use client";

import Link from "next/link";
import { use } from "react";
import { proLength, proText } from "@/components/console/apex";
import { Gate, useBusy, useConsole } from "@/components/console/Shell";
import { useAct } from "@/components/console/useAct";
import { Chip, ErrorCard, PageHead, ReadOnlyNote, Sk, Table, Td } from "@/components/console/ui";
import { date, dayTime } from "@/lib/fmt";
import { useOrg } from "@/lib/org";
import type { ApexRiderDetail } from "@/lib/org-contract";

const SOURCE: Record<string, string> = { key: "Key", appstore: "App Store", staff: "Staff" };

function Rider({ id }: { id: string }) {
  const { can } = useConsole();
  const edit = can("apex", "edit");
  const { data, error, loading, reload } = useOrg<ApexRiderDetail>(`/console/apex/riders/${encodeURIComponent(id)}`);
  useBusy(loading);
  const { run, busy, toast } = useAct();

  if (error && !data) return <ErrorCard title="This rider didn’t load" error={error} onRetry={reload} />;
  if (!data) return <Sk h={420} r={12} />;

  return (
    <>
      <PageHead title={data.name || data.email} crumb={<Link href="/apex/riders">Apex riders</Link>}>
        {edit && data.pro ? (
          <button
            className="btn btn-line"
            type="button"
            disabled={busy}
            onClick={async () => {
              if (window.confirm(`Take away ${data.name}'s Apex Pro? Their keys stop counting; they can redeem a new key.`)) {
                if (await run(`/console/apex/riders/${encodeURIComponent(id)}/revoke-pro`, {}, "Pro taken away")) reload();
              }
            }}
          >
            Take away Pro
          </button>
        ) : null}
      </PageHead>
      {!edit ? <ReadOnlyNote>Your role can see this rider but not change their Pro or devices.</ReadOnlyNote> : null}

      <section className="kpis sec" aria-label="This rider">
        <div className="kpi">
          <span className="kpi-l">Pro</span>
          <span className="kpi-v">{data.pro ? proText(data) : "Free"}</span>
          <span className="kpi-s">{data.source ? `from ${SOURCE[data.source] ?? data.source}` : "no Pro"}</span>
        </div>
        <div className="kpi">
          <span className="kpi-l">Rides backed up</span>
          <span className="kpi-v">{data.ridesBackedUp}</span>
          <span className="kpi-s">in {data.crews} crew{data.crews === 1 ? "" : "s"}</span>
        </div>
        <div className="kpi">
          <span className="kpi-l">Using Apex since</span>
          <span className="kpi-v">{date(data.firstSeen)}</span>
          <span className="kpi-s">last seen {date(data.lastSeen)}</span>
        </div>
      </section>

      <section className="box sec" aria-labelledby="dv-h">
        <div className="box-h">
          <h2 id="dv-h" className="box-t">
            Devices
          </h2>
        </div>
        {data.devices.length ? (
          <Table cols="minmax(0,1.4fr) 110px 150px 120px" colsS="minmax(0,1fr) auto" head={[{ h: "Device" }, { h: "App", hide: true }, { h: "Last seen", hide: true }, { h: "", r: true }]}>
            {data.devices.map((d) => (
              <tr className="dt-r" key={d.id}>
                <Td>
                  <b>{d.model ?? "Unknown device"}</b> <span className="box-s">{d.os ?? ""}</span>
                </Td>
                <Td hide>
                  <span className="num">{d.appVersion ?? "–"}</span>
                </Td>
                <Td hide>
                  <span className="num">{dayTime(d.lastSeen)}</span>
                </Td>
                <Td r>
                  {d.signedOutAt ? (
                    <Chip tone="warn">Signing out</Chip>
                  ) : edit ? (
                    <button
                      className="btn btn-line"
                      type="button"
                      disabled={busy}
                      onClick={async () => {
                        if (await run(`/console/apex/devices/${encodeURIComponent(d.id)}/sign-out`, { riderId: id }, "Signed out on the next check-in")) reload();
                      }}
                    >
                      Sign out
                    </button>
                  ) : null}
                </Td>
              </tr>
            ))}
          </Table>
        ) : (
          <p className="box-s">No devices yet.</p>
        )}
      </section>

      <section className="box sec" aria-labelledby="pg-h">
        <div className="box-h">
          <h2 id="pg-h" className="box-t">
            Pro history
          </h2>
        </div>
        {data.grants.length ? (
          <Table cols="120px minmax(0,1fr) 160px 140px" colsS="minmax(0,1fr) auto" head={[{ h: "From" }, { h: "Key", hide: true }, { h: "Pro" }, { h: "Given", hide: true }]}>
            {data.grants.map((g) => (
              <tr className="dt-r" key={g.id}>
                <Td>{SOURCE[g.source] ?? g.source}</Td>
                <Td hide>
                  <span className="num">{g.keyCode ?? "–"}</span>
                </Td>
                <Td>{g.revokedAt ? <Chip tone="err">Taken away {date(g.revokedAt)}</Chip> : g.until === null ? proLength(null) : `until ${date(g.until)}`}</Td>
                <Td hide>
                  <span className="num">{date(g.createdAt)}</span>
                </Td>
              </tr>
            ))}
          </Table>
        ) : (
          <p className="box-s">Never had Pro.</p>
        )}
      </section>
      {toast}
    </>
  );
}

export default function ApexRiderPage(props: PageProps<"/apex/riders/[id]">) {
  const { id } = use(props.params);
  return (
    <Gate areas={["apex"]}>
      <Rider id={decodeURIComponent(id)} />
    </Gate>
  );
}
