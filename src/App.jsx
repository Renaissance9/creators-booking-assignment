import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Home,
  CalendarDays,
  MessageSquare,
  BarChart3,
  Handshake,
  Zap,
  CalendarClock,
  Wallet,
  BookOpen,
  ChevronRight,
  ChevronDown,
  LogOut,
  Menu,
  X,
  Check,
  ArrowUpRight,
  Video,
  Clock,
  Globe,
  UserRound,
  Plus,
  ArrowLeft,
  ExternalLink,
  Mail,
  Calendar,
} from "lucide-react";
import Auth from "./components/Auth";
import Bookings, {
  BookingLink,
  DetailsDrawer,
  DeclineDialog,
  Lobby,
} from "./components/Bookings";
import Availability from "./components/Availability";
import { Avatar, Button, Field, Logo, Modal, Select } from "./components/UI";
import { useStored } from "./hooks";
import {
  defaultProfile,
  initialRequests,
  initialUpcoming,
  pastCalls,
  defaults,
  currency,
  dayNames,
  emailValid,
  rangeLabel,
} from "./data";

const navGroups = [
  [
    "OVERVIEW",
    [
      ["Home", Home],
      ["Bookings", CalendarDays],
      ["Messages", MessageSquare],
      ["Analytics", BarChart3],
    ],
  ],
  [
    "MAIN",
    [
      ["Brands & Work", Handshake],
      ["DM Automation", Zap],
      ["Scheduling Posts", CalendarClock],
    ],
  ],
  [
    "MORE",
    [
      ["Wallet & Earnings", Wallet],
      ["Learn & Earn", BookOpen],
    ],
  ],
];
function Sidebar({
  profile,
  page,
  onNavigate,
  onLogout,
  onOpen,
  mobileOpen,
  onMobileClose,
}) {
  const [menu, setMenu] = useState(false);
  const name = profile.firstName + " " + profile.lastName;
  return (
    <>
      <div
        className={`mobile-scrim ${mobileOpen ? "show" : ""}`}
        onClick={onMobileClose}
      />
      <aside className={`sidebar ${mobileOpen ? "mobile-open" : ""}`}>
        <div className="sidebar-top">
          <Logo />
          <button
            className="icon-btn mobile-close"
            onClick={onMobileClose}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>
        <div className="website-section">
          <div className="nav-label">YOUR WEBSITE</div>
          <button className="website-card" onClick={onOpen}>
            <Avatar dark size="small" name={name} photo={profile.photo} />
            <span>creators.app/{profile.username}</span>
            <ChevronRight size={16} />
          </button>
        </div>
        <nav>
          {navGroups.map(([title, items]) => (
            <div className="nav-group" key={title}>
              <p className="nav-label">{title}</p>
              {items.map(([label, Icon]) => (
                <button
                  key={label}
                  className={`nav-item ${page === label || (label === "Bookings" && page === "Availability") ? "active" : ""}`}
                  onClick={() => {
                    onNavigate(label);
                    onMobileClose();
                  }}
                >
                  <Icon size={17} strokeWidth={1.65} />
                  <span>{label}</span>
                  {label === "Brands & Work" && (
                    <span className="nav-badge">3</span>
                  )}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <div className="account-area">
          {menu && (
            <div className="account-menu">
              <button
                onClick={() => {
                  setMenu(false);
                  onLogout();
                }}
              >
                <LogOut size={16} /> Sign out
              </button>
            </div>
          )}
          <button
            className="account-card"
            onClick={() => setMenu(!menu)}
            aria-expanded={menu}
          >
            <Avatar dark name={name} photo={profile.photo} />
            <span>
              <b>{name}</b>
              <small>
                {profile.email || profile.phone || "Creator account"}
              </small>
            </span>
            <ChevronDown size={16} />
          </button>
        </div>
      </aside>
    </>
  );
}
function HomePage({
  profile,
  upcoming,
  onBookings,
  onJoin,
  notification,
  setNotification,
  onRemind,
}) {
  const next = upcoming.find((c) => c.next) || upcoming[0];
  useEffect(() => {
    if (notification === "upcoming" && next) {
      const id = setTimeout(() => setNotification("live"), 18000);
      return () => clearTimeout(id);
    }
  }, [notification, next, setNotification]);
  return (
    <div className="page-content home-page">
      <header className="page-header">
        <div>
          <h1>Good afternoon, {profile.firstName}</h1>
          <p>Here’s what’s happening with your page today.</p>
        </div>
      </header>
      <div className="home-stats">
        {[
          ["Bookings", "1,000"],
          ["Upcoming calls", upcoming.length],
          ["Page views", "2,420"],
          ["Earnings", "₹24,300"],
        ].map(([label, value]) => (
          <div className="panel home-tile" key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <div className="home-panels">
        <section className="panel">
          <h2>Your bookings</h2>
          <p className="muted">Manage fan and brand requests in one place.</p>
          <Button onClick={onBookings}>
            View bookings <ChevronRight size={15} />
          </Button>
        </section>
        <section className="panel">
          <h2>Upcoming call</h2>
          {next ? (
            <>
              <p>
                <strong>{next.name}</strong>
              </p>
              <p className="muted">
                {next.date} · {next.time} · {next.kind}
              </p>
              <Button variant="outline" onClick={() => onJoin(next)}>
                <Video size={15} /> Open lobby
              </Button>
            </>
          ) : (
            <p className="muted">No upcoming calls.</p>
          )}
        </section>
      </div>
      {next && notification !== "none" && (
        <div className="call-notification">
          <button
            className="icon-btn notification-close"
            onClick={() => setNotification("none")}
            aria-label="Dismiss notification"
          >
            <X size={16} />
          </button>
          <div className="notification-content">
            <Avatar size="small" name={next.name} />
            <div>
              <span
                className={`notification-tag ${notification === "live" ? "live" : ""}`}
              >
                {notification === "live" ? "● LIVE NOW" : "STARTS IN 10 MIN"}
              </span>
              <b>
                {notification === "live"
                  ? `${next.name.split(" ")[0]} is waiting — your call has started`
                  : `Your call with ${next.name.split(" ")[0]} is coming up`}
              </b>
              <small>
                {next.name} · {next.kind} · {next.duration} min
              </small>
            </div>
          </div>
          <div className="notification-actions">
            <Button
              variant="outline"
              onClick={() => {
                notification === "live" ? setNotification("none") : onRemind();
              }}
            >
              {notification === "live" ? "Dismiss" : "Remind me in 5 min"}
            </Button>
            <Button
              variant={notification === "live" ? "danger" : "primary"}
              onClick={() => {
                setNotification("none");
                onJoin(next);
              }}
            >
              <Video size={14} />
              {notification === "live" ? "Join now" : "Open lobby"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
function PublicBooking({ profile, availability, onBack, onRequest }) {
  const [kind, setKind] = useState("Video"),
    [date, setDate] = useState(""),
    [slot, setSlot] = useState(""),
    [name, setName] = useState(""),
    [email, setEmail] = useState(""),
    [message, setMessage] = useState(""),
    [sent, setSent] = useState(false);
  const day = date ? new Date(date + "T12:00:00").getDay() : null;
  const row = day === null ? null : availability.hours[(day + 6) % 7];
  const blocked = availability.blocked.some(
    (b) => date >= b.start && date <= b.end,
  );
  const localDate = (d) =>
    [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, "0"),
      String(d.getDate()).padStart(2, "0"),
    ].join("-");
  const minMoment = new Date(
    Date.now() + (parseInt(availability.notice) || 0) * 3600000,
  );
  const maxMoment = new Date();
  maxMoment.setDate(
    maxMoment.getDate() + (parseInt(availability.advance) || 30),
  );
  const dateMin = localDate(new Date()),
    dateMax = localDate(maxMoment);
  const slotOptions = [];
  if (row?.enabled && !blocked) {
    for (const [start, end] of row.slots) {
      const [sh, sm] = start.split(":").map(Number),
        [eh, em] = end.split(":").map(Number);
      const duration = kind === "Video" ? 30 : 15;
      const format = (m) =>
        `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
      for (
        let t = sh * 60 + sm;
        t + duration <= eh * 60 + em;
        t += duration + parseInt(availability.break || "0")
      ) {
        const candidate = new Date(date + "T" + format(t) + ":00");
        if (candidate >= minMoment && date <= dateMax)
          slotOptions.push(rangeLabel([format(t), format(t + duration)]));
      }
    }
  }
  const cost = kind === "Video" ? availability.video : availability.voice;
  function submit(e) {
    e.preventDefault();
    if (!emailValid(email) || !name.trim() || !slotOptions.includes(slot))
      return;
    const d = new Date(date + "T12:00:00");
    const req = {
      id: crypto.randomUUID(),
      name: name.trim(),
      handle: email,
      kind,
      duration: kind === "Video" ? 30 : 15,
      amount: Number(cost),
      date: d.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
      }),
      time: slot,
      isoDate: date,
      day: d.getDate(),
      weekday: d
        .toLocaleDateString("en-US", { weekday: "short" })
        .toUpperCase(),
      tag: "First-time booking",
      deadline: "48h",
      message,
      category: "Fans",
    };
    onRequest?.(req);
    setSent(true);
  }
  return (
    <div className="public-page">
      <div className="public-top">
        <Logo />
        {onBack && (
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft size={16} /> Back to dashboard
          </Button>
        )}
      </div>
      <main className="panel public-card">
        <Avatar
          name={profile.firstName + " " + profile.lastName}
          photo={profile.photo}
          size="big"
          dark
        />
        <h1>Book a call with {profile.firstName}</h1>
        <p className="muted">Choose a time and submit your booking request.</p>
        {sent ? (
          <div className="public-confirm">
            <Check size={32} />
            <h2>Request sent!</h2>
            <p>
              Your booking is waiting for the creator’s approval. No actual
              payment was collected.
            </p>
            <Button
              onClick={() => {
                setSent(false);
                setSlot("");
                setMessage("");
              }}
            >
              Book another call
            </Button>
          </div>
        ) : (
          <form onSubmit={submit}>
            <div className="public-types">
              {["Video", "Voice"].map((k) => (
                <button
                  type="button"
                  key={k}
                  className={kind === k ? "selected" : ""}
                  onClick={() => {
                    setKind(k);
                    setSlot("");
                  }}
                >
                  <b>{k} call</b>
                  <span>
                    {k === "Video" ? "30" : "15"} min ·{" "}
                    {currency(
                      k === "Video" ? availability.video : availability.voice,
                    )}
                  </span>
                </button>
              ))}
            </div>
            <Field label="Booking date">
              <input
                type="date"
                min={dateMin}
                max={dateMax}
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setSlot("");
                }}
                required
              />
            </Field>
            {date && (
              <Field label="Available times">
                {slotOptions.length ? (
                  <Select
                    required
                    value={slot}
                    onChange={(e) => setSlot(e.target.value)}
                  >
                    <option value="">Choose a timeslot</option>
                    {slotOptions.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </Select>
                ) : (
                  <p className="muted">
                    No times available on this date. Choose another day.
                  </p>
                )}
              </Field>
            )}
            <Field label="Your name">
              <input
                placeholder="Full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </Field>
            <Field label="Email">
              <input
                type="email"
                placeholder="you@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </Field>
            <Field label="Message (optional)">
              <textarea
                value={message}
                maxLength={300}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="What would you like to discuss?"
                rows={3}
              />
            </Field>
            <Button
              className="full"
              type="submit"
              disabled={
                !name.trim() ||
                !emailValid(email) ||
                !slotOptions.includes(slot)
              }
            >
              Request booking · {currency(cost)}
            </Button>
            <p className="demo-note centered">
              Demo booking — no real payment or external service.
            </p>
          </form>
        )}
      </main>
    </div>
  );
}
function Workspace({ profile, onLogout }) {
  const id = profile.username;
  const [requests, setRequests] = useStored(id + ":requests", initialRequests),
    [upcoming, setUpcoming] = useStored(id + ":upcoming", initialUpcoming),
    [history, setHistory] = useStored(id + ":history", pastCalls),
    [availability, setAvailability] = useStored(id + ":availability", defaults),
    [declined, setDeclined] = useStored(id + ":declined", []);
  const [page, setPage] = useState("Bookings"),
    [mobile, setMobile] = useState(false),
    [details, setDetails] = useState(null),
    [decline, setDecline] = useState(null),
    [lobby, setLobby] = useState(null),
    [toast, setToast] = useState(null),
    [notification, setNotification] = useState("upcoming"),
    [publicView, setPublicView] = useState(false),
    [agent, setAgent] = useState(false);
  const timer = useRef(null);
  const reminder = useRef(null);
  const notify = useCallback((message, undo) => {
    clearTimeout(timer.current);
    setToast({ message, undo });
    timer.current = setTimeout(() => setToast(null), 7000);
  }, []);
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      clearTimeout(reminder.current);
    },
    [],
  );
  function remind() {
    setNotification("none");
    clearTimeout(reminder.current);
    reminder.current = setTimeout(
      () => setNotification("upcoming"),
      5 * 60 * 1000,
    );
    notify("Reminder set for 5 minutes.");
  }
  function navigate(p) {
    setPage(p);
    if (p === "Home") setNotification("upcoming");
    setMobile(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function accept(r) {
    if (upcoming.some((x) => x.date === r.date && x.time === r.time)) {
      notify(
        "This time is already booked. Decline the request or choose another booking.",
      );
      return;
    }
    setRequests((list) => list.filter((x) => x.id !== r.id));
    setUpcoming((list) => [
      ...list,
      { ...r, tag: "Confirmed", deadline: undefined },
    ]);
    setDetails(null);
    notify(
      `Request accepted · ${r.name.split(" ")[0]} added to upcoming calls.`,
      () => {
        setUpcoming((list) => list.filter((x) => x.id !== r.id));
        setRequests((list) => [r, ...list]);
      },
    );
  }
  function openDecline(r, cancel = false) {
    setDetails(null);
    setDecline({ request: r, cancel });
  }
  function declineConfirm(meta) {
    const { request: r, cancel } = decline;
    const setter = cancel ? setUpcoming : setRequests;
    setter((list) => list.filter((x) => x.id !== r.id));
    setDeclined((list) => [...list, { ...r, ...meta, tag: "Refunded" }]);
    setDecline(null);
    notify(
      `${cancel ? "Booking cancelled" : "Request declined"} · ${r.name.split(" ")[0]} is refunded ${currency(r.amount)} (demo)`,
      () => {
        setter((list) => [r, ...list]);
        setDeclined((list) => list.filter((x) => x.id !== r.id));
      },
    );
  }
  function join(r) {
    setDetails(null);
    setLobby(r);
    setNotification("none");
  }
  function endCall(r) {
    setUpcoming((list) => list.filter((x) => x.id !== r.id));
    setHistory((list) => [{ ...r, tag: "Completed", next: false }, ...list]);
    setLobby(null);
    notify("Call completed. View it in Past calls.");
  }
  const openPublic = () => setPublicView(true);
  if (publicView)
    return (
      <PublicBooking
        profile={profile}
        availability={availability}
        onBack={() => setPublicView(false)}
        onRequest={(r) => setRequests((list) => [r, ...list])}
      />
    );
  return (
    <div className="app-shell">
      <Sidebar
        profile={profile}
        page={page}
        onNavigate={navigate}
        onLogout={onLogout}
        onOpen={openPublic}
        mobileOpen={mobile}
        onMobileClose={() => setMobile(false)}
      />
      <main className="main-content">
        <div className="mobile-header">
          <button
            className="icon-btn"
            aria-label="Open menu"
            onClick={() => setMobile(true)}
          >
            <Menu size={22} />
          </button>
          <Logo />
        </div>
        {page === "Bookings" ? (
          <Bookings
            requests={requests}
            upcoming={upcoming}
            history={history}
            declinedCount={declined.length}
            profile={profile}
            onAvailability={() => navigate("Availability")}
            onAccept={accept}
            onDecline={(r) => openDecline(r)}
            onDetails={setDetails}
            onJoin={join}
            onCancel={(r) => openDecline(r, true)}
            notify={notify}
            onOpen={openPublic}
            onAgent={() => setAgent(true)}
          />
        ) : page === "Availability" ? (
          <Availability
            saved={availability}
            onSave={setAvailability}
            onBack={() => navigate("Bookings")}
            notify={notify}
          />
        ) : page === "Home" ? (
          <HomePage
            profile={profile}
            upcoming={upcoming}
            onBookings={() => navigate("Bookings")}
            onJoin={join}
            notification={notification}
            setNotification={setNotification}
            onRemind={remind}
          />
        ) : (
          <div className="page-content">
            <header className="page-header">
              <div>
                <h1>{page}</h1>
                <p>This section is outside the assignment’s booking flow.</p>
              </div>
            </header>
            <div className="panel out-of-scope">
              <CalendarDays size={25} />
              <h2>Your booking workspace is ready.</h2>
              <Button onClick={() => navigate("Bookings")}>
                Go to Bookings
              </Button>
            </div>
          </div>
        )}
      </main>
      {page === "Availability" && (
        <BookingLink
          compact
          profile={profile}
          notify={notify}
          onOpen={openPublic}
        />
      )}
      {details && (
        <DetailsDrawer
          request={details}
          isPending={requests.some((r) => r.id === details.id)}
          onClose={() => setDetails(null)}
          onAccept={accept}
          onDecline={(r) => openDecline(r)}
          onJoin={join}
          onCancel={(r) => openDecline(r, true)}
        />
      )}
      {decline && (
        <DeclineDialog
          request={decline.request}
          cancel={decline.cancel}
          onClose={() => setDecline(null)}
          onConfirm={declineConfirm}
        />
      )}
      {lobby && (
        <Lobby call={lobby} onClose={() => setLobby(null)} onFinish={endCall} />
      )}
      {agent && (
        <Modal title="AI agent conversations" onClose={() => setAgent(false)}>
          <div className="agent-conversation">
            <Avatar name="Zomato" />
            <div>
              <b>Zomato</b>
              <p>Campaign inquiry · Conversation completed</p>
            </div>
          </div>
          <div className="agent-conversation">
            <Avatar name="Lenskart" />
            <div>
              <b>Lenskart</b>
              <p>Collaboration inquiry · Conversation completed</p>
            </div>
          </div>
          <p className="demo-note">These are mock conversations.</p>
        </Modal>
      )}
      {toast && (
        <div className="toast" role="status">
          <Check size={17} />
          <span>{toast.message}</span>
          {toast.undo && (
            <button
              onClick={() => {
                toast.undo();
                setToast(null);
              }}
            >
              Undo
            </button>
          )}
          <button
            className="toast-close"
            aria-label="Dismiss message"
            onClick={() => setToast(null)}
          >
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
export default function App() {
  const [profile, setProfile] = useStored("session", null),
    [accounts, setAccounts] = useStored("accounts", {});
  const publicUser = new URLSearchParams(window.location.search).get("book");
  if (publicUser) {
    const p =
      profile?.username === publicUser
        ? profile
        : Object.values(accounts).find((a) => a.profile.username === publicUser)
            ?.profile || {
            ...defaultProfile,
            username: publicUser,
            firstName: publicUser.charAt(0).toUpperCase() + publicUser.slice(1),
          };
    let avail = defaults;
    try {
      avail =
        JSON.parse(
          localStorage.getItem("creators-demo:" + publicUser + ":availability"),
        ) || defaults;
    } catch {}
    return (
      <PublicBooking
        profile={p}
        availability={avail}
        onBack={() => {
          window.location.href = window.location.pathname;
        }}
        onRequest={(request) => {
          const key = "creators-demo:" + publicUser + ":requests";
          try {
            const existing =
              JSON.parse(localStorage.getItem(key)) || initialRequests;
            localStorage.setItem(key, JSON.stringify([request, ...existing]));
          } catch {}
        }}
      />
    );
  }
  return profile ? (
    <Workspace
      key={profile.username}
      profile={profile}
      onLogout={() => setProfile(null)}
    />
  ) : (
    <Auth
      accounts={accounts}
      setAccounts={setAccounts}
      onComplete={setProfile}
    />
  );
}
