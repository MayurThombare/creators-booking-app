import React, { useState, useEffect } from "react";
import {
  CalendarDays,
  Globe,
  Shield,
  Plus,
  Check,
  X,
  ArrowLeft,
  CircleDollarSign,
  TriangleAlert,
} from "lucide-react";
import { Modal, Close, read, write } from "./ui";
const days = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
const defaults = {
  hours: [
    [
      [20, 26],
      [30, 36],
    ],
    [
      [20, 26],
      [28, 36],
    ],
    [[20, 36]],
    [
      [22, 26],
      [28, 36],
    ],
    [[20, 32]],
    [[22, 28]],
    [],
  ],
  blocks: [{ start: 15, end: 18, note: "Travelling" }],
  rules: ["15 min", "24 hours", "30 days ahead"],
  zone: "Asia/Kolkata (IST)",
  prices: [1500, 800],
};
const time = (n) =>
  (Math.floor(n / 2) % 12 || 12) +
  (n % 2 ? ":30" : ":00") +
  (n >= 24 && n < 48 ? " PM" : " AM");
const range = ([a, b]) => time(a) + " – " + time(b);
const date = (n) => new Date(2026, 9, n);
const fmt = (n) =>
  date(n).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export default function Availability({
  guard,
  go,
  person,
  ready,
  saved,
  notify,
}) {
  const key = "schedule:" + person.user;
  const [base, setBase] = useState(() => read(key, defaults)),
    [config, setConfig] = useState(base),
    [modal, setModal] = useState(""),
    [tab, setTab] = useState("Availability"),
    [busy, setBusy] = useState(false),
    [copy, setCopy] = useState(-1),
    [targets, setTargets] = useState([]),
    [edit, setEdit] = useState(null);
  const { hours, blocks, rules, zone, prices } = config;
  const dirty = !same(base, config) || !!edit,
    other = tab === "Availability" ? "Pricing" : "Availability";
  const patch = (data) => setConfig({ ...config, ...data });
  const change = (i, slots) =>
    patch({ hours: hours.map((h, j) => (i === j ? slots : h)) });
  function leave(p) {
    if (!p) return;
    if (["Pricing", "Availability"].includes(p)) setTab(p);
    else go(p);
  }
  function navigate(p) {
    if (busy) return;
    setCopy(-1);
    if (dirty) setModal(p);
    else leave(p);
  }
  useEffect(() => {
    guard.current = navigate;
    const warn = (e) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => {
      guard.current = null;
      window.removeEventListener("beforeunload", warn);
    };
  });
  const invalid =
    edit &&
    (edit.a >= edit.b ||
      hours[edit.i].some(
        ([a, b], j) => edit.j !== j && edit.a < b && edit.b > a,
      ));
  const withEdit = () =>
    edit
      ? {
          ...config,
          hours: hours.map((h, i) =>
            i === edit.i
              ? [...h.filter((_, j) => j !== edit.j), [edit.a, edit.b]].sort(
                  (a, b) => a[0] - b[0],
                )
              : h,
          ),
        }
      : config;
  function save(dest) {
    if (busy || invalid || prices.some((p) => p < 1)) return;
    const next = withEdit();
    setBusy(true);
    setModal("");
    setEdit(null);
    setConfig(next);
    setTimeout(() => {
      setBase(next);
      setBusy(false);
      saved();
      let ok = write(key, next);
      notify(
        ok
          ? tab + " saved · Your booked calls stay as they are"
          : "Saved for this session only",
      );
      leave(dest);
    }, 650);
  }
  const link = "creator.link/" + person.user;
  return (
    <>
      <button
        className="mb-5"
        onClick={() => navigate(ready ? "calls" : "intro")}
      >
        <ArrowLeft />
        Bookings
      </button>
      <header className="row flex-wrap">
        <div className="mr-auto">
          <h1>Availability & pricing</h1>
          <p>Set when people can book you, and what your calls cost.</p>
        </div>
        <div className="btn">
          <Globe />
          <select
            aria-label="Time zone"
            value={zone}
            onChange={(e) => patch({ zone: e.target.value })}
          >
            {[
              "Asia/Kolkata (IST)",
              "UTC",
              "Europe/London",
              "America/New_York",
            ].map((z) => (
              <option key={z}>{z}</option>
            ))}
          </select>
        </div>
        <button
          className="dark"
          disabled={
            busy || (!dirty && ready) || invalid || prices.some((p) => p < 1)
          }
          onClick={() => save()}
        >
          {busy ? "Saving…" : "Save " + tab.toLowerCase()}
        </button>
      </header>
      <div className="tabs">
        {["Availability", "Pricing"].map((v, i) => (
          <button
            className={tab === v ? "dark" : ""}
            key={v}
            onClick={() => tab !== v && navigate(v)}
          >
            {i ? <CircleDollarSign /> : <CalendarDays />}
            {v}
          </button>
        ))}
      </div>
      <fieldset disabled={busy}>
        {tab === "Pricing" ? (
          <section className="panel max-w-xl">
            <h3>Call pricing</h3>
            {["Video · 30 min", "Voice · 15 min"].map((v, i) => (
              <label key={v}>
                {v} (₹)
                <input
                  type="number"
                  min="1"
                  value={prices[i]}
                  onChange={(e) =>
                    patch({
                      prices: prices.map((n, j) =>
                        i === j ? e.target.value : n,
                      ),
                    })
                  }
                />
              </label>
            ))}
            {prices.some((n) => n < 1) && (
              <p role="alert">Enter a positive price.</p>
            )}
          </section>
        ) : (
          <div className="columns schedule">
            <section className="panel self-start">
              <h3>Weekly hours</h3>
              <p className="mb-4">
                Set when you’re free. Fans and brands book from these hours —
                you approve every request. Brand calls follow your AI agent’s
                hours while it’s on.
              </p>
              {hours.map((slots, i) => (
                <div key={i} className="hours relative">
                  <label className="row">
                    <input
                      type="checkbox"
                      checked={!!slots.length}
                      onChange={() => {
                        setEdit(null);
                        change(i, slots.length ? [] : [[20, 36]]);
                      }}
                    />
                    {days[i]}
                  </label>
                  <div className="flex gap-2 flex-wrap items-center">
                    {!slots.length && <p>Unavailable</p>}
                    {slots.map(([a, b], j) => (
                      <button
                        className="btn"
                        key={j}
                        onClick={() => setEdit({ i, j, a, b })}
                      >
                        {range([a, b])}
                      </button>
                    ))}
                    {slots.length > 0 && edit?.i !== i && (
                      <button
                        className="btn"
                        aria-label={"Add hours " + days[i]}
                        onClick={() => {
                          let a = Math.min(46, slots.at(-1)[1] + 2);
                          setEdit({ i, j: -1, a, b: Math.min(48, a + 4) });
                        }}
                      >
                        <Plus />
                      </button>
                    )}
                    {edit?.i === i && (
                      <div className="flex items-center gap-1 flex-wrap w-full">
                        {["a", "b"].map((k, n) => (
                          <select
                            key={k}
                            aria-label={n ? "End time" : "Start time"}
                            className="btn"
                            value={edit[k]}
                            onChange={(e) =>
                              setEdit({ ...edit, [k]: +e.target.value })
                            }
                          >
                            {Array.from({ length: 48 }, (_, t) => (
                              <option value={t + n} key={t}>
                                {time(t + n)}
                              </option>
                            ))}
                          </select>
                        ))}
                        <button
                          className="dark"
                          aria-label="Apply hours"
                          disabled={invalid}
                          onClick={() => {
                            setConfig(withEdit());
                            setEdit(null);
                          }}
                        >
                          <Check />
                        </button>
                        <button
                          aria-label="Cancel edit"
                          onClick={() => setEdit(null)}
                        >
                          <X />
                        </button>
                        {edit.j >= 0 && (
                          <button
                            onClick={() => {
                              change(
                                i,
                                slots.filter((_, j) => j !== edit.j),
                              );
                              setEdit(null);
                            }}
                          >
                            Remove
                          </button>
                        )}
                        {invalid && (
                          <p role="alert">
                            Choose a later end time and avoid overlaps.
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                  <button
                    disabled={!slots.length || !!edit}
                    onClick={() => {
                      setCopy(copy === i ? -1 : i);
                      setTargets([]);
                    }}
                  >
                    Copy
                  </button>
                  {copy === i && (
                    <div className="popover right-0 top-full">
                      <b>Copy {days[i]}’s hours to</b>
                      <p>{slots.map(range).join(", ")}</p>
                      {days.map(
                        (d, j) =>
                          j !== i && (
                            <label className="row" key={d}>
                              <input
                                type="checkbox"
                                disabled={same(slots, hours[j])}
                                checked={targets.includes(j)}
                                onChange={(e) =>
                                  setTargets(
                                    e.target.checked
                                      ? [...targets, j]
                                      : targets.filter((t) => t !== j),
                                  )
                                }
                              />
                              {d}
                              {same(slots, hours[j]) && (
                                <p className="ml-auto">Same hours</p>
                              )}
                            </label>
                          ),
                      )}
                      <p>Replaces the hours on the days you pick.</p>
                      <footer>
                        <button onClick={() => setCopy(-1)}>Cancel</button>
                        <button
                          className="dark"
                          disabled={!targets.length}
                          onClick={() => {
                            patch({
                              hours: hours.map((h, j) =>
                                targets.includes(j) ? slots : h,
                              ),
                            });
                            setCopy(-1);
                          }}
                        >
                          Copy to{" "}
                          {targets.length === 1
                            ? days[targets[0]]
                            : targets.length + " days"}
                        </button>
                      </footer>
                    </div>
                  )}
                </div>
              ))}
              <div className="strip text-xs mt-4">
                <Shield />
                　Changes to your hours only apply to new bookings — calls
                already booked won’t change. Every request needs your approval,
                and unanswered requests expire after 48h or 2h before the call.
              </div>
            </section>
            <div className="rail">
              <section className="panel">
                <h3>Unavailable days</h3>
                <p>
                  No one can book you on these days. If your AI agent is on, it
                  still takes brand calls.
                </p>
                {blocks.map(({ start, end, note }, i) => (
                  <div className="strip row my-3" key={start}>
                    <center>
                      <small>
                        {date(start)
                          .toLocaleString("en", { month: "short" })
                          .toUpperCase()}
                      </small>
                      <br />
                      <b>
                        {date(start).getDate()}
                        {end !== start ? "–" + date(end).getDate() : ""}
                      </b>
                    </center>
                    <div>
                      <b>{note || "Unavailable"}</b>
                      <p>Unavailable all day</p>
                    </div>
                    <button
                      aria-label="Remove dates"
                      className="ml-auto"
                      onClick={() =>
                        patch({ blocks: blocks.filter((_, j) => i !== j) })
                      }
                    >
                      <X />
                    </button>
                  </div>
                ))}
                <button
                  className="btn w-full"
                  onClick={() => setModal("calendar")}
                >
                  Add unavailable days
                </button>
              </section>
              <section className="panel">
                <h3>Booking rules</h3>
                <p>Recommended settings — most creators keep these.</p>
                {[
                  "Break between calls",
                  "Notice before a booking",
                  "Book up to",
                ].map((v, i) => (
                  <label className="row between" key={v}>
                    {v}
                    <select
                      className="strip"
                      value={rules[i]}
                      onChange={(e) =>
                        patch({
                          rules: rules.map((r, j) =>
                            i === j ? e.target.value : r,
                          ),
                        })
                      }
                    >
                      {[
                        ["0 min", "15 min", "30 min", "60 min"],
                        ["2 hours", "12 hours", "24 hours", "48 hours"],
                        [
                          "7 days ahead",
                          "14 days ahead",
                          "30 days ahead",
                          "60 days ahead",
                        ],
                      ][i].map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </label>
                ))}
                <button
                  className="mt-4"
                  onClick={() => patch({ rules: defaults.rules })}
                >
                  Reset to recommended
                </button>
              </section>
              {!ready && (
                <section className="panel">
                  <h3>Barter collaborations</h3>
                  <p>
                    Whether brands can offer you a product exchange deal instead
                    of a paid call.
                  </p>
                  <b>● Available to you — under 10,000 Instagram followers</b>
                </section>
              )}
            </div>
          </div>
        )}
      </fieldset>
      <div className="link row">
        <Globe />
        <div>
          <small>Your booking page</small>
          <br />
          {link}
        </div>
        <button
          className="btn"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText("https://" + link);
              notify("Link copied");
            } catch {
              notify(link);
            }
          }}
        >
          Copy
        </button>
        <button className="dark" onClick={() => navigate("preview")}>
          ↗　Open
        </button>
      </div>
      {modal === "calendar" ? (
        <Calendar
          blocks={blocks}
          close={() => setModal("")}
          add={(v) => {
            patch({ blocks: [...blocks, v] });
            setModal("");
          }}
        />
      ) : (
        modal && (
          <Modal width={440} close={() => setModal("")}>
            <h2>Save changes to {tab.toLowerCase()}?</h2>
            <p className="my-4">
              You changed your{" "}
              {tab === "Availability" ? "weekly hours" : "prices"}.{" "}
              {modal === other
                ? "Save them before you switch to " +
                  other +
                  ", or they’ll be lost."
                : "If you leave now, these changes won’t be saved."}
            </p>
            <div className="split">
              <button
                className="btn"
                onClick={() => {
                  setConfig(base);
                  setEdit(null);
                  setModal("");
                  leave(modal);
                }}
              >
                Discard
              </button>
              <button
                className="dark"
                disabled={invalid || prices.some((p) => p < 1)}
                onClick={() => save(modal)}
              >
                {modal === other
                  ? "Save " + tab.toLowerCase()
                  : "Save and leave"}
              </button>
            </div>
            <button className="w-full mt-4" onClick={() => setModal("")}>
              {modal === other ? "Stay on " + tab : "Keep editing"}
            </button>
          </Modal>
        )
      )}
    </>
  );
}
function Calendar({ blocks, close, add }) {
  const [month, setMonth] = useState(0),
    [start, setStart] = useState(null),
    [finish, setFinish] = useState(null),
    [note, setNote] = useState("");
  const end = finish || start,
    first =
      Math.round(
        (Date.UTC(2026, 9 + month, 1) - Date.UTC(2026, 9, 1)) / 86400000,
      ) + 1;
  const hits = [
    [21, "Ananya Rao", "6:00 PM · Voice"],
    [22, "Mamaearth", "2:00 PM · Video"],
  ].filter(([n]) => n >= start && n <= end);
  const blocked = (a, b) => blocks.some((v) => a <= v.end && b >= v.start);
  return (
    <Modal close={close}>
      <Close onClick={close} />
      <h2>Add unavailable days</h2>
      <p>
        Pick the days you’re not available. No one can book you on these days.
      </p>
      <div className="panel calendar my-4">
        <div className="row between">
          <button disabled={!month} onClick={() => setMonth(month - 1)}>
            ‹
          </button>
          <b>
            {date(first).toLocaleString("en", {
              month: "long",
              year: "numeric",
            })}
          </b>
          <button onClick={() => setMonth(month + 1)}>›</button>
        </div>
        <div className="grid grid-cols-7 text-center">
          {"Mo Tu We Th Fr Sa Su".split(" ").map((d) => (
            <small key={d}>{d}</small>
          ))}
          {Array.from(
            { length: new Date(2026, 10 + month, 0).getDate() },
            (_, i) => {
              let n = first + i;
              return (
                <button
                  key={n}
                  style={{
                    gridColumnStart: i
                      ? undefined
                      : 1 + ((date(n).getDay() + 6) % 7),
                  }}
                  disabled={n < 12 || blocked(n, n)}
                  className={
                    n === start || n === end
                      ? "dark"
                      : n > start && n < end
                        ? "bg-zinc-200"
                        : ""
                  }
                  onClick={() => {
                    if (!start || finish || n < start) {
                      setStart(n);
                      setFinish(null);
                    } else setFinish(n);
                  }}
                >
                  {i + 1}
                </button>
              );
            },
          )}
        </div>
        {blocks.map((b) => (
          <p key={b.start}>
            {fmt(b.start)} – {fmt(b.end)} is already unavailable (
            {b.note || "blocked"}).
          </p>
        ))}
      </div>
      {start && (
        <div className="strip">
          <CalendarDays />　{fmt(start)} – {fmt(end)} · {end - start + 1} day(s)
          unavailable
        </div>
      )}
      {start && blocked(start, end) && (
        <p role="alert">These dates overlap an unavailable day.</p>
      )}
      <label>
        Note for yourself (optional)
        <input value={note} onChange={(e) => setNote(e.target.value)} />
      </label>
      {!!hits.length && (
        <section className="warning">
          <TriangleAlert />　{hits.length} booked call(s) fall on these days
          {hits.map(([n, name, t]) => (
            <p key={n}>
              <b>{name}</b>　{fmt(n)} · {t}
            </p>
          ))}
          These calls stay booked. If you can’t make one, cancel it from
          Upcoming — they’ll get your booking link to pick another time.
        </section>
      )}
      <footer>
        <button className="btn" onClick={close}>
          Cancel
        </button>
        <button
          className="dark"
          disabled={!start || blocked(start, end)}
          onClick={() => add({ start, end, note })}
        >
          Add unavailable days
        </button>
      </footer>
    </Modal>
  );
}
