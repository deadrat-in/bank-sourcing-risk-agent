import { useEffect, useState, type ReactNode } from "react";
import {
  Button,
  TextInput,
  NativeSelect,
  Modal,
  RingProgress,
  Badge,
  Drawer,
} from "@mantine/core";
import {
  House,
  Layers,
  Building2,
  ListChecks,
  ShieldCheck,
  Settings2,
  Bot,
  Search,
  RotateCcw,
  Landmark,
  ArrowRight,
  ChevronRight,
  Plus,
  Menu,
  Sparkles,
  Cloud,
  Laptop,
  Package,
  LockKeyhole,
  Building,
  Database,
  FileText,
  History,
  CircleDollarSign,
  ClipboardCheck,
  CircleAlert,
  BookOpen,
} from "lucide-react";
import "./platform.css";

const sections = [
  { id: "home", name: "Home", icon: House },
  { id: "events", name: "Sourcing events", icon: Layers },
  { id: "suppliers", name: "Supplier directory", icon: Building2 },
  { id: "approvals", name: "Approvals", icon: ListChecks },
  { id: "risk", name: "Risk intelligence", icon: ShieldCheck },
  { id: "agents", name: "Agent centre", icon: Bot },
  { id: "settings", name: "Settings", icon: Settings2 },
];
const firms = ["NordicShield", "FinGuard", "SentinelIQ"];
const stock = [
  [
    "2048",
    "Fraud detection platform",
    "Software",
    1200000,
    3,
    "Decision required",
    "Jay S",
    "",
  ],
  [
    "2047",
    "Cloud infrastructure renewal",
    "Cloud",
    8400000,
    4,
    "Investigating",
    "Mia Keller",
    "Two bids rely on the same data centre. Merlin is reviewing disaster recovery plans.",
  ],
  [
    "2046",
    "Employee laptops",
    "Hardware",
    640000,
    5,
    "Evaluated",
    "Leo Fischer",
    "Five offers met the device specifications. Review the recommended supplier with IT.",
  ],
  [
    "2045",
    "Office consumables",
    "Workplace",
    85000,
    6,
    "Autonomous",
    "Sara Klein",
    "Merlin is comparing catalogue prices across six approved vendors within the annual budget.",
  ],
  [
    "2044",
    "Cybersecurity monitoring",
    "Security",
    2100000,
    3,
    "Awaiting supplier",
    "Jay S",
    "The shortlisted supplier has been asked to confirm its incident reporting window.",
  ],
  [
    "2043",
    "Facilities management",
    "Workplace",
    950000,
    2,
    "Receiving bids",
    "Sara Klein",
    "Two offers received. Three invited suppliers have yet to submit their proposals.",
  ],
  [
    "2042",
    "Core banking maintenance",
    "Software",
    12000000,
    2,
    "Committee review",
    "Mia Keller",
    "Operational Risk is reviewing a proposed exception to the bank’s transition support policy.",
  ],
] as const;
const symbols = [
  ShieldCheck,
  Cloud,
  Laptop,
  Package,
  LockKeyhole,
  Building,
  Database,
];
const categories = ["Software", "Cloud", "Security", "Workplace", "Hardware"];
const colors = ["#5852d8", "#3896da", "#17a88b", "#eba34b", "#ab79ed"];
const money = (value: number) => "€" + value.toLocaleString("en-US");
const compact = (value: number) =>
  value >= 1e6 ? "€" + (value / 1e6).toFixed(2) + "M" : money(value);
