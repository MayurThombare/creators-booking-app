import React, { useState } from "react";
import {
  CalendarDays,
  Radio,
  Video,
  Phone,
  Wallet,
  TrendingUp,
  Clock,
  Sparkles,
  Ellipsis,
} from "lucide-react";
import { Modal, Close, Avatar } from "./ui";
const records = [
  [
    "Priya Sharma",
    8,
    "Thu",
    "4:00 – 4:30 PM",
    false,
    "@priya.wellness",
    "First-time booking",
    22,
    "Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit.",
  ],
  [
    "Rohan Mehta",
    9,
    "Fri",
    "11:00 – 11:15 AM",
    true,
    "@rohan.lifts",
    "Booked 2 calls before",
    40,
    "Quick fitness Q&A, following up on your last reel.",
  ],
  ["Kabir Singh", 5, "Today", "4:00 – 4:30 PM"],
  ["Ananya Rao", 7, "Wed", "6:00 – 6:15 PM", true],
  ["Meera Iyer", 10, "Sat", "12:00 – 12:30 PM"],
].map(([name, day, week, time, voice, handle, history, hours, message], i) => ({
  name,
  first: name.split(" ")[0],
  day,
  week,
  time,
  handle,
  history,
  hours,
  message,
  type: voice ? "Voice" : "Video",
  Icon: voice ? Phone : Video,
  length: voice ? "15 min" : "30 min",
  price: voice ? "₹800" : "₹1,500",
  date: week + ", Oct " + day + " · " + time,
  conflict: i === 0,
  next: i === 2,
}));
const conflict =
  "1 other request for this time · the first one you accept gets the slot";
