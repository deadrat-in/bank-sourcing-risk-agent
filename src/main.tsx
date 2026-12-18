import { useEffect, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import {
  Layers,
  LayoutDashboard,
  BriefcaseBusiness,
  Building2,
  Network,
  FileText,
  Radar,
  ListChecks,
  ScrollText,
  Settings2,
  ChevronRight,
  Bell,
  Sparkles,
  ShieldCheck,
  Cloud,
  Fingerprint,
  Triangle,
  CreditCard,
  Smartphone,
  Database,
  X,
  CircleCheck,
  CircleAlert,
  Menu,
  Landmark,
  ArrowUpRight,
  Upload,
  RotateCcw,
  Activity,
  BookOpen,
  ArrowRight,
  ScanLine,
  LockKeyhole,
} from "lucide-react";
import "@fontsource-variable/inter";
import "./style.css";

const articles: Record<string, string> = {
  "TP-04": "29 · Concentration",
  "CT-12": "30(3)(e) · Audit",
  "CT-18": "30(3)(f) · Exit",
  "DP-07": "30(2)(a)-(b) · Residency & Subcontracting",
};
type Finding = {
  title: string;
  reason: string;
  quote: string;
  citation?: string;
  policy: string;
  passed: boolean;
  request: string;
};
type Assessment = {
  summary?: string;
  supplier: string;
  revision: number;
  document: string;
  status: string;
  mode: string;
  provider: string;
  classification?: {
    tier: string;
    regime: string;
    fast_track: boolean;
    rationale: string;
  };
  findings: Finding[];
  draft: string;
  log: { message: string; time: string }[];
};
type Catalog = {
  model: boolean;
  offers: Record<string, string>;
  inventory: Record<string, string[]>;
};
const suppliers = ["NordicShield", "FinGuard", "SentinelIQ"];
const hosts = ["Cirrus Cloud", "Atlas Compute", "Nimbus Systems"];
const countries = ["Germany", "Netherlands", "Sweden"];
const icons = [ShieldCheck, Triangle, Fingerprint];
const nav = [
  "Overview",
  "Sourcing events",
  "Suppliers",
  "Dependency map",
  "Contracts",
  "Monitoring",
  "Approvals",
  "Audit trail",
  "Risk policies",
];
const symbols = [
  LayoutDashboard,
  BriefcaseBusiness,
  Building2,
  Network,
  FileText,
  Radar,
  ListChecks,
  ScrollText,
  Settings2,
];
const tabs = ["Event overview", "Risk assessment", "Activity log"];
const policy = [
  "Cloud concentration",
  "Audit rights",
  "Exit support",
  "Data residency & 4th-party",
];
function Brand({ i }: { i: number }) {
  const Icon = icons[i];
  return (
    <span className={"brand b" + i}>
      <Icon size={21} strokeWidth={2.4} />
    </span>
  );
}
function Panel({
  title,
  extra,
  children,
}: {
  title: string;
  extra?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section>
      <header>
        <h2>{title}</h2>
        {extra}
      </header>
      {children}
    </section>
  );
}
function App({ catalog }: { catalog: Catalog }) {
  const [page, P] = useState(1),
    [tab, T] = useState(0),
    [i, I] = useState(Number(localStorage.supplier || 0)),
    [cases, C] = useState<Record<string, Assessment>>({}),
    [modal, M] = useState(""),
    [busy, B] = useState(false),
    [error, E] = useState(""),
    [progress, L] = useState<string[]>([]),
    [note, N] = useState(""),
    [file, F] = useState<File>(),
    [menu, U] = useState(false),
    [roi, R] = useState<Record<string, unknown> | null>(null);
  const s = suppliers[i],
    a = cases[s],
    host = a ? a.provider : hosts[i],
    services = catalog.inventory[host] || [],
    issues = a?.findings.filter((f) => !f.passed).length;
  const review = a?.status === "Review required",
    waiting = a?.status === "Awaiting revision";
  useEffect(() => {
    suppliers.forEach(async (name) => {
      const id = localStorage[name];
      if (!id) return;
      try {
        const r = await fetch("/api/cases/" + id);
        if (r.ok) {
          const value = await r.json();
          if (localStorage[name] === id)
            C((old) => ({ ...old, [name]: value }));
        } else if (r.status === 404) localStorage.removeItem(name);
      } catch {
        E("Could not restore assessment. Reload to retry.");
      }
    });
  }, []);
  function open(value = "") {
    M(value);
    N("");
    F(undefined);
    E("");
    if (value !== "DORA Register (RoI)") R(null);
  }
  async function openRoi() {
    const id = localStorage[s];
    if (!id) return;
    open("DORA Register (RoI)");
    try {
      const res = await fetch(`/api/cases/${id}/roi`);
      if (res.ok) R(await res.json());
      else E("Could not generate DORA Register of Information.");
    } catch {
      E("Could not generate DORA Register of Information.");
    }
  }
  function go(p: number, t = 0) {
    P(p);
    T(t);
    U(false);
    open();
    window.scrollTo(0, 0);
  }
  function select(j: number) {
    I(j);
    localStorage.supplier = j;
  }
  async function run(action: string) {
    B(true);
    L([]);
    E("");
    const form = new FormData();
    form.set("supplier", s);
    form.set("action", action);
    form.set("note", note);
    if (file) form.set("file", file);
    if (action !== "start") {
      form.set("case", localStorage[s]);
      form.set("version", String(a.revision));
    }
    try {
      const r = await fetch("/api/run", { method: "POST", body: form });
      if (!r.ok) throw Error((await r.json()).detail);
      const reader = r.body!.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "",
        doneCase = false;
      while (true) {
        const chunk = await reader.read();
        if (chunk.done) break;
        buffer += chunk.value;
        const blocks = buffer.split("\n\n");
        buffer = blocks.pop()!;
        for (const block of blocks) {
          const data = JSON.parse(block.slice(6));
          if (data.message) L((old) => [...old, data.message]);
          if (data.state) {
            localStorage[s] = data.id;
            C((old) => ({ ...old, [s]: data.state }));
            doneCase = true;
            go(1, 1);
          }
        }
      }
      if (!doneCase) throw Error("Assessment interrupted. Please retry.");
    } catch (e) {
      E(String(e));
    } finally {
      B(false);
    }
  }
  const offer = () => open("Proposal");
  const start = () => open("Run risk assessment");
  const table = (
    <Panel
      title="Supplier bids"
      extra={<span className="muted">3 proposals</span>}
    >
      <div className="overflow-auto">
        <table>
          <thead>
            <tr>
              {[
                "Supplier",
                "Annual bid",
                "Primary host",
                "Risk review",
                "",
              ].map((x) => (
                <th key={x}>{x}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {suppliers.map((name, j) => {
              const c = cases[name];
              return (
                <tr
                  key={name}
                  className={i === j ? "selected" : ""}
                  onClick={() => select(j)}
                >
                  <td>
                    <button className="flexrow" aria-pressed={j === i}>
                      <i className="radio" />
                      <Brand i={j} />
                      <span>
                        {name}
                        <small>{countries[j]}</small>
                      </span>
                    </button>
                  </td>
                  <td>
                    <b>€{(1.2 + j * 0.3).toFixed(2)}M</b>
                    {j === 0 && <em>Lowest bid</em>}
                  </td>
                  <td>{c ? c.provider || "Unknown" : hosts[j]}</td>
                  <td>
                    <span
                      className={
                        "pill " + (c?.draft ? "warn" : c ? "good" : "")
                      }
                    >
                      {c?.status || "Not assessed"}
                    </span>
                  </td>
                  <td>
                    <button
                      aria-label={"Open " + name + " proposal"}
                      onClick={() => {
                        select(j);
                        offer();
                      }}
                    >
                      <FileText size={17} />
                      Proposal
                      <ArrowUpRight size={14} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Panel>
  );
  const map = (
    <Panel
      title="Cloud dependencies"
      extra={
        page === 1 ? (
          <button onClick={() => go(3)}>
            View map <ArrowUpRight size={15} />
          </button>
        ) : (
          <Network size={19} />
        )
      }
    >
      <div className="graph">
        <div className="node">
          <Brand i={i} />
          {s}
        </div>
        <svg
          viewBox="0 0 100 120"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0 60H100" />
        </svg>
        <div className="node cloud">
          <Cloud size={23} />
          {host || "Unverified"}
        </div>
        <svg
          viewBox="0 0 100 120"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {services.map((n, j) => (
            <path
              key={n}
              d={
                "M0 60 C60 60 40 " +
                (60 + (j - (services.length - 1) / 2) * 44) +
                " 100 " +
                (60 + (j - (services.length - 1) / 2) * 44)
              }
            />
          ))}
        </svg>
        <div className="services">
          {services.map((n, j) => {
            const Icon = [CreditCard, Smartphone, Database][j];
            return (
              <div key={n}>
                <Icon size={15} />
                {n}
              </div>
            );
          })}
        </div>
      </div>
      <footer>
        {services.length >= 3 ? (
          <>
            <CircleAlert size={17} />
            Shared host across 3 critical services
          </>
        ) : host ? (
          services.length + " existing critical service"
        ) : (
          "Host requires manual verification"
        )}
      </footer>
    </Panel>
  );
  const checks = (
    <Panel title="Assessment scope" extra={<BookOpen size={17} />}>
      {policy.map((p, j) => {
        const Icon = [Network, LockKeyhole, ScanLine, Database][j];
        return (
          <div className="line" key={p}>
            <Icon size={18} />
            {p}
            <small>{["TP-04", "CT-12", "CT-18", "DP-07"][j]}</small>
          </div>
        );
      })}
      <button className="link" onClick={() => go(8)}>
        View risk policies <ArrowRight size={15} />
      </button>
    </Panel>
  );
  const activity = (
    <Panel title="Agent activity" extra={a?.mode}>
      <div className="pad">
        {a?.log.map((l, k) => (
          <div className="line" key={k}>
            <CircleCheck size={17} />
            {l.message}
            <small>{new Date(l.time).toLocaleString()}</small>
          </div>
        )) || "Run an assessment to see the activity log."}
      </div>
    </Panel>
  );
  const assessment = a ? (
    <>
      <Panel
        title={a.status}
        extra={
          <span className="pill">
            {a.mode} · v{a.revision}
          </span>
        }
      >
        <div className="pad">
          <h3>
            {issues
              ? "Hold award · " + issues + (issues === 1 ? " open check" : " open checks")
              : "All four checks passed"}
          </h3>
          {a.classification && (
            <p>
              <strong>{a.classification.tier}</strong> · {a.classification.regime}
              {" — "}
              {a.classification.rationale}
            </p>
          )}
          <p>
            {s} · Demo bank policies. Thresholds are illustrative. Final award
            requires human authorization.
          </p>
          {a.summary && <blockquote>AI reviewer note · {a.summary}</blockquote>}
          <div className="actions">
            {review && (
              <>
                <button
                  className="primary"
                  onClick={() =>
                    open(issues ? "Request clarification" : "Approve review")
                  }
                >
                  {issues ? "Request clarification" : "Approve review"}
                </button>
                <button className="outline" onClick={() => open("Escalate")}>
                  Escalate
                </button>
                <button className="outline" onClick={() => open("Reject")}>
                  Reject
                </button>
              </>
            )}
            {waiting && (
              <button
                className="primary"
                onClick={() => open("Reassess proposal")}
              >
                <Upload size={16} />
                Reassess proposal
              </button>
            )}
            <button className="outline" onClick={offer}>
              View proposal
            </button>
            <button className="outline" onClick={openRoi}>
              DORA Register (RoI)
            </button>
          </div>
        </div>
      </Panel>
      {a.findings.map((f) => (
        <Panel
          key={f.title}
          title={f.title + " · " + f.policy}
          extra={
            <span className={"pill " + (f.passed ? "good" : "warn")}>
              {f.passed ? "Passed" : "Review"}
            </span>
          }
        >
          <div className="pad">
            <p>{f.reason}</p>
            {f.citation && (
              <p className="muted">
                <strong>Source:</strong> {f.citation}
              </p>
            )}
            <blockquote>{f.quote || "No matching evidence found"}</blockquote>
            {!f.passed && <b>{f.request}</b>}
            <a
              className="ref"
              target="_blank"
              rel="noreferrer"
              href="https://eur-lex.europa.eu/eli/reg/2022/2554/oj"
            >
              Related DORA Article {articles[f.policy]} ↗
            </a>
          </div>
        </Panel>
      ))}
      {activity}
    </>
  ) : (
    <Panel title={s}>
      <div className="pad">
        Select Run assessment to review this proposal against the bank’s four
        policies.
      </div>
    </Panel>
  );
  const selector = (
    <label className="selector">
      <Brand i={i} />
      <select
        aria-label="Supplier"
        value={i}
        onChange={(e) => select(+e.target.value)}
      >
        {suppliers.map((n, j) => (
          <option value={j} key={n}>
            {n}
          </option>
        ))}
      </select>
    </label>
  );
  const pages = [
    [
      "Portfolio overview",
      "Open sourcing events",
      "14",
      "Pending reviews",
      "6",
      "Tracked suppliers",
      "128",
    ],
    [],
    [],
    [],
    [],
    [
      "Watchlist",
      "Cloud exposure watch",
      "Cirrus Cloud · 3 services",
      "Contract renewal due",
      "Atlas Compute · 30 days",
      "Evidence refresh",
      "Nimbus Systems · 14 days",
    ],
    [],
    [],
    [
      "Internal risk policies",
      "TP-04 · Cloud concentration",
      "Review when three or more critical services already use a host.",
      "CT-12 · Audit rights",
      "Require unrestricted bank and regulator access.",
      "CT-18 · Exit support",
      "Require 180 days of support and full data export.",
      "DP-07 · Data residency & 4th-party",
      "Require EU/EEA processing and prior written approval for sub-processors.",
    ],
  ];
  const sample = pages[page];
  const actionMap: Record<string, string> = {
    "Run risk assessment": "start",
    "Reassess proposal": "revise",
    "Request clarification": "clarify",
    "Approve review": "approve",
    Escalate: "escalate",
    Reject: "reject",
  };
  const action = actionMap[modal],
    upload = action === "start" || action === "revise";
  return (
    <div className={menu ? "show" : ""}>
      {menu && <div className="shade" onClick={() => U(false)} />}
      <aside>
        <div className="logo">
          <Layers size={29} strokeWidth={2.5} />
          Merlin <span>Risk</span>
        </div>
        {nav.map((name, j) => {
          const Icon = symbols[j];
          return (
            <div key={name}>
              {[0, 3, 6].includes(j) && (
                <h5>
                  {j === 0
                    ? "Workspace"
                    : j === 3
                      ? "Intelligence"
                      : "Governance"}
                </h5>
              )}
              <button
                className={j === page ? "active" : ""}
                onClick={() => go(j)}
              >
                <Icon size={18} />
                {name}
              </button>
            </div>
          );
        })}
        <div className="bank">
          <Landmark size={21} />
          Aurelia Bank<small>EU</small>
        </div>
      </aside>
      <main>
        <div className="top">
          <button className="hamb" aria-label="Menu" onClick={() => U(true)}>
            <Menu />
          </button>
          <button onClick={() => go(page)}>{nav[page]}</button>
          {page === 1 && (
            <>
              <ChevronRight size={15} />
              <b>EVT-2048</b>
            </>
          )}
          <div className="grow" />
          <span className="demo">Demo workspace</span>
          <button
            aria-label="Notifications"
            onClick={() => open("Notifications")}
          >
            <Bell size={18} />
          </button>
          <span className="avatar">AM</span>
        </div>
        <article>
          {page === 1 ? (
            <>
              <div className="heading">
                <div>
                  <div className="eyebrow">
                    <span className="pill good">In evaluation</span> ICT
                    SERVICES
                  </div>
                  <h1>Fraud detection platform</h1>
                  <p>
                    Annual budget <b>€2.00M</b> <span>·</span> Service owner{" "}
                    <b>Payments</b> <span>·</span> Critical function
                  </p>
                </div>
                <button
                  className="primary"
                  onClick={() => (a && tab === 0 ? T(1) : start())}
                >
                  {a && tab !== 0 ? (
                    <RotateCcw size={16} />
                  ) : (
                    <Sparkles size={17} />
                  )}
                  {a
                    ? tab === 0
                      ? "View assessment"
                      : "New assessment"
                    : "Run assessment"}
                </button>
              </div>
              <nav>
                {tabs.map((t, j) => (
                  <button
                    key={t}
                    className={tab === j ? "current" : ""}
                    onClick={() => T(j)}
                  >
                    {t}
                  </button>
                ))}
              </nav>
              {tab === 0 ? (
                <>
                  {table}
                  <div className="columns">
                    {map}
                    {checks}
                  </div>
                </>
              ) : (
                <>
                  {selector}
                  {tab === 1 ? assessment : activity}
                </>
              )}
            </>
          ) : (
            <>
              <h1>{nav[page]}</h1>
              {sample.length > 0 && (
                <Panel
                  title={sample[0]}
                  extra={page !== 8 ? "Preview" : "Demo policy set"}
                >
                  {[1, 3, 5].map((x) => (
                    <div className="line" key={x}>
                      {sample[x]}
                      <small>{sample[x + 1]}</small>
                    </div>
                  ))}
                  <button className="link" onClick={() => open("Preview")}>
                    {page === 8 ? "Edit policies" : "Export report"}{" "}
                    <ArrowRight size={16} />
                  </button>
                </Panel>
              )}
              {page === 0 && (
                <Panel title="Active event">
                  <button className="link" onClick={() => go(1)}>
                    Fraud detection platform <ArrowRight size={15} />
                  </button>
                </Panel>
              )}
              {[2, 4].includes(page) && table}
              {[3, 6, 7].includes(page) && selector}
              {page === 3 && map}
              {page === 6 && assessment}
              {page === 7 && activity}
              <button className="outline" onClick={() => go(1)}>
                Back to sourcing event
              </button>
            </>
          )}
          {!modal && error && <p role="alert">{error}</p>}
        </article>
      </main>
      {(modal || busy) && (
        <div className="overlay">
          <section role="dialog" aria-label={modal}>
            <header>
              <h2>{busy ? "Processing" : modal}</h2>
              {!busy && (
                <button aria-label="Close" onClick={() => open()}>
                  <X size={19} />
                </button>
              )}
            </header>
            <div className="pad">
              {busy ? (
                <>
                  <Activity className="animate-pulse" />
                  {progress.map((m) => (
                    <p key={m}>{m}</p>
                  ))}
                </>
              ) : modal === "Proposal" ? (
                <>
                  <pre>{a?.document || catalog.offers[s]}</pre>
                  <button
                    className="primary"
                    onClick={() => (a ? go(1, 1) : start())}
                  >
                    {a ? "View assessment" : "Run assessment"}
                  </button>
                </>
              ) : modal === "DORA Register (RoI)" ? (
                roi ? (
                  <>
                    <p>
                      <strong>Status:</strong>{" "}
                      {roi.roi_ready
                        ? "Ready for EU Register of Information"
                        : `Blocked · ${(roi.validation_issues as string[]).length} validation issue(s)`}
                    </p>
                    <pre>{JSON.stringify(roi, null, 2)}</pre>
                    <button
                      className="primary"
                      onClick={() =>
                        navigator.clipboard?.writeText(
                          JSON.stringify(roi, null, 2),
                        )
                      }
                    >
                      Copy RoI JSON
                    </button>
                  </>
                ) : (
                  <p>Loading DORA Register of Information…</p>
                )
              ) : modal === "Notifications" ? (
                <p>
                  {
                    Object.values(cases).filter(
                      (v) => v.status === "Review required",
                    ).length
                  }{" "}
                  proposals waiting for review.
                </p>
              ) : !action ? (
                <p>
                  This action is a preview and is unavailable in the prototype.
                </p>
              ) : (
                <>
                  <h3>{s}</h3>
                  {upload ? (
                    <>
                      <p>
                        {action === "start"
                          ? "Use the sample bid or upload a replacement for policy checks. Commercial details stay fixed."
                          : i === 0
                            ? "Use the revised sample with updated audit and exit clauses or upload your own."
                            : "Upload a revised offer."}{" "}
                        Use fictional data only.{" "}
                        {catalog.model
                          ? "Model enabled. Proposal text goes to the configured provider."
                          : "Local policy rules · No external model."}
                      </p>
                      <label className="upload">
                        <Upload size={18} />
                        {file?.name || "Choose TXT or PDF · 1 MB max"}
                        <input
                          type="file"
                          accept=".txt,.pdf"
                          onChange={(e) => F(e.target.files?.[0])}
                        />
                      </label>
                      {a && action === "start" && (
                        <p>
                          This replaces the current assessment in this browser.
                        </p>
                      )}
                    </>
                  ) : (
                    <>
                      {action === "clarify" && <pre>{a.draft}</pre>}
                      <p>
                        Records a simulated decision locally. No messages are
                        sent.
                      </p>
                      <textarea
                        placeholder="Decision reason"
                        maxLength={500}
                        value={note}
                        onChange={(e) => N(e.target.value)}
                      />
                    </>
                  )}
                  <button
                    className="primary"
                    disabled={
                      upload
                        ? action === "revise" && i !== 0 && !file
                        : !note.trim()
                    }
                    onClick={() => run(action)}
                  >
                    {upload
                      ? file
                        ? "Assess file"
                        : action === "start"
                          ? "Assess sample bid"
                          : "Use revised sample"
                      : "Confirm decision"}
                  </button>
                </>
              )}
              {error && <p role="alert">{error}</p>}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
const root = createRoot(document.getElementById("root")!);
fetch("/api/catalog")
  .then((r) => r.json())
  .then((data) => root.render(<App catalog={data} />))
  .catch(() =>
    root.render(<p>Cannot load the event. Check the API server and reload.</p>),
  );
