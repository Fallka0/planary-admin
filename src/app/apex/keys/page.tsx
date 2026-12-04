"use client";

import { useState } from "react";
import { ApexTabs, keyState, proLength } from "@/components/console/apex";
import { Gate, useBusy, useConsole } from "@/components/console/Shell";
import { useAct } from "@/components/console/useAct";
import { Chip, Dialog, ErrorCard, PageHead, ReadOnlyNote, Sk, Table, Td } from "@/components/console/ui";
import { CONSOLE } from "@/design/console-copy";
import { date } from "@/lib/fmt";
import { useOrg } from "@/lib/org";
import type { ApexKey, ConsoleApi } from "@/lib/org-contract";

type List = ConsoleApi["GET /console/apex/keys"]["R"];

const LENGTHS: [string, number | null][] = [
  ["Unlimited (friends)", null],
  ["1 month", 30],
  ["Season (3 months)", 90],
  ["1 year", 365],
];

/** New keys: how many, how long Pro lasts, how often each key works, what they're for. */
function MakeKeys({ close, made }: { close: () => void; made: (keys: ApexKey[]) => void }) {
  const { run, busy, error } = useAct();
  const [count, setCount] = useState(1);
  const [days, setDays] = useState<number | null>(null);
  const [maxUses, setMaxUses] = useState(1);
  const [note, setNote] = useState("");
  return (
    <Dialog
      title="Make Pro keys"
      onClose={close}
      actions={
        <>
          <button className="btn btn-line" type="button" onClick={close}>
            Cancel
          </button>
          <button
            className="btn btn-ink"
            type="button"
            disabled={busy || count < 1}
            onClick={async () => {
              const res = await run<List>("/console/apex/keys", { count, days, maxUses, note: note.trim() || null, redeemBy: null }, count === 1 ? "Key made" : `${count} keys made`);
              if (res) made(res.keys);
            }}
          >
            {count === 1 ? "Make key" : `Make ${count} keys`}
          </button>
        </>
      }
    >
      <div style={{ display: "grid", gap: 14 }}>
        <label style={{ display: "grid", gap: 6 }}>
          <span className="f-l">Pro for</span>
          <select className="sel" value={days === null ? "unlimited" : String(days)} onChange={(e) => setDays(e.target.value === "unlimited" ? null : Number(e.target.value))}>
            {LENGTHS.map(([label, d]) => (
              <option key={label} value={d === null ? "unlimited" : String(d)}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label style={{ display: "grid", gap: 6 }}>
          <span className="f-l">How many keys</span>
          <input className="inp" type="number" min={1} max={200} value={count} onChange={(e) => setCount(Math.max(1, Math.min(200, Number(e.target.value) || 1)))} />
        </label>
        <label style={{ display: "grid", gap: 6 }}>
          <span className="f-l">Uses per key</span>
          <input className="inp" type="number" min={1} max={10000} value={maxUses} onChange={(e) => setMaxUses(Math.max(1, Math.min(10000, Number(e.target.value) || 1)))} />
          <span className="box-s">1 for a person, more for a group (e.g. a club).</span>
        </label>
        <label style={{ display: "grid", gap: 6 }}>
          <span className="f-l">Note (who it’s for)</span>
          <input className="inp" type="text" maxLength={200} placeholder="Riding friends, Töff-Treff 2027 …" value={note} onChange={(e) => setNote(e.target.value)} />
        </label>
        {error ? <p className="box-s" role="alert" style={{ color: "var(--err)" }}>{error}</p> : null}
      </div>
    </Dialog>
  );
}

function Keys() {
  const { can } = useConsole();
  const edit = can("apex", "edit");
  const { data, error, loading, reload } = useOrg<List>("/console/apex/keys");
  useBusy(loading);
  const { run, busy, toast, notify } = useAct();
  const [making, setMaking] = useState(false);
  const [fresh, setFresh] = useState<ApexKey[] | null>(null);

  const copy = async (text: string, what: string) => {
    try {
      await navigator.clipboard.writeText(text);
      notify(`${what} copied`);
    } catch {
      notify("Couldn’t copy", "err");
    }
  };

  return (
    <>
      <PageHead title={CONSOLE.pages.apex.title}>
        {edit ? (
          <button className="btn btn-ink" type="button" onClick={() => setMaking(true)}>
            Make keys
          </button>
        ) : null}
      </PageHead>
      <ApexTabs on="keys" />
      {!edit ? <ReadOnlyNote>Your role can see Pro keys but not make or revoke them.</ReadOnlyNote> : null}

      {fresh?.length ? (
        <section className="box sec" aria-labelledby="nk-h">
          <div className="box-h">
            <h2 id="nk-h" className="box-t">
              New {fresh.length === 1 ? "key" : "keys"}: {proLength(fresh[0]!.days)} of Pro
            </h2>
            <button className="btn btn-line" type="button" onClick={() => copy(fresh.map((k) => k.code).join("\n"), fresh.length === 1 ? "Key" : "Keys")}>
              Copy {fresh.length === 1 ? "key" : "all"}
            </button>
          </div>
          <p className="box-s">Riders redeem them in Apex: You → Apex Pro → Redeem a key.</p>
          <pre className="num" style={{ margin: "12px 0 0", whiteSpace: "pre-wrap" }}>{fresh.map((k) => k.code).join("\n")}</pre>
        </section>
      ) : null}

      {error && !data ? (
        <ErrorCard title={error.code === "not_connected" ? "Apex isn’t connected yet" : "Keys didn’t load"} error={error} onRetry={reload} />
      ) : (
        <section className="box sec">
          {!data ? (
            <Sk h={320} r={12} />
          ) : data.keys.length ? (
            <Table
              cols="170px 130px minmax(0,1.4fr) 140px 110px 90px"
              colsS="minmax(0,1fr) auto"
              head={[{ h: "Key" }, { h: "Pro" }, { h: "Note", hide: true }, { h: "State" }, { h: "Made", hide: true }, { h: "", r: true }]}
            >
              {data.keys.map((k) => (
                <tr className="dt-r" key={k.code}>
                  <Td>
                    <button className="num" type="button" onClick={() => copy(k.code, "Key")} style={{ background: "none", border: 0, padding: 0, cursor: "copy", color: "inherit" }} aria-label={`Copy ${k.code}`}>
                      {k.code}
                    </button>
                  </Td>
                  <Td>{k.days === null ? <Chip tone="info">Unlimited</Chip> : proLength(k.days)}</Td>
                  <Td hide>
                    <span className="box-s">{k.note || "–"}</span>
                  </Td>
                  <Td>{k.revokedAt ? <Chip tone="err">Revoked</Chip> : <span className="box-s">{keyState(k)}</span>}</Td>
                  <Td hide>
                    <span className="box-s" title={k.createdBy}>
                      {date(k.createdAt)}
                    </span>
                  </Td>
                  <Td r>
                    {edit && !k.revokedAt ? (
                      <button
                        className="btn btn-line"
                        type="button"
                        disabled={busy}
                        onClick={async () => {
                          if (window.confirm(`Revoke ${k.code}? Riders who already redeemed it keep their Pro.`)) {
                            if (await run(`/console/apex/keys/${encodeURIComponent(k.code)}/revoke`, {}, "Key revoked")) reload();
                          }
                        }}
                      >
                        Revoke
                      </button>
                    ) : null}
                  </Td>
                </tr>
              ))}
            </Table>
          ) : (
            <p className="box-s">No keys yet. Make some for your riding friends: unlimited Pro, one use each.</p>
          )}
        </section>
      )}
      {making ? (
        <MakeKeys
          close={() => setMaking(false)}
          made={(keys) => {
            setMaking(false);
            setFresh(keys);
            reload();
          }}
        />
      ) : null}
      {toast}
    </>
  );
}

export default function ApexKeysPage() {
  return (
    <Gate areas={["apex"]}>
      <Keys />
    </Gate>
  );
}
