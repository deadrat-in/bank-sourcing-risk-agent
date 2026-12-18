import "@mantine/core/styles.css";
import {
  MantineProvider,
  Drawer,
  Textarea,
  Accordion,
  Stepper,
  Button,
  Alert,
} from "@mantine/core";
import { useEffect, useLayoutEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  Cloud,
  CreditCard,
  Database,
  FileText,
  Send,
  Smartphone,
  Sparkles,
  ShieldCheck,
  Download,
} from "lucide-react";
import nordic from "../samples/NordicShield.txt?raw";
import revised from "../samples/Revised.txt?raw";
import fin from "../samples/FinGuard.txt?raw";
import sentinel from "../samples/SentinelIQ.txt?raw";
import "@fontsource-variable/inter";
import "./demo.css";
import Platform from "./Platform";

const suppliers = ["NordicShield", "FinGuard", "SentinelIQ"];
const prices = ["€1,200,000", "€1,500,000", "€1,800,000"];
const hosts = ["Cirrus Cloud", "Atlas Compute", "Nimbus Systems"];
const services = [
  ["Card payments", "Mobile banking", "Core ledger"],
  ["Identity checks"],
  ["Treasury"],
];
const policies = [
  [
    "Cloud concentration",
    "TP-04",
    "Escalate when a provider already hosts three or more critical services. Request an independent failover plan.",
  ],
  [
    "Audit rights",
    "CT-12",
    "The bank and its regulators need direct, unrestricted audit and inspection rights.",
  ],
  [
    "Exit support",
    "CT-18",
    "Require at least 180 days of transition support and a complete data export.",
  ],
  [
    "Data residency",
    "DP-07",
    "Keep personal data and sub-processors within the EU/EEA. Require prior written bank approval for sub-processors.",
  ],
];
const issues = [
  "Three critical services already depend on Cirrus Cloud. A single outage could affect all four.",
  "Annual reports do not allow direct inspections.",
  "Support is left for negotiation after termination.",
  "US-East telemetry uses an unapproved sub-processor.",
];
const questions = [
  "Provide an independent failover plan or alternative host.",
  "Grant unrestricted audit and inspection rights to the bank and regulators.",
  "Guarantee 180 days of exit support and a full data export.",
  "Confirm EU/EEA processing and prior written bank approval for sub-processors.",
];
const draft =
  "Dear NordicShield team,\n\nBefore we can advance your offer, please address the following points in a revised proposal.\n\n" +
  questions.map((q, i) => i + 1 + ". " + q).join("\n\n") +
  "\n\nPlease confirm whether the annual fee remains unchanged.\n\nStrategic Sourcing · Alder Bank";