export default function Calls({ calls, setCalls, notify, edit, phase, join }) {
  const [modal, setModal] = useState(""),
    [item, setItem] = useState(null),
    [more, setMore] = useState("");
  const requests = records.filter((r) => r.hours && !calls[r.name]);
  const upcoming = records
    .filter(
      (r) =>
        calls[r.name]?.status === "accepted" || (!r.hours && !calls[r.name]),
    )
    .sort((a, b) => a.day - b.day);
  const next = upcoming[0],
    open = phase && next?.next,
    live = open && phase === 2;
  function show(type, r) {
    setMore("");
    setItem(r);
    setModal(type);
  }
  function close() {
    setModal("");
  }
  function update(list, status, data = {}) {
    const r = list[0];
    setCalls({
      ...calls,
      ...Object.fromEntries(list.map((x) => [x.name, { status, ...data }])),
    });
    close();
    notify(
      status === "declined"
        ? "Request declined · " + r.first + " is refunded " + r.price
        : status === "accepted"
          ? "Call with " + r.first + " accepted"
          : "Cancelled " + list.length + " call(s)",
      () => setCalls(calls),
    );
  }
  function actions(r) {
    return (
      <div className="row ml-auto">
        <button className="btn" onClick={() => show("decline", r)}>
          Decline
        </button>
        <button className="dark" onClick={() => update([r], "accepted")}>
          Accept
        </button>
      </div>
    );
  }
  return (
    <>
      <header className="row between flex-wrap">
        <div>
          <h1>Bookings</h1>
          <p>
            Manage 1:1 call requests from fans and brands, and your upcoming
            calls.
          </p>
        </div>
        <button className="btn" onClick={edit}>
          <CalendarDays />
          Manage availability & Pricing
        </button>
      </header>
      <div className="stats">
        {["live streams", "video calls", "audio calls", "bookings"].map((t) => (
          <div className="panel" key={t}>
            <div>
              <Radio /> Total {t}
              <h2>1,000</h2>
            </div>
            <p>
              <TrendingUp /> <b>+12</b> from last week
            </p>
          </div>
        ))}
      </div>
      <div className="columns">
        <div>
          <div className="text-right">
            <button onClick={() => show("past")}>Past calls ›</button>
          </div>
          <div className="caption row between">
            <small>Needs your response　{requests.length}</small>
            <p className="hidden md:block">
              Unanswered requests expire after 48h, or 2h before the call
            </p>
          </div>
          {requests.map((r) => (
            <article
              key={r.name}
              className={
                "panel request " + (item === r && modal ? "selected" : "")
              }
            >
              <div className="row items-start">
                <Avatar name={r.name} />
                <div>
                  <b>{r.name}</b>　
                  <small>
                    <r.Icon /> {r.type} · {r.length}
                  </small>
                  <p>
                    {r.handle} · {r.history}
                  </p>
                </div>
                <div className="ml-auto text-right">
                  <b>{r.price}</b>
                  <div className="badge">
                    <Clock /> Respond in {r.hours}h
                  </div>
                </div>
              </div>
              <div className="my-3">
                <CalendarDays />　{r.date}
              </div>
              {r.conflict ? (
                <small className="bg-gray-50 p-1">
                  <Clock />　{conflict}
                </small>
              ) : (
                calls["Priya Sharma"] && <p>“{r.message}”</p>
              )}
              <div className="row mt-4">
                <button onClick={() => show("details", r)}>
                  View details　›
                </button>
                {actions(r)}
              </div>
            </article>
          ))}
          {!requests.length && <p className="panel">You’re all caught up.</p>}
          <div className="caption">
            <small>Upcoming　{upcoming.length}</small>
          </div>
          {upcoming.length > 0 ? (
            <>
              <div className="panel list">
                {upcoming.map((r) => (
                  <div className="call row relative" key={r.name}>
                    <div className={"day " + (r.next ? "today" : "")}>
                      {r.week.toUpperCase()}
                      <h2>{r.day}</h2>
                    </div>
                    <Avatar name={r.name} />
                    <div>
                      <b>{r.name}</b>
                      <p>
                        <r.Icon />　{r.time} · {r.type} · {r.length} · {r.price}
                      </p>
                    </div>
                    <div className="ml-auto">
                      {r.next ? (
                        open ? (
                          <button
                            className={live ? "red" : "dark"}
                            onClick={join}
                          >
                            <Video /> {live ? "Join now" : "Join"}
                          </button>
                        ) : (
                          <small>
                            <Clock />
                            　Starts in 2h 15m
                          </small>
                        )
                      ) : (
                        <button
                          className="btn"
                          onClick={() => show("details", r)}
                        >
                          Details
                        </button>
                      )}
                    </div>
                    <button
                      aria-label={"More " + r.name}
                      onClick={() => setMore(more === r.name ? "" : r.name)}
                    >
                      <Ellipsis />
                    </button>
                    {more === r.name && (
                      <div className="popover right-3 top-14 grid gap-3">
                        <button onClick={() => show("details", r)}>
                          View details
                        </button>
                        <button onClick={() => show("cancel", r)}>
                          Cancel call
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <center className="my-12">
                <button className="red" onClick={() => show("all")}>
                  Cancel all upcoming calls
                </button>
              </center>
            </>
          ) : (
            <p>No upcoming calls.</p>
          )}
        </div>
        <div className="rail">
          {Object.values(calls).some((v) => v.status === "declined") && (
            <>
              <div className="split">
                <div className="panel">
                  Needs your response<h1>0{requests.length + 2}</h1>
                  <p>{requests.length} from fans · 2 from brands</p>
                </div>
                <div className="panel">
                  Upcoming this week<h1>0{upcoming.length + 2}</h1>
                  <p>Including brand calls</p>
                </div>
              </div>
              <div className="panel">
                Earned from calls · Oct<h1>₹24,300</h1>
                <p>+18% vs September</p>
              </div>
            </>
          )}
          {next && (
            <div className="panel next">
              <div className="row between">
                <small>{live ? "Live now" : "Next call"}</small>
                <small>
                  {next.next
                    ? live
                      ? "Started 2 min ago"
                      : open
                        ? "in 10 min"
                        : "in 2h 15m"
                    : "Oct " + next.day}
                </small>
              </div>
              <div className="row my-4">
                <Avatar name={next.name} />
                <div>
                  <b>{next.name}</b>
                  <p>
                    {next.week} · {next.time.split(" –")[0]}{" "}
                    {next.time.slice(-2)} · {next.type} · {next.length}
                  </p>
                </div>
              </div>
              <button
                className={"w-full " + (live ? "red" : "btn")}
                disabled={!open}
                onClick={join}
              >
                {open
                  ? live
                    ? "Join now"
                    : "Join call"
                  : next.next
                    ? "Opens at 3:50 PM"
                    : "Not open yet"}
              </button>
              <p className="mt-3 text-xs">
                {live
                  ? "Kabir is waiting for you."
                  : "You can join 10 minutes before the call."}
              </p>
            </div>
          )}
          <button
            className="panel row text-left w-full"
            onClick={() => show("brands")}
          >
            <Sparkles />
            Your AI agent spoke with 2 brands — Zomato and Lenskart{" "}
            <b className="ml-auto whitespace-nowrap">View all　›</b>
          </button>
        </div>
      </div>
      {modal === "details" && (
        <Modal width={500} kind="drawer" close={close}>
          <Close onClick={close} />
          <div className="row border-b border-gray-200 pb-5">
            <Avatar name={item.name} />
            <div>
              <h2>{item.name}</h2>
              {item.handle && (
                <>
                  <p>{item.handle} · Fan since Aug 2026</p>
                  <small>{item.history}</small>　
                  {!calls[item.name] && (
                    <span className="badge">Respond in {item.hours}h</span>
                  )}
                </>
              )}
            </div>
          </div>
          {[
            [item.Icon, "Call", item.type + " call · " + item.length],
            [
              CalendarDays,
              "When",
              item.date + " IST",
              item.conflict && conflict,
            ],
            [
              Wallet,
              "Payment",
              item.price + " paid",
              !calls[item.name] && item.hours
                ? "Held safely until you accept. Refunded to " +
                  item.first +
                  " automatically if you decline."
                : "Confirmed",
            ],
          ].map(([Icon, label, value, hint]) => (
            <div key={label} className="row my-5">
              <Icon />
              <div>
                <p>{label}</p>
                <b>{value}</b>
                <p>{hint}</p>
              </div>
            </div>
          ))}
          {item.message && (
            <div className="strip">
              <p>Message from {item.first}</p>“{item.message}”
            </div>
          )}
          <footer>
            {requests.includes(item) ? (
              actions(item)
            ) : (
              <button className="btn" onClick={() => show("cancel", item)}>
                Cancel call
              </button>
            )}
          </footer>
        </Modal>
      )}
      {modal === "decline" && (
        <Decline
          r={item}
          close={close}
          confirm={(data) => update([item], "declined", data)}
        />
      )}
      {["cancel", "all"].includes(modal) && (
        <Modal close={close}>
          <h2>Cancel {item ? item.name + "’s call" : "all upcoming calls"}?</h2>
          <p>Cancelled slots will reopen.</p>
          <footer>
            <button className="btn" onClick={close}>
              Keep bookings
            </button>
            <button
              className="red"
              onClick={() => update(item ? [item] : upcoming, "cancelled")}
            >
              Confirm cancellation
            </button>
          </footer>
        </Modal>
      )}
      {["past", "brands"].includes(modal) && (
        <Modal close={close}>
          <Close onClick={close} />
          <h2>{modal === "past" ? "Past calls" : "Brand conversations"}</h2>
          {(modal === "past"
            ? [
                "Ananya Rao · Sep 28 · Completed",
                ...Object.entries(calls)
                  .filter(([, v]) => v.status !== "accepted")
                  .map(([k, v]) =>
                    [
                      k,
                      v.status,
                      v.reason,
                      v.note,
                      v.link && "Booking link included",
                    ]
                      .filter(Boolean)
                      .join(" · "),
                  ),
              ]
            : ["Zomato · Budget discussed", "Lenskart · Awaiting timeline"]
          ).map((t) => (
            <p className="strip mt-3" key={t}>
              {t}
            </p>
          ))}
        </Modal>
      )}
    </>
  );
}
function Decline({ r, close, confirm }) {
  const reasons = [
    "I’m not available then",
    "Not something I offer",
    "Fully booked this week",
    "Other",
  ];
  const [reason, setReason] = useState(reasons[0]),
    [note, setNote] = useState(""),
    [link, setLink] = useState(true);
  return (
    <Modal close={close}>
      <Close onClick={close} />
      <h2>Decline {r.first}’s request?</h2>
      <p>
        {r.date} · {r.type} · {r.length} · {r.price}
      </p>
      <h4 className="mt-5">Reason</h4>
      <div className="flex gap-2 flex-wrap my-2">
        {reasons.map((t) => (
          <button
            key={t}
            className={"pill " + (t === reason ? "dark" : "btn")}
            onClick={() => setReason(t)}
          >
            {t}
          </button>
        ))}
      </div>
      <label>
        Message for {r.first} (optional)
        <p>{r.first} will see this. A short note on why helps.</p>
        <textarea
          maxLength={300}
          placeholder={
            "e.g. “So sorry " +
            r.first +
            ", I’m travelling that day — would love to chat another time!”"
          }
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </label>
      <p className="text-right text-xs">{note.length} / 300</p>
      <label className="row">
        <input type="checkbox" checked={link} onChange={() => setLink(!link)} />
        Send my booking link so {r.first} can pick another time
      </label>
      <p className="ml-7">They’ll see your open times for the next 30 days.</p>
      <div className="strip mt-4 text-xs">
        <Wallet />　{r.first} gets {r.price} back automatically. The slot opens
        up for others.
      </div>
      <footer>
        <button className="btn" onClick={close}>
          Cancel
        </button>
        <button className="red" onClick={() => confirm({ reason, note, link })}>
          Decline request
        </button>
      </footer>
    </Modal>
  );
}