const permissions = [
  "Analyse proposals",
  "Investigate dependencies",
  "Request routine documents",
  "Negotiate amendments",
  "Accept residual risk",
  "Award a contract",
];
const defaults = [
  "Autonomous",
  "Autonomous",
  "Autonomous",
  "Human approval",
  "Committee approval",
  "Human approval",
];
type Draft = { name: string; category: string; amount: number; id: string };
const fresh = { drafts: [] as Draft[], rules: defaults };
const storeKey = "merlin-platform-1";
function read() {
  try {
    return {
      ...fresh,
      ...JSON.parse(localStorage.getItem(storeKey) || "{}"),
    } as typeof fresh;
  } catch {
    return fresh;
  }
}
type Props = {
  children: ReactNode;
  stage: number;
  alt: boolean;
  headline: string;
  summary: string;
  open: (p: string) => void;
  show: (i: number, p?: string) => void;
  logo: (i: number) => ReactNode;
  log: ReactNode;
  map: ReactNode;
  reset: number;
};
function Status({ text }: { text: string }) {
  const color =
    text === "Decision required"
      ? "orange"
      : text === "Evaluated" || text === "Autonomous"
        ? "teal"
        : text.includes("review")
          ? "violet"
          : text === "Draft"
            ? "gray"
            : "blue";
  return (
    <Badge
      variant="light"
      color={color}
      radius="sm"
      fw={600}
      tt="none"
      size="lg"
      style={{ letterSpacing: 0, fontSize: 12 }}
    >
      {text}
    </Badge>
  );
}
const route = () => window.location.hash.slice(1) || "home";
export default function Platform({
  children,
  stage,
  alt,
  headline,
  summary,
  open,
  show,
  logo,
  log,
  map,
  reset,
}: Props) {
  const [path, setPath] = useState(route),
    [menu, toggle] = useState(false),
    [modal, popup] = useState(""),
    [query, search] = useState(""),
    [filter, select] = useState(""),
    [local, save] = useState(read),
    [rules, edit] = useState(local.rules),
    [saved, mark] = useState(false);
  const [page, tab] = path.split("/");
  const nav = sections.find((a) => a.id === page);
  const status = [
    "Decision required",
    "Awaiting supplier",
    "Decision required",
    alt ? "Award review" : "Committee review",
  ][stage];
  const bids = stock.map(
    ([id, name, category, amount, count, state, owner, detail], i) => ({
      id,
      name,
      category,
      amount,
      count,
      state: i ? state : status,
      owner,
      detail: i ? detail : summary,
      Icon: symbols[i],
    }),
  );
  const all = [
    ...bids,
    ...local.drafts.map((d) => ({
      ...d,
      count: 0,
      state: "Draft",
      owner: "Jay S",
      detail: "Draft saved locally. No suppliers have been invited.",
      Icon: FileText,
    })),
  ];
  const item = all.find((b) => b.id === page);
  const main = page === "2048";
  const waiting = stage === 0 || stage === 2;
  const total = bids.reduce((sum, b) => sum + b.amount, 0);
  const go = (target: string) => {
    if (route() !== target) window.history.pushState(null, "", "#" + target);
    setPath(target);
    toggle(false);
    popup("");
    search("");
    select("");
    window.scrollTo(0, 0);
  };
  useEffect(() => {
    const back = () => {
      setPath(route());
      toggle(false);
      popup("");
      open("");
      search("");
      select("");
    };
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, [open]);
  useEffect(() => {
    if (reset) {
      save(fresh);
      edit(defaults);
      mark(false);
      go("home");
    }
  }, [reset]);
  useEffect(() => {
    try {
      localStorage.setItem(storeKey, JSON.stringify(local));
    } catch {}
  }, [local]);
  useEffect(() => {
    document.title = (item?.name || nav?.name || "Home") + " · Merlin";
  }, [path, item, nav]);
  const sidebar = (
    <>
      <button className="brand" onClick={() => go("home")}>
        <svg width="32" height="32" viewBox="0 0 32 32">
          <path fill="#5246e5" d="M1 27V5l15 12L31 5v22h-7V18l-8 7-8-7v9z" />
          <path fill="#8877ff" d="M16 1l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" />
        </svg>
        Merlin
      </button>
      {sections.map(({ id, name, icon: Icon }, i) => (
        <div key={id}>
          {[0, 4, 6].includes(i) && (
            <small className="group">
              {i === 0
                ? "Workspace"
                : i === 4
                  ? "Intelligence"
                  : "Administration"}
            </small>
          )}
          <button
            aria-label={name}
            aria-current={(item ? "events" : page) === id ? "page" : undefined}
            className="navItem"
            onClick={() => go(id)}
          >
            <Icon />
            {name}
            {id === "approvals" && waiting && <b>1</b>}
          </button>
        </div>
      ))}
      <div className="spacer" />
      <div className="account">
        <span className="avatar">JS</span>
        <div>
          Jay S<small>Sourcing manager</small>
        </div>
      </div>
    </>
  );
  const create = (
    <Button
      leftSection={<Plus size={16} />}
      onClick={() => popup("New sourcing event")}
    >
      New event
    </Button>
  );
  const table = (list: typeof all) => (
    <div className="scroll">
      <table className="eventsTable">
        <thead>
          <tr>
            {[
              "Sourcing event",
              "Owner",
              "Annual value",
              "Bids",
              "Status",
              "",
            ].map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {list.map(
            ({ id, name, amount, category, owner, count, Icon, state }) => (
              <tr key={id} onClick={() => go(id)}>
                <td>
                  <button aria-label={name} className="eventLink">
                    <i
                      className="tile"
                      style={{ color: colors[categories.indexOf(category)] }}
                    >
                      <Icon />
                    </i>
                    <span>
                      {name}
                      <small>
                        RFQ-{id} · {category}
                      </small>
                    </span>
                  </button>
                </td>
                <td>{owner}</td>
                <td>{money(amount)}</td>
                <td>{count}</td>
                <td>
                  <Status text={state} />
                </td>
                <td>
                  <ChevronRight />
                </td>
              </tr>
            ),
          )}
        </tbody>
      </table>
      {!list.length && (
        <div className="pad">
          No matching events.{" "}
          <button
            className="link"
            onClick={() => {
              select("");
              search("");
            }}
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
  const matches = all.filter(
    (b) =>
      (!filter || filter === b.state) &&
      [b.name, b.category, b.owner, "RFQ-" + b.id]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const taskTitle = [
    "Approve the clarification request",
    "Awaiting NordicShield’s response",
    "Choose a supplier review path",
    headline,
  ][stage];
  const task = (
    <button className="task" onClick={() => go("2048/risk")}>
      <i className="tile">
        <Sparkles />
      </i>
      <div>
        <small>RFQ-2048 · Fraud detection platform</small>
        <h3>{taskTitle}</h3>
        <p>{summary}</p>
        <span className="textlink">
          {stage === 3 ? "View outcome" : "Open risk assessment"} <ArrowRight />
        </span>
      </div>
    </button>
  );
  const heading = (title: string, description: string, button?: ReactNode) => (
    <div className="line pageTitle">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {button}
    </div>
  );
  const directory = (
    <section className="card">
      {firms.map((firm, i) => (
        <button key={firm} className="listRow" onClick={() => show(i)}>
          {logo(i)}
          <div>
            {firm}
            <small>
              {
                [
                  "Sweden · Cirrus Cloud",
                  "Netherlands · Atlas Compute",
                  "Ireland · Nimbus Systems",
                ][i]
              }
            </small>
          </div>
          <span className="spacer" />
          <span className={i === 1 ? "pass" : "warn"}>
            {i === 1 ? "Clear" : i === 2 || stage >= 2 ? "1 open" : "4 open"}
          </span>
          <ChevronRight />
        </button>
      ))}
    </section>
  );
  const overview = (
    <>
      <div className="facts">
        {[
          ["Annual value", money(item?.amount || 0)],
          ["Category", item?.category],
          ["Event owner", item?.owner],
          ["Bids received", item?.count],
        ].map(([a, b]) => (
          <div key={a}>
            <small>{a}</small>
            <b>{b}</b>
          </div>
        ))}
      </div>
      {main ? (
        <div className="duo">
          <section className="card pad">
            <h3>Merlin recommendation</h3>
            {task}
          </section>
          <section className="card pad">
            <h3>Event activity</h3>
            {log}
          </section>
        </div>
      ) : (
        <section className="card pad">
          <h3>Event summary</h3>
          <p>{item?.detail}</p>
        </section>
      )}
    </>
  );
  const quick = (
    <button className="link" onClick={() => go("events")}>
      All events <ArrowRight />
    </button>
  );
  const stats = [
    {
      label: "Active events",
      val: bids.length,
      icon: Layers,
      target: "events",
      caption: "Across five categories",
    },
    {
      label: "Annual sourcing value",
      val: compact(total),
      icon: CircleDollarSign,
      target: "events",
      caption: "Active events only",
    },
    {
      label: "Your approvals",
      val: waiting ? 1 : 0,
      icon: ClipboardCheck,
      target: "approvals",
      caption: waiting ? "Decision required" : "All caught up",
    },
    {
      label: alt ? "Annual premium" : "Potential savings",
      val: "€300K",
      icon: Sparkles,
      target: "2048/risk",
      caption: "Fraud detection platform",
    },
  ];
  return (
    <div className="platform">
      <aside className="side">{sidebar}</aside>
      <Drawer
        opened={menu}
        onClose={() => toggle(false)}
        size={278}
        withCloseButton={false}
      >
        <div className="mobileSide">{sidebar}</div>
      </Drawer>
      <div className="shell">
        <div className="toolbar">
          <button
            className="hamburger"
            aria-label="Navigation"
            onClick={() => toggle(true)}
          >
            <Menu />
          </button>
          <span className="org">
            <Landmark />
            Alder Bank
          </span>
          <button
            className="lookup"
            aria-label="Search events"
            onClick={() => {
              search("");
              select("");
              popup("Search events");
            }}
          >
            <Search />
            <span>Search events</span>
          </button>
          <div className="spacer" />
          <span className="demo">Demo mode</span>
          <button
            title="Restart demo"
            aria-label="Restart demo"
            onClick={() => open("Restart demo")}
          >
            <RotateCcw />
          </button>
        </div>
        <main key={path}>
          {page === "home" && (
            <>
              {heading(
                "Welcome back, Jay",
                waiting
                  ? "One sourcing decision needs your attention."
                  : "Your approval queue is clear.",
                create,
              )}
              <div className="metrics">
                {stats.map(({ label, val, icon: Icon, target, caption }) => (
                  <button
                    className="metric"
                    key={label}
                    onClick={() => go(target)}
                  >
                    <span>
                      <Icon />
                      {label}
                    </span>
                    <b>{val}</b>
                    <small>{caption}</small>
                  </button>
                ))}
              </div>
              <div className="duo">
                <section className="card pad focus">
                  <div className="line">
                    <h3>
                      {waiting ? "Needs your attention" : "Latest update"}
                    </h3>
                    <Status text={status} />
                  </div>
                  {task}
                </section>
                <section className="card pad">
                  <h3>Annual value by category</h3>
                  <div className="allocation">
                    {(() => {
                      const data = categories.map((category, i) => ({
                        category,
                        color: colors[i],
                        amount: bids
                          .filter((b) => b.category === category)
                          .reduce((n, b) => n + b.amount, 0),
                      }));
                      return (
                        <>
                          <RingProgress
                            size={148}
                            thickness={17}
                            sections={data.map((d) => ({
                              color: d.color,
                              value: (d.amount / total) * 100,
                            }))}
                            label={
                              <div style={{ textAlign: "center" }}>
                                <b>{compact(total)}</b>
                                <small style={{ justifyContent: "center" }}>
                                  Total
                                </small>
                              </div>
                            }
                          />
                          <div>
                            {data.map((d) => (
                              <div key={d.category}>
                                <i style={{ background: d.color }} />
                                {d.category}
                                <b>{compact(d.amount)}</b>
                              </div>
                            ))}
                          </div>
                        </>
                      );
                    })()}
                  </div>
                </section>
              </div>
              <section className="card">
                <div className="line pad">
                  <h3>Recent sourcing events</h3>
                  {quick}
                </div>
                {table(
                  [...all.slice(bids.length).reverse(), ...bids].slice(0, 4),
                )}
              </section>
              <section className="card pad">
                <div className="line">
                  <h3>Agent activity · RFQ-2048</h3>
                  <button className="link" onClick={() => open("Activity log")}>
                    Activity log <History />
                  </button>
                </div>
                {log}
              </section>
            </>
          )}
          {page === "events" && (
            <>
              {heading(
                "Sourcing events",
                bids.length +
                  " active events · " +
                  local.drafts.length +
                  " drafts",
                create,
              )}
              <section className="card">
                <div className="line pad tools">
                  <TextInput
                    aria-label="Filter events"
                    placeholder="Search by event, ID or owner"
                    leftSection={<Search />}
                    value={query}
                    onChange={(e) => search(e.currentTarget.value)}
                  />
                  <NativeSelect
                    aria-label="Status"
                    value={filter}
                    onChange={(e) => select(e.currentTarget.value)}
                    data={[
                      { value: "", label: "All statuses" },
                      ...new Set(all.map((b) => b.state)),
                    ]}
                  />
                </div>
                {table(matches)}
              </section>
            </>
          )}
          {item && (
            <>
              <div className="pageTitle">
                <small>
                  <button className="crumb" onClick={() => go("events")}>
                    Sourcing events
                  </button>
                  <ChevronRight />
                  RFQ-{item.id}
                </small>
                <div className="line">
                  <h1>{item.name}</h1>
                  <Status text={item.state} />
                </div>
              </div>
              {main && (
                <div className="tabStrip">
                  {[
                    ["", "Overview"],
                    ["risk", "Risk assessment"],
                    ["suppliers", "Suppliers"],
                    ["docs", "Documents"],
                    ["activity", "Activity"],
                  ].map(([id, name]) => (
                    <button
                      key={id}
                      aria-current={(tab || "") === id ? "page" : undefined}
                      onClick={() => go(id ? "2048/" + id : "2048")}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              )}
              {!main || !tab ? (
                overview
              ) : tab === "risk" ? (
                children
              ) : tab === "suppliers" ? (
                directory
              ) : tab === "activity" ? (
                <section className="card pad">
                  <button className="link" onClick={() => open("Activity log")}>
                    Open full activity log <History />
                  </button>
                  {log}
                </section>
              ) : (
                <section className="card">
                  {firms.map((name, i) => (
                    <button
                      key={name}
                      className="listRow"
                      onClick={() => show(i, "Proposal")}
                    >
                      <FileText />
                      {name} · Offer {i === 0 && stage >= 2 ? 2 : 1}
                      <span className="spacer" />
                      <ChevronRight />
                    </button>
                  ))}
                  {stage >= 2 && (
                    <button className="listRow" onClick={() => open("Changes")}>
                      <History />
                      Compare NordicShield revisions
                    </button>
                  )}
                </section>
              )}
            </>
          )}
          {page === "suppliers" && (
            <>
              {heading(
                "Supplier directory",
                "Three bidders for the fraud detection platform. Select a supplier to inspect its terms.",
              )}
              {directory}
              <section className="card pad">
                <h3>Cloud dependencies</h3>
                <p>
                  Compare the providers behind these offers against the existing
                  service inventory.
                </p>
                <Button
                  mt="md"
                  variant="light"
                  onClick={() => show(0, "Dependency map")}
                >
                  Explore dependencies
                </Button>
              </section>
            </>
          )}
          {page === "approvals" && (
            <>
              {heading(
                "Approvals",
                "Your decisions and the reviews you have routed to other teams.",
              )}
              <section className="card pad">
                <h3>Assigned to you · {waiting ? 1 : 0}</h3>
                {waiting ? task : <p>No outstanding decisions.</p>}
              </section>
              <section className="card pad">
                <h3>In review</h3>
                {stage === 3 && (
                  <button
                    className="listRow"
                    onClick={() => open("Decision record")}
                  >
                    <ClipboardCheck />
                    <div>
                      Fraud detection platform
                      <small>
                        {alt
                          ? "Award Review Board"
                          : "Operational Risk Committee"}{" "}
                        · View decision record
                      </small>
                    </div>
                    <span className="spacer" />
                    <ChevronRight />
                  </button>
                )}
                <button className="listRow" onClick={() => go("2042")}>
                  <ClipboardCheck />
                  <div>
                    Core banking maintenance
                    <small>Operational Risk Committee · Exit terms</small>
                  </div>
                  <span className="spacer" />
                  <ChevronRight />
                </button>
              </section>
              {stage === 1 && (
                <section className="card pad">
                  <h3>Waiting for supplier</h3>
                  {task}
                </section>
              )}
            </>
          )}
          {page === "risk" && (
            <>
              {heading(
                "Risk intelligence",
                "Critical service dependencies and open reviews.",
                <Button
                  variant="light"
                  onClick={() => open("Risk policies")}
                  leftSection={<BookOpen />}
                >
                  Risk policies
                </Button>,
              )}
              <div className="duo">
                <section className="card pad">
                  <h3>Cirrus Cloud · Shared exposure</h3>
                  {map}
                  <Button
                    mt="md"
                    variant="light"
                    onClick={() => show(0, "Dependency map")}
                  >
                    Compare providers
                  </Button>
                </section>
                <section className="card pad">
                  <h3>Risk reviews</h3>
                  {[0, 1, 6].map((i) => (
                    <button
                      className="listRow"
                      key={i}
                      onClick={() => go(i ? bids[i].id : "2048/risk")}
                    >
                      <CircleAlert />
                      <div>
                        {bids[i].name}
                        <small>{bids[i].state}</small>
                      </div>
                      <span className="spacer" />
                      <ChevronRight />
                    </button>
                  ))}
                </section>
              </div>
            </>
          )}
          {page === "agents" && (
            <>
              {heading(
                "Agent centre",
                "Work underway across your sourcing portfolio.",
                <Button variant="light" onClick={() => go("settings")}>
                  Delegated authority
                </Button>,
              )}
              {(
                [
                  ["Sourcing risk agent", headline, "2048/risk", ShieldCheck],
                  ["Renewal agent", bids[1].detail, "2047", Cloud],
                  ["Catalogue agent", bids[3].detail, "2045", Package],
                ] as const
              ).map(([name, detail, target, Icon]) => (
                <section key={String(name)} className="card pad">
                  <div className="line">
                    <h3>{String(name)}</h3>
                    <i className="tile">
                      <Icon />
                    </i>
                  </div>
                  <p>{String(detail)}</p>
                  <Button
                    variant="subtle"
                    px={0}
                    mt="xs"
                    onClick={() => go(String(target))}
                  >
                    View event <ChevronRight />
                  </Button>
                </section>
              ))}
            </>
          )}
          {page === "settings" && (
            <>
              {heading(
                "Settings",
                "Delegated authority for sourcing agents.",
                <Button variant="light" onClick={() => open("Risk policies")}>
                  Risk policies
                </Button>,
              )}
              <section className="card pad">
                <h3>Agent permissions</h3>
                <p>
                  Configure approval thresholds for autonomous sourcing agents.
                </p>
                {permissions.map((name, i) => (
                  <div className="line permission" key={name}>
                    <b>{name}</b>
                    <NativeSelect
                      aria-label={name}
                      data={
                        i >= 4
                          ? ["Human approval", "Committee approval"]
                          : [
                              "Autonomous",
                              "Human approval",
                              "Committee approval",
                            ]
                      }
                      value={rules[i]}
                      onChange={(e) => {
                        edit(
                          rules.map((v, j) =>
                            i === j ? e.currentTarget.value : v,
                          ),
                        );
                        mark(false);
                      }}
                    />
                  </div>
                ))}
                <div className="actions">
                  <Button
                    onClick={() => {
                      save({ ...local, rules });
                      mark(true);
                    }}
                  >
                    Save preferences
                  </Button>
                  {saved && <span className="pass">Saved locally</span>}
                </div>
              </section>
            </>
          )}
          {!item && !nav && (
            <Button onClick={() => go("home")}>Back to Home</Button>
          )}
        </main>
      </div>
      <Modal
        opened={!!modal}
        title={modal}
        onClose={() => {
          popup("");
          search("");
        }}
        size={modal === "Search events" ? "xl" : "md"}
        centered
      >
        {modal === "Search events" ? (
          <>
            <TextInput
              data-autofocus
              placeholder="Search by event, ID or owner"
              value={query}
              onChange={(e) => search(e.currentTarget.value)}
            />
            {matches.map((b) => (
              <button key={b.id} className="listRow" onClick={() => go(b.id)}>
                <b.Icon />
                {b.name}
                <span className="spacer" />
                <small>RFQ-{b.id}</small>
              </button>
            ))}
            {!matches.length && <p>No matching events</p>}
          </>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget),
                id = String(2049 + local.drafts.length);
              save({
                ...local,
                drafts: [
                  ...local.drafts,
                  {
                    name: String(data.get("name")).trim(),
                    category: String(data.get("category")),
                    amount: Number(data.get("value")),
                    id,
                  },
                ],
              });
              go(id);
            }}
          >
            <TextInput
              data-autofocus
              required
              name="name"
              maxLength={70}
              pattern=".*\S.*"
              label="Event name"
            />
            <NativeSelect
              my="md"
              name="category"
              label="Category"
              data={categories}
            />
            <TextInput
              required
              type="number"
              min={1}
              max={9999999999}
              name="value"
              label="Annual value (€)"
            />
            <p className="localNote">Saved as a draft in this browser only.</p>
            <Button type="submit">Create draft</Button>
          </form>
        )}
      </Modal>
    </div>
  );
}