const initial = { sent: "", revised: false, decision: "", note: "" };
const key = "merlin-executive-v1";
function restore() {
  try {
    return {
      ...initial,
      ...JSON.parse(localStorage.getItem(key) || "{}"),
    } as typeof initial;
  } catch {
    return initial;
  }
}
function Logo({ i }: { i: number }) {
  return (
    <svg width="34" height="34" viewBox="0 0 36 36" aria-hidden="true">
      <rect
        width="36"
        height="36"
        rx="10"
        fill={["#2058da", "#00846e", "#743dcc"][i]}
      />
      {
        [
          <path
            fill="white"
            d="M6 26 14 9h4l-8 17zm7 0 8-17h3l6 17h-5l-3-10-5 10z"
          />,
          <path fill="white" d="M8 8h22l-4 5H14v3h10l-4 5h-6v5l-6 4z" />,
          <path
            fill="none"
            stroke="white"
            strokeWidth="4"
            d="m26 10-12 0-5 8h16l-5 8H8"
          />,
        ][i]
      }
    </svg>
  );
}
function Wave() {
  return (
    <svg
      className="wave"
      viewBox="0 0 850 245"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ink">
          <stop stopColor="#8174ff" stopOpacity="0" />
          <stop offset=".42" stopColor="#988bff" />
          <stop offset=".74" stopColor="#70e4ff" />
          <stop offset="1" stopColor="#aea1ff" />
        </linearGradient>
      </defs>
      {Array.from({ length: 55 }, (_, i) => (
        <path
          key={i}
          d={`M0 ${206 - i} C 240 ${330 - i * 3} 252 ${-140 + i * 5} 470 ${85 + i * 2.7} S 735 ${293 - i * 4.3} 866 ${24 - i * 1.8}`}
          fill="none"
          stroke="url(#ink)"
          strokeWidth=".9"
          opacity={0.24 + i * 0.006}
        />
      ))}
    </svg>
  );
}
function App() {
  const [reset, restart] = useState(0);
  const [s, set] = useState(restore),
    [panel, open] = useState(""),
    [id, pick] = useState(0),
    [msg, edit] = useState(draft),
    [note, reason] = useState(""),
    [busy, progress] = useState(-1);
  useLayoutEffect(() => {
    const sheet = document.querySelector(".mantine-Drawer-content");
    if (sheet) sheet.scrollTop = 0;
  }, [panel]);
  const done = !!s.decision,
    alt = s.decision === "FinGuard",
    rev = s.revised;
  const failed = (i: number, j: number) =>
    i === 0 ? !rev || j === 0 : i === 2 && j === 2;
  const count = (i: number) => policies.filter((_, j) => failed(i, j)).length;
  const stage = done ? 3 : rev ? 2 : s.sent ? 1 : 0;
  const main = [
    "Review clarification",
    "Simulate supplier reply",
    "Review decision",
    "View decision record",
  ][stage];
  const headline = [
    "Keep NordicShield in contention",
    "Waiting for NordicShield",
    "Three issues resolved. One remains.",
    alt
      ? "FinGuard advanced to award review"
      : "Referred to the risk committee",
  ][stage];
  const summary = [
    "The lowest bid has four open risks. Ask for revised terms before paying more for FinGuard.",
    "Your clarification covers all four findings. The award stays on hold until the revised bid is reviewed.",
    "NordicShield kept its price and revised three clauses. Cirrus Cloud still hosts three critical bank services.",
    alt
      ? "FinGuard passed all four checks. The bank chose the higher annual fee over additional cloud exposure."
      : "The committee must review the shared cloud dependency. No award has been made.",
  ][stage];
  const doc = [rev ? revised : nordic, fin, sentinel][id];
  const events = [
    ["Merlin", "Compared three supplier proposals"],
    ["Merlin", "Matched cloud providers to the bank inventory"],
    ["Merlin", "Drafted four requests for NordicShield"],
    ...(s.sent ? [["You", "Approved the clarification request"]] : []),
    ...(rev
      ? [
          ["NordicShield", "Returned a revised proposal"],
          ["Merlin", "Closed three findings and retained the cloud hold"],
        ]
      : []),
    ...(done ? [["You", headline]] : []),
  ];
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(s));
    } catch {}
  }, [s]);
  useEffect(() => {
    if (busy < 0) return;
    const t = setTimeout(() => {
      if (busy < 2) progress(busy + 1);
      else {
        set({ ...s, revised: true });
        progress(-1);
        open("Changes");
      }
    }, 850);
    return () => clearTimeout(t);
  }, [busy, s]);
  function show(i: number, p = "Evidence") {
    pick(i);
    open(p);
  }
  function action() {
    if (stage === 1) {
      progress(0);
      open("Reassessing offer");
    } else open(["Clarification", "", "Decision", "Decision record"][stage]);
  }
  function choose(option: string) {
    reason(
      option === "FinGuard"
        ? "All four checks passed. Avoid adding a fourth critical service to Cirrus Cloud."
        : "Request independent failover evidence before accepting further exposure to Cirrus Cloud. Keep FinGuard as the fallback.",
    );
    open(option);
  }
  function download() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(
        [
          [
            "ALDER BANK  /  DECISION RECORD",
            "RFQ-2048 · Fraud detection platform",
            headline,
            s.note,
            ...suppliers.map(
              (name, i) =>
                name + " · " + prices[i] + " per year · " + count(i) + " open",
            ),
            ...events.map((e) => e.join(" — ")),
            s.sent,
          ].join("\n\n"),
        ],
        { type: "text/plain" },
      ),
    );
    a.download = "RFQ-2048.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  const evidence = (
    <>
      {policies.map(([name, code, rule], j) => (
        <article key={code}>
          <div className="line">
            <b>{name}</b>
            <span className={failed(id, j) ? "warn" : "pass"}>
              {failed(id, j) ? "Open" : "Passed"}
            </span>
          </div>
          <p>
            {id === 0 && j === 0
              ? issues[0]
              : j === 0
                ? hosts[id] + " hosts one critical service."
                : failed(id, j)
                  ? issues[j]
                  : rule}
          </p>
          <blockquote>{doc.split("\n")[3 + j * 2]}</blockquote>
          <small>
            {doc.split("\n")[2 + j * 2]} · {code}
          </small>
          {j === 0 && (
            <button className="link" onClick={() => open("Dependency map")}>
              See bank inventory <ArrowRight />
            </button>
          )}
        </article>
      ))}
    </>
  );
  const log = (limit = events.length) => (
    <div className="log">
      {events
        .slice(-limit)
        .reverse()
        .map(([who, what], i) => (
          <div key={i}>
            <i>
              {who === "Merlin" ? (
                <Sparkles />
              ) : who === "You" ? (
                <Check />
              ) : (
                <FileText />
              )}
            </i>
            <div>
              <b>{who}</b>
              <p>{what}</p>
            </div>
          </div>
        ))}
    </div>
  );
  return (
    <>
      <Platform
        stage={stage}
        alt={alt}
        headline={headline}
        summary={summary}
        open={open}
        show={show}
        logo={(i) => <Logo i={i} />}
        log={log(3)}
        map={<Map i={0} />}
        reset={reset}
      >
        <section className="hero">
          <Wave />
          <div className="pitch">
            <strong>
              <Sparkles /> Merlin recommendation
            </strong>
            <h2>{headline}</h2>
            <p>{summary}</p>
            <div className="actions">
              <button onClick={action}>
                {main}
                <ArrowRight />
              </button>
              {!done && (
                <button
                  className="ghost"
                  onClick={() =>
                    rev ? open("Changes") : show(0, "Dependency map")
                  }
                >
                  {rev ? "Compare revisions" : "Explore dependency"}
                  <ArrowUpRight />
                </button>
              )}
            </div>
          </div>
          <div className="money">
            <span>{alt ? "Annual premium" : "Potential annual savings"}</span>
            <b>€300,000</b>
            <span>NordicShield vs FinGuard</span>
          </div>
        </section>
        <section className="card">
          <div className="line pad">
            <h3>Bid comparison</h3>
            <button className="link" onClick={() => open("Risk policies")}>
              <ShieldCheck />4 bank policies
            </button>
          </div>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  {[
                    "Supplier",
                    "Annual bid",
                    "Cloud exposure",
                    "Audit rights",
                    "Exit support",
                    "Data residency",
                    "Review status",
                    "",
                  ].map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {suppliers.map((name, i) => (
                  <tr key={name} onClick={() => show(i)}>
                    <td>
                      <button
                        className="supplier"
                        aria-label={name + " assessment"}
                      >
                        <Logo i={i} />
                        <span>
                          {name}
                          <small>
                            {hosts[i]}
                            {!i && rev ? " · v2" : ""}
                          </small>
                        </span>
                      </button>
                    </td>
                    <td>{prices[i]}</td>
                    {policies.map(([label], j) => (
                      <td key={label}>
                        {failed(i, j) ? (
                          <CircleAlert className="bad" aria-label="Open" />
                        ) : (
                          <CircleCheck className="good" aria-label="Passed" />
                        )}
                      </td>
                    ))}
                    <td>
                      <span className={count(i) ? "warn" : "pass"}>
                        {done && i === 0 && !alt
                          ? "Escalated"
                          : alt && i === 1
                            ? "Advanced"
                            : count(i)
                              ? count(i) + " open"
                              : "Clear"}
                      </span>
                    </td>
                    <td>
                      <ChevronRight />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <div className="grid">
          <section className="card pad">
            <div className="line">
              <h3>Shared cloud exposure</h3>
              <button
                className="link"
                onClick={() => show(0, "Dependency map")}
              >
                View map <ArrowUpRight />
              </button>
            </div>
            <p>Cirrus Cloud already supports three critical services.</p>
            <Map i={0} />
          </section>
          <section className="card pad">
            <div className="line">
              <h3>Agent activity</h3>
              <button className="link" onClick={() => open("Activity log")}>
                View all <ArrowRight />
              </button>
            </div>
            {log(3)}
          </section>
        </div>
      </Platform>
      <Drawer
        opened={!!panel}
        onClose={() => open("")}
        closeOnEscape={busy < 0}
        closeOnClickOutside={busy < 0}
        withCloseButton={busy < 0}
        position="right"
        size="min(560px,100vw)"
        padding="xl"
        overlayProps={{ backgroundOpacity: 0.32, blur: 3 }}
        closeButtonProps={{ "aria-label": "Close panel" }}
        title={
          {
            Evidence: suppliers[id] + " · Offer " + (rev && !id ? "2" : "1"),
            Changes: "NordicShield · Revised offer",
            Clarification: "Review clarification",
            Decision: "Choose a path",
            FinGuard: "Advance FinGuard",
            Escalate: "Escalate NordicShield",
          }[panel] || panel
        }
      >
        <div className="sheet" key={panel}>
          {panel === "Evidence" && (
            <>
              <div className="line">
                <h3>{prices[id]} / year</h3>
                <button className="link" onClick={() => open("Proposal")}>
                  Proposal <FileText />
                </button>
              </div>
              {evidence}
              {!id && !stage && <Button onClick={action}>{main}</Button>}
            </>
          )}
          {panel === "Proposal" && (
            <>
              <pre>{doc}</pre>
              <Button variant="light" onClick={() => open("Evidence")}>
                Back to assessment
              </Button>
            </>
          )}
          {panel === "Risk policies" && (
            <>
              <p>
                Alder Bank’s internal rules for critical technology purchases.
                The bank classifies fraud detection as critical because it
                supports payment screening.
              </p>
              {policies.map(([name, code, rule]) => (
                <article key={code}>
                  <small>{code}</small>
                  <h3>{name}</h3>
                  <p>{rule}</p>
                </article>
              ))}
              <Alert>
                These fictional policies illustrate the bank’s review process.
                They do not establish regulatory compliance.
              </Alert>
            </>
          )}
          {panel === "Dependency map" && (
            <>
              <p>Bank service inventory · Frankfurt</p>
              <Map i={id} />
              <article>
                <b>{services[id].length} existing + 1 proposed</b>
                <p>
                  {!id
                    ? issues[0]
                    : "Adding fraud detection would bring the total to two services, below the bank’s escalation threshold."}
                </p>
                <small>TP-04 · Cloud concentration</small>
              </article>
              <h3>Compare hosting providers</h3>
              {suppliers.map((name, i) => (
                <button
                  key={name}
                  className={"option " + (id === i ? "selected" : "")}
                  onClick={() => pick(i)}
                >
                  <Logo i={i} />
                  {name}
                  <span className="spacer" />
                  {hosts[i]}
                </button>
              ))}
              <Button onClick={() => open("Evidence")}>
                Inspect {suppliers[id]}’s terms
              </Button>
            </>
          )}
          {panel === "Clarification" && (
            <>
              <p>
                Merlin drafted a request from the four open findings. Review it
                before releasing it to the supplier.
              </p>
              <Textarea
                label="To NordicShield · Commercial team"
                value={msg}
                onChange={(e) => edit(e.currentTarget.value)}
                autosize
                minRows={7}
                maxRows={18}
              />
              <small>Simulation only. No message will leave this demo.</small>
              <Button
                disabled={!msg.trim()}
                rightSection={<Send size={16} />}
                onClick={() => {
                  set({ ...s, sent: msg });
                  open("");
                }}
              >
                Approve and send
              </Button>
            </>
          )}
          {panel === "Reassessing offer" && (
            <>
              <h3>NordicShield · Offer 2</h3>
              <Stepper orientation="vertical" active={busy}>
                {[
                  "Received updated terms",
                  "Comparing all four clauses",
                  "Checking the bank’s cloud inventory",
                ].map((label, i) => (
                  <Stepper.Step
                    key={label}
                    label={label}
                    loading={busy === i}
                  />
                ))}
              </Stepper>
            </>
          )}
          {panel === "Changes" && (
            <>
              <Alert color="teal" title="3 of 4 findings resolved">
                Annual fee unchanged at €1,200,000. The award remains on hold.
              </Alert>
              <p>
                NordicShield accepted the contractual changes but retained
                Cirrus Cloud. Review the revised language below.
              </p>
              <Accordion multiple defaultValue={["0"]}>
                {policies.map(([name, code], i) => (
                  <Accordion.Item key={code} value={String(i)}>
                    <Accordion.Control
                      icon={
                        i ? (
                          <CircleCheck className="good" />
                        ) : (
                          <CircleAlert className="bad" />
                        )
                      }
                    >
                      {name} · {i ? "Resolved" : "Still open"}
                    </Accordion.Control>
                    <Accordion.Panel>
                      <small>Offer 1</small>
                      <blockquote>{nordic.split("\n")[3 + i * 2]}</blockquote>
                      <small>Offer 2</small>
                      <blockquote>{revised.split("\n")[3 + i * 2]}</blockquote>
                    </Accordion.Panel>
                  </Accordion.Item>
                ))}
              </Accordion>
              {!done && (
                <Button onClick={() => open("Decision")}>
                  Review decision
                </Button>
              )}
            </>
          )}
          {panel === "Decision" && (
            <>
              <p>
                The remaining risk requires a human decision. Merlin cannot
                approve an exception or award the contract.
              </p>
              <article>
                <small>Recommended · €1.20M / year</small>
                <h3>Escalate NordicShield</h3>
                <p>
                  Preserve the €300,000 opportunity. Ask the operational risk
                  committee to review failover arrangements. The award stays on
                  hold.
                </p>
                <Button onClick={() => choose("Escalate")}>
                  Prepare escalation
                </Button>
              </article>
              <article>
                <small>Alternative · €1.50M / year</small>
                <h3>Advance FinGuard</h3>
                <p>
                  Pay a 25% premium over NordicShield. All four checks passed
                  and Atlas Compute hosts only one other critical service.
                </p>
                <Button variant="light" onClick={() => choose("FinGuard")}>
                  Select FinGuard
                </Button>
              </article>
              <small>SentinelIQ costs €1.80M and still lacks exit terms.</small>
            </>
          )}
          {["Escalate", "FinGuard"].includes(panel) && (
            <>
              <p>
                {panel === "Escalate"
                  ? "To the Operational Risk Committee · NordicShield remains on hold."
                  : "To the Award Review Board · FinGuard will advance for review."}
              </p>
              <Textarea
                label="Decision rationale"
                value={note}
                onChange={(e) => reason(e.currentTarget.value)}
                autosize
                minRows={4}
              />
              <div className="actions">
                <Button variant="default" onClick={() => open("Decision")}>
                  Back
                </Button>
                <Button
                  disabled={!note.trim()}
                  onClick={() => {
                    set({ ...s, decision: panel, note });
                    open("Decision record");
                  }}
                >
                  Confirm decision
                </Button>
              </div>
            </>
          )}
          {panel === "Decision record" && (
            <>
              <Alert title={headline}>{s.note}</Alert>
              <Button
                variant="light"
                leftSection={<Download size={16} />}
                onClick={download}
              >
                Download record
              </Button>
            </>
          )}
          {["Activity log", "Decision record"].includes(panel) && (
            <>
              {log()}
              {s.sent && (
                <details>
                  <summary>Sent clarification</summary>
                  <pre>{s.sent}</pre>
                </details>
              )}
            </>
          )}
          {panel === "Restart demo" && (
            <>
              <p>
                Reset the walkthrough, local drafts and preferences, and return
                to Home?
              </p>
              <Button
                onClick={() => {
                  set(initial);
                  restart((n) => n + 1);
                  edit(draft);
                  open("");
                  window.scrollTo(0, 0);
                }}
              >
                Reset walkthrough
              </Button>
            </>
          )}
        </div>
      </Drawer>
    </>
  );
}
function Map({ i }: { i: number }) {
  return (
    <div className="map">
      <div>
        <Cloud />
        {hosts[i]}
      </div>
      <div className="branches">
        {[...services[i], "Fraud detection"].map((name, j) => {
          const Icon =
            j === services[i].length
              ? ShieldCheck
              : [CreditCard, Smartphone, Database][j];
          return (
            <div key={name}>
              <Icon />
              {name}
              {j === services[i].length && <small>Proposed</small>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(
  <MantineProvider
    forceColorScheme="light"
    theme={{
      primaryColor: "indigo",
      fontFamily: '"Inter Variable",sans-serif',
      defaultRadius: "md",
    }}
  >
    <App />
  </MantineProvider>,
);
