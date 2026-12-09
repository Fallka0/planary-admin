"use client";

import { Gate, useBusy } from "@/components/console/Shell";
import { Bars, ErrorCard, PageHead, Sk, Table, Td } from "@/components/console/ui";
import { CONSOLE } from "@/design/console-copy";
import { num } from "@/lib/fmt";
import { useOrg } from "@/lib/org";
import type { TintitStats } from "@/lib/org-contract";

type Row = { key: string; n: number };

const THEME_LABEL: Record<string, string> = { off: "Theming off", custom: "Imported or gallery theme" };
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** A ranked list with each row's share of the total. */
function Share({ title, id, rows, label = cap, empty }: { title: string; id: string; rows: Row[]; label?: (k: string) => string; empty: string }) {
  const total = rows.reduce((a, r) => a + r.n, 0);
  return (
    <section className="box sec" aria-labelledby={id}>
      <div className="box-h">
        <h2 id={id} className="box-t">
          {title}
        </h2>
      </div>
      {rows.length ? (
        <Table cols="minmax(0,1fr) 90px 70px" head={[{ h: "" }, { h: "Count", r: true }, { h: "Share", r: true }]}>
          {rows.map((r) => (
            <tr className="dt-r" key={r.key}>
              <Td>{label(r.key)}</Td>
              <Td r>
                <span className="num">{num(r.n)}</span>
              </Td>
              <Td r>
                <span className="num">{total ? Math.round((r.n / total) * 100) : 0}%</span>
              </Td>
            </tr>
          ))}
        </Table>
      ) : (
        <p className="box-s">{empty}</p>
      )}
    </section>
  );
}

const sum = (days: TintitStats["days"], k: keyof TintitStats["days"][number]) => days.reduce((a, d) => a + Number(d[k]), 0);
const short = (day: string) => `${day.slice(8, 10)}.${day.slice(5, 7)}.`;

function Overview() {
  const { data, error, loading, reload } = useOrg<TintitStats>("/console/tintit/stats?days=30");
  useBusy(loading);
  const days = data?.days ?? [];
  // Today is still counting: the last full day is the honest "active" number.
  const full = days.slice(0, -1);
  const lastFull = full.at(-1)?.active ?? 0;
  const week = full.slice(-7);
  const avgWeek = week.length ? Math.round(sum(week, "active") / week.length) : 0;
  const views = sum(days, "siteViews");
  const downloads = sum(days, "downloads");

  return (
    <>
      <PageHead title={CONSOLE.pages.tintit.title} />
      <p className="box-s sec" style={{ marginTop: 0 }}>
        Anonymous counts: each install adds 1 a day while it’s used. No ids, so these are totals, not people.
      </p>
      {error && !data ? (
        <ErrorCard title={error.code === "not_connected" ? "Tintit isn’t connected yet" : "Tintit numbers didn’t load"} error={error} onRetry={reload} />
      ) : !data ? (
        <div className="kpis sec" aria-hidden="true">
          <Sk h={96} />
          <Sk h={96} />
          <Sk h={96} />
          <Sk h={96} />
        </div>
      ) : (
        <>
          <section className="kpis sec" aria-label="Tintit in numbers">
            <div className="kpi">
              <span className="kpi-l">Active installs</span>
              <span className="kpi-v">{num(lastFull)}</span>
              <span className="kpi-s">yesterday · {num(avgWeek)} a day over 7 days</span>
            </div>
            <div className="kpi">
              <span className="kpi-l">New installs</span>
              <span className="kpi-v">{num(sum(days, "installs"))}</span>
              <span className="kpi-s">last 30 days · {num(sum(days, "updates"))} updates</span>
            </div>
            <div className="kpi">
              <span className="kpi-l">Site visits</span>
              <span className="kpi-v">{num(views)}</span>
              <span className="kpi-s">
                {num(downloads)} downloads{views ? ` · ${((downloads / views) * 100).toFixed(1)}%` : ""}
              </span>
            </div>
            <div className="kpi">
              <span className="kpi-l">Gallery themes</span>
              <span className="kpi-v">{num(data.gallery.approved)}</span>
              <span className="kpi-s">
                {num(data.gallery.pending)} waiting · {num(data.gallery.installs)} installs
              </span>
            </div>
          </section>

          <section className="box sec" aria-labelledby="ti-active">
            <div className="box-h">
              <h2 id="ti-active" className="box-t">
                Active installs per day
              </h2>
              <span className="box-s">last 30 days, today still counting</span>
            </div>
            <Bars values={days.map((d) => d.active)} titles={days.map((d) => `${short(d.day)} · ${num(d.active)} active`)} label="Active installs per day, last 30 days" />
          </section>

          <section className="box sec" aria-labelledby="ti-new">
            <div className="box-h">
              <h2 id="ti-new" className="box-t">
                New installs per day
              </h2>
            </div>
            <Bars height={110} values={days.map((d) => d.installs)} titles={days.map((d) => `${short(d.day)} · ${num(d.installs)} installs, ${num(d.downloads)} downloads`)} label="New installs per day, last 30 days" />
          </section>

          <Share title="Themes in use (last 7 days)" id="ti-themes" rows={data.themes} label={(k) => THEME_LABEL[k] ?? cap(k)} empty="No install has checked in yet." />
          <Share title="Browsers (last 7 days)" id="ti-browsers" rows={data.browsers} empty="No install has checked in yet." />
          <Share title="Extension versions (last 7 days)" id="ti-versions" rows={data.versions} label={(k) => k} empty="No install has checked in yet." />
          <Share title="“Use theme” clicks on the site (last 7 days)" id="ti-tries" rows={data.tries} empty="Nobody has switched a theme from the site yet." />
        </>
      )}
    </>
  );
}

export default function TintitPage() {
  return (
    <Gate areas={["tintit"]}>
      <Overview />
    </Gate>
  );
}
