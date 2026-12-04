"use client";

import { ApexTabs } from "@/components/console/apex";
import { Gate, useBusy } from "@/components/console/Shell";
import { ErrorCard, PageHead, Sk, Table, Td } from "@/components/console/ui";
import { CONSOLE } from "@/design/console-copy";
import { num } from "@/lib/fmt";
import { useOrg } from "@/lib/org";
import type { ApexStats } from "@/lib/org-contract";

function Overview() {
  const { data, error, loading, reload } = useOrg<ApexStats>("/console/apex/stats");
  useBusy(loading);
  return (
    <>
      <PageHead title={CONSOLE.pages.apex.title} />
      <ApexTabs on="overview" />
      {error && !data ? (
        <ErrorCard title={error.code === "not_connected" ? "Apex isn’t connected yet" : "Apex numbers didn’t load"} error={error} onRetry={reload} />
      ) : !data ? (
        <div className="kpis sec" aria-hidden="true">
          <Sk h={96} />
          <Sk h={96} />
          <Sk h={96} />
          <Sk h={96} />
        </div>
      ) : (
        <>
          <section className="kpis sec" aria-label="Apex in numbers">
            <div className="kpi">
              <span className="kpi-l">Riders</span>
              <span className="kpi-v">{num(data.riders)}</span>
              <span className="kpi-s">{num(data.activeRiders7d)} active this week</span>
            </div>
            <div className="kpi">
              <span className="kpi-l">Pro riders</span>
              <span className="kpi-v">{num(data.proRiders)}</span>
              <span className="kpi-s">
                {num(data.keysRedeemed)} of {num(data.keysMade)} keys redeemed
              </span>
            </div>
            <div className="kpi">
              <span className="kpi-l">Rides backed up</span>
              <span className="kpi-v">{num(data.ridesBackedUp)}</span>
              <span className="kpi-s">{num(data.ridesLast7d)} in the last 7 days</span>
            </div>
            <div className="kpi">
              <span className="kpi-l">Crews</span>
              <span className="kpi-v">{num(data.crews)}</span>
              <span className="kpi-s">{num(data.crewRides)} crew rides planned</span>
            </div>
          </section>
          <section className="box sec" aria-labelledby="av-h">
            <div className="box-h">
              <h2 id="av-h" className="box-t">
                App versions on {num(data.devices)} devices
              </h2>
            </div>
            {data.appVersions.length ? (
              <Table cols="minmax(0,1fr) 120px" head={[{ h: "Version" }, { h: "Devices", r: true }]}>
                {data.appVersions.map((v) => (
                  <tr className="dt-r" key={v.version}>
                    <Td>{v.version}</Td>
                    <Td r>
                      <span className="num">{num(v.devices)}</span>
                    </Td>
                  </tr>
                ))}
              </Table>
            ) : (
              <p className="box-s">No phone has checked in yet.</p>
            )}
          </section>
        </>
      )}
    </>
  );
}

export default function ApexPage() {
  return (
    <Gate areas={["apex"]}>
      <Overview />
    </Gate>
  );
}
