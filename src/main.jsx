import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Home,
  CalendarDays,
  MessageCircleMore,
  ChartColumn,
  Handshake,
  Zap,
  Images,
  Wallet,
  BookOpen,
  ChevronRight,
  ChevronsUpDown,
  ArrowUpRight,
  Menu,
  Video,
  X,
} from "lucide-react";
import Auth from "./Auth";
import Availability from "./Availability";
import Calls from "./Calls";
import { Modal, Avatar, Close, read, write } from "./ui";
import "@fontsource-variable/geist/index.css";
import "@fontsource-variable/figtree/index.css";
import "@fontsource-variable/dm-sans/index.css";
import "@fontsource-variable/urbanist/index.css";
import "./styles.css";
const navigation = [
  ["Overview"],
  ["Home", Home, "home"],
  ["Bookings", CalendarDays, "calls"],
  ["Messages", MessageCircleMore],
  ["Analytics", ChartColumn],
  ["Main"],
  ["Brands & Work", Handshake],
  ["DM Automation", Zap],
  ["Scheduling Posts", Images],
  ["More"],
  ["Wallet & Earnings", Wallet],
  ["Learn & Earn", BookOpen],
];
function App() {
  const [person, setPerson] = useState(null),
    [page, go] = useState("login"),
    [menu, setMenu] = useState(false),
    [account, setAccount] = useState(false),
    [toast, setToast] = useState(null),
    [phase, setPhase] = useState(0),
    [notice, setNotice] = useState(false),
    [room, setRoom] = useState(false),
    [calls, setCalls] = useState({}),
    [ready, setReady] = useState(true);
  const guard = useRef(),
    timer = useRef(),
    snooze = useRef();
  const nav = (p) => {
    setMenu(false);
    setAccount(false);
    if (guard.current) guard.current(p);
    else go(p);
  };
  function notify(text, undo) {
    clearTimeout(timer.current);
    setToast({ text, undo });
    timer.current = setTimeout(() => setToast(null), 4500);
  }
  function simulate(n) {
    clearTimeout(snooze.current);
    setPhase(n);
    setNotice(n > 0);
    setAccount(false);
  }
  if (page === "login")
    return (
      <Auth
        enter={(p) => {
          setPerson(p || { first: "Aanya", last: "Kapoor", user: "aanya" });
          go(p ? "preview" : "calls");
          setReady(!p);
          setCalls({});
          simulate(0);
          setToast(null);
        }}
      />
    );
  const bookings = ready ? "calls" : "intro";
  if (page === "preview")
    return <Preview person={person} done={() => go(bookings)} />;
  const available = page === "hours";
  return (
    <div className="app">
      <button className="mobile" onClick={() => setMenu(!menu)}>
        <Menu /> Creators.app
      </button>
      <aside className={menu ? "opened" : ""}>
        <b className="row">
          <i />
          Creators.app
        </b>
        <small>Your website</small>
        <button className="tile row" onClick={() => nav("preview")}>
          <Avatar name={person.first} photo={person.photo} />
          <span className="truncate">creators.app/{person.user}</span>
          <ChevronRight className="ml-auto" />
        </button>
        {navigation.map(([label, Icon, p]) =>
          Icon ? (
            <button
              key={label}
              className={
                "nav " +
                ((p === "calls" && page !== "home") || page === p
                  ? "active"
                  : "")
              }
              onClick={() =>
                p
                  ? nav(p === "calls" ? bookings : p)
                  : notify(label + " is outside this demo")
              }
            >
              <Icon />
              {label}
              {label === "Brands & Work" && <em>3</em>}
            </button>
          ) : (
            <small key={label}>{label}</small>
          ),
        )}
        <div className="mt-auto relative pt-5">
          {account && (
            <div className="popover grid gap-3 bottom-full left-0">
              <b>Demo controls</b>
              {["Scheduled call", "10-minute reminder", "Live call"].map(
                (s, i) => (
                  <button key={s} onClick={() => simulate(i)}>
                    {s}
                  </button>
                ),
              )}
              <button onClick={() => nav("intro")}>First-time setup</button>
              <button
                onClick={() => {
                  setCalls({});
                  setReady(true);
                  simulate(0);
                  nav("calls");
                }}
              >
                Restore sample calls
              </button>
              <button onClick={() => nav("login")}>Sign out</button>
            </div>
          )}
          <button
            className="tile row w-full"
            onClick={() => setAccount(!account)}
          >
            <Avatar name="K" />
            <span className="truncate text-left">
              Karina Dang<p className="text-xs">karinadang.design@gmail.com</p>
            </span>
            <ChevronsUpDown />
          </button>
        </div>
      </aside>
      <main className="workspace">
        {available ? (
          <Availability
            guard={guard}
            go={go}
            person={person}
            ready={ready}
            saved={() => setReady(true)}
            notify={notify}
          />
        ) : page === "intro" ? (
          <Intro start={() => go("hours")} />
        ) : page === "home" ? (
          <>
            <h1>Good afternoon, {person.first}</h1>
            <p className="my-5">
              Here’s what’s happening with your page today.
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[0, 1, 2, 3, 4, 5].map((n) => (
                <div
                  key={n}
                  className={
                    "panel skeleton " + (n > 3 ? "col-span-2 h-96" : "h-28")
                  }
                >
                  {Array.from({ length: n > 3 ? 6 : 2 }, (_, i) => (
                    <div key={i} />
                  ))}
                </div>
              ))}
            </div>
          </>
        ) : (
          <Calls
            {...{ calls, setCalls, notify, phase }}
            join={() => setRoom(true)}
            edit={() => go("hours")}
          />
        )}
      </main>
      {notice && !calls["Kabir Singh"] && (
        <div className="panel reminder">
          <Close onClick={() => setNotice(false)} />
          <div className="row">
            <Avatar name="Kabir" />
            <div>
              <small>{phase === 2 ? "🔴 LIVE NOW" : "STARTS IN 10 MIN"}</small>
              <h3>
                {phase === 2
                  ? "Kabir is waiting — your call has started"
                  : "Your call with Kabir is coming up"}
              </h3>
              <p>Kabir Singh · Video · 30 min</p>
            </div>
          </div>
          <div className="split mt-3">
            <button
              className="btn"
              onClick={() => {
                setNotice(false);
                if (phase === 1)
                  snooze.current = setTimeout(() => setNotice(true), 300000);
              }}
            >
              {phase === 2 ? "Dismiss" : "Remind me in 5 min"}
            </button>
            <button
              className={phase === 2 ? "red" : "dark"}
              onClick={() => {
                setRoom(true);
                setNotice(false);
              }}
            >
              <Video />
              {phase === 2 ? "Join now" : "Open lobby"}
            </button>
          </div>
        </div>
      )}
      {room && (
        <Modal close={() => setRoom(false)}>
          <Close onClick={() => setRoom(false)} />
          <h2>{phase === 2 ? "Live call" : "Call lobby"} · Kabir Singh</h2>
          <center className="bg-zinc-900 text-white rounded-xl py-20 my-5">
            K · Video call demo
          </center>
          <button className="red" onClick={() => setRoom(false)}>
            Leave
          </button>
        </Modal>
      )}
      {toast && (
        <div role="status" className="toast">
          ✓　{toast.text}{" "}
          {toast.undo && (
            <button
              className="underline ml-3"
              onClick={() => {
                toast.undo();
                setToast(null);
              }}
            >
              Undo
            </button>
          )}
        </div>
      )}
    </div>
  );
}
function Intro({ start }) {
  return (
    <>
      <h1>Bookings</h1>
      <p>Get booked for 1:1 calls by fans and brands.</p>
      <section className="hero">
        <div>
          <small>BOOKINGS · 1:1 CALLS</small>
          <h1>
            Get paid for your time,
            <br /> and let brands come to you
          </h1>
          <p>
            Fans book paid video or voice calls with you. Brands book calls to
            talk collabs. You set the hours and prices — and approve every
            request.
          </p>
          <button className="btn" onClick={start}>
            Set up bookings <ArrowUpRight />
          </button>
          <p className="text-xs">
            Takes about 2 minutes. Nothing goes live until you share your link.
          </p>
        </div>
        <div className="example">
          <div className="panel">
            <b>
              Priya Sharma <span className="float-right">₹1,500</span>
            </b>
            <p>Video · 30 min · Thu 4:00 PM</p>
            <div className="split mt-3">
              <span>Decline</span>
              <span className="dark">Accept</span>
            </div>
          </div>
          <span className="btn mt-4">She wants a collab call.</span>
        </div>
      </section>
      <section className="panel mt-5">
        <small>
          GET STARTED · 2 STEPS · 2 IS OPTIONAL{" "}
          <span className="float-right">0 of 2 done</span>
        </small>
        <div className="split mt-5 border-t border-gray-200">
          {["Set your hours & prices", "Let AI take brand calls"].map(
            (s, i) => (
              <div key={s} className="py-6">
                <span className="avatar">{i + 1}</span>
                <h3 className="mt-3">{s}</h3>
                <p className="my-4">
                  {i
                    ? "Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary."
                    : "Pick when people can book you and what each call costs — all on one page."}
                </p>
                {!i && (
                  <button className="dark" onClick={start}>
                    <CalendarDays /> Set hours & prices
                  </button>
                )}
              </div>
            ),
          )}
        </div>
      </section>
    </>
  );
}
function Preview({ person: p, done }) {
  const themeKey = "theme:" + p.user;
  const theme = read(themeKey, {});
  const [color, setColor] = useState(theme.color || "#5632ff"),
    [font, setFont] = useState(theme.font || "Geist");
  return (
    <main className="preview">
      <center>
        <h1>Here’s your website</h1>
        <p>
          Preview and customize the look — you can always change this later.
        </p>
      </center>
      <div className="columns my-10">
        <section
          className="panel mock"
          style={{ fontFamily: font + " Variable", "--brand": color }}
        >
          <div className="strip">● ● ●　　 creators.app/{p.user}</div>
          <div className="row my-5">
            Home　 Exclusive <b className="ml-auto">Log In</b>
            <span>Join</span>
          </div>
          <div className="grid grid-cols-[30%_43%_23%] gap-[2%]">
            <center>
              {p.photo ? (
                <img
                  alt="Profile"
                  className="w-full aspect-square object-cover rounded-xl"
                  src={p.photo}
                />
              ) : (
                <div className="aspect-square rounded-xl bg-zinc-200 grid place-items-center">
                  <Images size={36} />
                </div>
              )}
              <Avatar photo={p.photo} name={p.first} />
              <h3>
                {p.first} {p.last}
              </h3>
              <p className="my-4">Creator · Lifestyle & wellness</p>
              <span>Send Enquiry</span>　 Connect
            </center>
            <div>
              All　 Members Only　 Paid
              <hr className="my-4" />
              Repost
              <div className="collage" />
              <p>Sunday reset and a mindful new start.</p>
              <div className="collage" />
            </div>
            <div>
              <div className="feature">
                Live Q&A · Building a Slow Morning Routine
                <br />
                <br />
                Set Reminder
              </div>
              <b>Subscriptions</b>
              {["Community · ₹199", "Inner Circle · ₹599"].map((t) => (
                <div key={t} className="strip my-4">
                  {t}
                  <span>Subscribe</span>
                </div>
              ))}
            </div>
          </div>
        </section>
        <div>
          <section className="panel">
            <h2>Make it yours</h2>
            <p className="my-5">
              Pick a look for your site. You can change this anytime.
            </p>
            Color
            <div className="row my-5">
              {["#5632ff", "#111111", "#ff5800", "#ed271d"].map((c, i) => (
                <button key={c} onClick={() => setColor(c)}>
                  <div
                    className="swatch"
                    style={{
                      background: c,
                      outline: color === c ? "2px solid" : "",
                    }}
                  />
                  {["Purple", "Charcoal", "Orange", "Red"][i]}
                </button>
              ))}
            </div>
            Font
            {["Geist", "Figtree", "DM Sans", "Urbanist"].map((f) => (
              <button
                className="strip block w-full text-left mt-2"
                style={{
                  fontFamily: f + " Variable",
                  outline: font === f ? "1px solid" : "",
                }}
                key={f}
                onClick={() => setFont(f)}
              >
                Aa　 {f}
              </button>
            ))}
          </section>
          <div className="panel mt-4 leading-10">
            ▧　Post exclusive content for your subscribers
            <br />
            ▤　Sell memberships & one-off unlocks
            <br />
            ↗　Replace every other bio link with this one
          </div>
        </div>
      </div>
      <button
        className="dark mr-4"
        style={{ background: color }}
        onClick={() => {
          write(themeKey, { font, color });
          done();
        }}
      >
        Complete Building the Website
      </button>
      <button className="btn" onClick={done}>
        Skip to Dashboard
      </button>
    </main>
  );
}
createRoot(document.getElementById("root")).render(<App />);
