import React, { useState, useEffect } from "react";
import {
  CalendarDays,
  Video,
  Phone,
  Radio,
  TrendingUp,
  ChevronRight,
  Clock,
  MoreHorizontal,
  ArrowUpRight,
  Sparkles,
  Wallet,
  Check,
  X,
  MessageSquare,
  ExternalLink,
  Copy,
  Calendar,
  Globe,
  Mic,
  MicOff,
  VideoOff,
  PhoneOff,
  ShieldCheck,
  ArrowLeft,
} from "lucide-react";
import { Avatar, Button, CheckBox, Field, Modal } from "./UI";
import { currency, pastCalls } from "../data";

const CallIcon = ({ kind, size = 14 }) =>
  kind === "Voice" ? <Phone size={size} /> : <Video size={size} />;
export function BookingLink({ profile, notify, onOpen, compact = false }) {
  async function copyLink() {
    const link = new URL(window.location.origin + window.location.pathname);
    link.searchParams.set("book", profile.username);
    try {
      await navigator.clipboard.writeText(link.toString());
      notify("Booking link copied.");
    } catch {
      notify("Could not copy automatically. Open the page to share its link.");
    }
  }
  return compact ? (
    <div className="floating-link">
      <Globe size={18} />
      <div>
        <span>Your booking page</span>
        <strong>creator.link/{profile.username}</strong>
      </div>
      <Button variant="outline" onClick={copyLink}>
        Copy
      </Button>
      <Button onClick={onOpen}>
        <ArrowUpRight size={14} /> Open
      </Button>
    </div>
  ) : (
    <section className="panel booking-link-panel">
      <h2>Your booking link</h2>
      <p className="muted">
        One link for everyone — bio, stories, emails, media kit. Fans and brands
        book from the same hours and tell us why they’re booking.
      </p>
      <div className="booking-link-row">
        <span>
          <ExternalLink size={14} /> creator.link/{profile.username}
        </span>
        <button className="link-button strong" onClick={copyLink}>
          Copy
        </button>
      </div>
      <button className="link-button" onClick={onOpen}>
        <ExternalLink size={13} /> Preview booking page
      </button>
    </section>
  );
}
function Stats() {
  return (
    <div className="stats-grid">
      {[
        ["Total live streams", Radio],
        ["Total video calls", Video],
        ["Total audio calls", Phone],
        ["Total bookings", CalendarDays],
      ].map(([label, Icon]) => (
        <div className="stat-card panel" key={label}>
          <div className="stat-main">
            <span>
              <Icon size={16} />
              {label}
            </span>
            <strong>1,000</strong>
          </div>
          <div className="stat-change">
            <TrendingUp size={14} />
            <b>+12</b> from last week
          </div>
        </div>
      ))}
    </div>
  );
}
function RequestCard({ request, onDetails, onAccept, onDecline }) {
  return (
    <article className="request-card panel">
      <div className="request-top">
        <Avatar name={request.name} size="small" />
        <div className="request-person">
          <div className="request-name">
            <strong>{request.name}</strong>
            <span>
              <CallIcon kind={request.kind} />
              {request.kind} · {request.duration} min
            </span>
          </div>
          <p>
            {request.handle} · {request.tag}
          </p>
        </div>
        <div className="request-amount">
          <b>{currency(request.amount)}</b>
          <span className="deadline">
            <Clock size={11} /> Respond in {request.deadline}
          </span>
        </div>
      </div>
      <div className="request-date">
        <CalendarDays size={14} />
        {request.date} · {request.time}
      </div>
      <p className="request-message">“{request.message}”</p>
      <div className="request-footer">
        <button className="link-button" onClick={() => onDetails(request)}>
          View details <ChevronRight size={13} />
        </button>
        <div className="button-row">
          <Button variant="outline" onClick={() => onDecline(request)}>
            Decline
          </Button>
          <Button onClick={() => onAccept(request)}>Accept</Button>
        </div>
      </div>
    </article>
  );
}
function UpcomingRow({ call, onDetails, onJoin, onCancel, showStatus = true }) {
  const [menu, setMenu] = useState(false);
  return (
    <div className="upcoming-row">
      <div className={`date-tile ${call.next ? "date-tile-today" : ""}`}>
        <small>{call.weekday}</small>
        <strong>{call.day}</strong>
      </div>
      <Avatar name={call.name} size="tiny" />
      <div className="upcoming-person">
        <b>{call.name}</b>
        <p>
          <CallIcon kind={call.kind} size={12} />
          {call.time} · {call.kind} · {call.duration} min ·{" "}
          {currency(call.amount)}
        </p>
      </div>
      {call.next && showStatus && (
        <span className="live-pill">
          <Clock size={12} /> Starts in 8 min
        </span>
      )}
      <Button
        variant={call.next && showStatus ? "primary" : "outline"}
        onClick={() =>
          call.next && showStatus ? onJoin(call) : onDetails(call)
        }
      >
        {call.next && showStatus ? (
          <>
            <Video size={14} /> Join
          </>
        ) : (
          "Details"
        )}
      </Button>
      {showStatus && (
        <div className="relative">
          <button
            className="icon-btn"
            aria-label={`More actions for ${call.name}`}
            onClick={() => setMenu(!menu)}
          >
            <MoreHorizontal size={18} />
          </button>
          {menu && (
            <div className="row-menu">
              <button
                onClick={() => {
                  setMenu(false);
                  onDetails(call);
                }}
              >
                View details
              </button>
              <button
                className="red-text"
                onClick={() => {
                  setMenu(false);
                  onCancel(call);
                }}
              >
                Cancel booking
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
function NextCall({ call, onJoin }) {
  if (!call)
    return (
      <section className="next-call">
        <div className="next-call-top">
          <span>Next call</span>
        </div>
        <p>No upcoming calls yet.</p>
      </section>
    );
  return (
    <section className="next-call">
      <div className="next-call-top">
        <span>Next call</span>
        <small>{call.next ? "in 8 min" : call.date}</small>
      </div>
      <div className="next-person">
        <Avatar name={call.name} dark />
        <div>
          <b>{call.name}</b>
          <p>
            {call.date} · {call.time.split("–")[0].trim()} · {call.kind} ·{" "}
            {call.duration} min
          </p>
        </div>
      </div>
      <Button className="full" variant="white" onClick={() => onJoin(call)}>
        Join call
      </Button>
      <p className="next-help">
        Check your camera and mic in the lobby before {call.name.split(" ")[0]}{" "}
        joins.
      </p>
    </section>
  );
}
function SummaryCards({ requestCount, upcomingCount }) {
  return (
    <>
      <div className="summary-grid">
        <section className="panel small-summary">
          <span>
            <Clock size={13} /> Needs your response
          </span>
          <strong>{String(requestCount).padStart(2, "0")}</strong>
          <small>Requests awaiting approval</small>
        </section>
        <section className="panel small-summary">
          <span>
            <CalendarDays size={13} /> Upcoming this week
          </span>
          <strong>{String(upcomingCount).padStart(2, "0")}</strong>
          <small>Next: Today, 4:00 PM</small>
        </section>
      </div>
      <section className="panel earning-summary">
        <span>
          <Wallet size={14} /> Earned from calls · Oct
        </span>
        <strong>₹24,300</strong>
        <small>+9% vs September</small>
      </section>
    </>
  );
}
export function DetailsDrawer({
  request,
  onClose,
  onAccept,
  onDecline,
  isPending,
  onJoin,
  onCancel,
}) {
  return (
    <Modal drawer onClose={onClose} title={null}>
      <div className="drawer-head">
        <Avatar name={request.name} />
        <div>
          <h2>{request.name}</h2>
          <p>{request.handle || "Creator booking"} · Fan since Aug 2026</p>
          <div className="drawer-tags">
            <span>{request.tag}</span>
            {isPending && (
              <span className="deadline">
                <Clock size={12} /> Respond in {request.deadline}
              </span>
            )}
          </div>
        </div>
        <button
          className="icon-btn drawer-x"
          onClick={onClose}
          aria-label="Close details"
        >
          <X size={18} />
        </button>
      </div>
      <div className="drawer-content">
        <div className="drawer-info">
          <span className="drawer-info-icon">
            <CallIcon kind={request.kind} size={17} />
          </span>
          <div>
            <small>Call</small>
            <b>
              {request.kind === "Voice" ? "Voice" : "Video"} call ·{" "}
              {request.duration} min
            </b>
          </div>
        </div>
        <div className="drawer-info">
          <span className="drawer-info-icon">
            <CalendarDays size={17} />
          </span>
          <div>
            <small>When</small>
            <b>
              {request.date} · {request.time} IST
            </b>
            {isPending && <p>First one you accept gets the slot.</p>}
          </div>
        </div>
        <div className="drawer-info">
          <span className="drawer-info-icon">
            <Wallet size={17} />
          </span>
          <div>
            <small>Payment</small>
            <b>{currency(request.amount)} paid</b>
            <p>
              {isPending
                ? "Held safely until you accept. Refunded automatically if you decline."
                : "Payment recorded in this demo."}
            </p>
          </div>
        </div>
        {request.message && (
          <div className="drawer-message">
            <small>Message from {request.name.split(" ")[0]}</small>
            <p>“{request.message}”</p>
          </div>
        )}
      </div>
      <div className="drawer-footer">
        {isPending ? (
          <>
            <Button variant="danger-outline" onClick={() => onDecline(request)}>
              Decline
            </Button>
            <Button onClick={() => onAccept(request)}>Accept</Button>
          </>
        ) : request.tag === "Completed" ? (
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        ) : (
          <>
            <Button variant="outline" onClick={() => onCancel(request)}>
              Cancel booking
            </Button>
            <Button onClick={() => onJoin(request)}>
              <Video size={15} /> Join call
            </Button>
          </>
        )}
      </div>
    </Modal>
  );
}
export function DeclineDialog({ request, onClose, onConfirm, cancel = false }) {
  const [reason, setReason] = useState("I’m not available then"),
    [message, setMessage] = useState(""),
    [send, setSend] = useState(true);
  const first = request.name.split(" ")[0];
  return (
    <Modal
      title={
        cancel ? `Cancel ${first}’s booking?` : `Decline ${first}’s request?`
      }
      onClose={onClose}
      className="decline-modal"
    >
      <p className="muted decline-subtitle">
        {request.date} · {request.time} · {request.kind} · {request.duration}{" "}
        min · {currency(request.amount)}
      </p>
      <div className="field-label">Reason</div>
      <div className="reason-pills">
        {[
          "I’m not available then",
          "Not something I offer",
          "Fully booked this week",
          "Other",
        ].map((r) => (
          <button
            key={r}
            className={`reason-pill ${reason === r ? "selected" : ""}`}
            onClick={() => setReason(r)}
          >
            {r}
          </button>
        ))}
      </div>
      <Field label={`Message for ${first} (optional)`}>
        <small className="muted">
          They’ll see this. A short note on why helps.
        </small>
        <textarea
          rows="4"
          maxLength={300}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={`e.g. “So sorry ${first}, I’m travelling that day — would love to chat another time!”`}
        />
        <span className="char-count">{message.length} / 300</span>
      </Field>
      <CheckBox
        checked={send}
        onChange={setSend}
        label={`Send my booking link so ${first} can pick another time`}
      />
      <p className="send-hint">
        They’ll see your open times for the next 30 days.
      </p>
      <div className="refund-note">
        <Wallet size={15} />
        {first} gets their {currency(request.amount)} back automatically. The
        slot opens up for others.
      </div>
      <div className="modal-actions">
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="danger"
          onClick={() => onConfirm({ reason, message, send })}
        >
          {cancel ? "Cancel booking" : "Decline request"}
        </Button>
      </div>
    </Modal>
  );
}
export function Lobby({ call, onClose, onFinish }) {
  const [camera, setCamera] = useState(false),
    [mic, setMic] = useState(false),
    [joined, setJoined] = useState(false);
  return (
    <Modal
      title={joined ? `Call with ${call.name}` : "Ready to join?"}
      wide
      onClose={onClose}
    >
      <p className="muted">
        {joined
          ? "You’re in the simulated call. No camera or microphone access is used."
          : `${call.name} · ${call.kind} · ${call.duration} min. Check your settings before joining.`}
      </p>
      <div className="lobby-preview">
        <Avatar name={call.name} size="big" dark />
        <h3>
          {camera
            ? "Camera enabled (demo)"
            : joined
              ? call.name
              : "Camera is off"}
        </h3>
        <div className="lobby-controls">
          <button
            aria-label={mic ? "Mute microphone" : "Unmute microphone"}
            className={`lobby-toggle ${mic ? "active" : ""}`}
            onClick={() => setMic(!mic)}
          >
            {mic ? <Mic /> : <MicOff />}
          </button>
          <button
            aria-label={camera ? "Turn camera off" : "Turn camera on"}
            className={`lobby-toggle ${camera ? "active" : ""}`}
            onClick={() => setCamera(!camera)}
          >
            {camera ? <Video /> : <VideoOff />}
          </button>
        </div>
      </div>
      <div className="modal-actions">
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
        {joined ? (
          <Button variant="danger" onClick={() => onFinish(call)}>
            <PhoneOff size={16} /> End call
          </Button>
        ) : (
          <Button onClick={() => setJoined(true)}>
            <Video size={16} /> Join call
          </Button>
        )}
      </div>
    </Modal>
  );
}
export default function Bookings({
  requests,
  upcoming,
  history,
  declinedCount,
  profile,
  onAvailability,
  onAccept,
  onDecline,
  onDetails,
  onJoin,
  onCancel,
  notify,
  onOpen,
  onAgent,
}) {
  const [tab, setTab] = useState("Fans"),
    [past, setPast] = useState(false);
  const visible = requests.filter((r) => r.category === tab),
    future = upcoming.filter((r) => r.category === tab),
    next = upcoming.find((c) => c.next) || upcoming[0];
  return (
    <div className="page-content booking-page">
      <header className="page-header">
        <div>
          <h1>Bookings</h1>
          <p>
            Manage 1:1 call requests from fans and brands, and your upcoming
            calls.
          </p>
        </div>
        <Button variant="outline" onClick={onAvailability}>
          <CalendarDays size={15} /> Manage availability &amp; Pricing
        </Button>
      </header>
      <Stats />
      <div className="booking-grid">
        <section className="booking-main">
          <div className="booking-toolbar">
            <div className="tabs">
              {["Brands", "Fans"].map((t) => (
                <button
                  key={t}
                  className={tab === t ? "active" : ""}
                  onClick={() => setTab(t)}
                >
                  {t}
                </button>
              ))}
            </div>
            <button className="link-button" onClick={() => setPast(true)}>
              Past calls <ChevronRight size={14} />
            </button>
          </div>
          <div className="section-label">
            <span>
              NEEDS YOUR RESPONSE <b>{visible.length}</b>
            </span>
            <small>
              Unanswered requests expire after 48h, or 2h before the call
            </small>
          </div>
          <div className="requests-list">
            {visible.length ? (
              visible.map((r) => (
                <RequestCard
                  key={r.id}
                  request={r}
                  onDetails={onDetails}
                  onAccept={onAccept}
                  onDecline={onDecline}
                />
              ))
            ) : (
              <div className="empty-state panel">
                <Check size={24} />
                <b>All caught up!</b>
                <p>No requests need your response.</p>
              </div>
            )}
          </div>
          <div className="section-label upcoming-label">
            <span>
              UPCOMING <b>{future.length}</b>
            </span>
          </div>
          <div className="panel upcoming-card">
            {future.length ? (
              future.map((c) => (
                <UpcomingRow
                  key={c.id}
                  call={c}
                  onDetails={onDetails}
                  onJoin={onJoin}
                  onCancel={onCancel}
                />
              ))
            ) : (
              <div className="empty-state">
                <CalendarDays size={24} />
                <b>No upcoming calls</b>
                <p>Accepted bookings will appear here.</p>
              </div>
            )}
          </div>
        </section>
        <aside className="booking-side">
          {declinedCount > 0 && (
            <SummaryCards
              requestCount={requests.length}
              upcomingCount={upcoming.length}
            />
          )}
          <NextCall call={next} onJoin={onJoin} />
          <div className="agent-note panel">
            <Sparkles size={17} />
            <span>Your AI agent spoke with 2 brands — Zomato and Lenskart</span>
            <button className="link-button strong" onClick={onAgent}>
              View all <ChevronRight size={14} />
            </button>
          </div>
          <BookingLink profile={profile} onOpen={onOpen} notify={notify} />
        </aside>
      </div>
      {past && (
        <Modal wide title="Past calls" onClose={() => setPast(false)}>
          {history.length ? (
            history.map((c) => (
              <UpcomingRow
                key={c.id}
                call={c}
                showStatus={false}
                onDetails={(r) => {
                  setPast(false);
                  onDetails(r);
                }}
              />
            ))
          ) : (
            <p className="muted">No past calls yet.</p>
          )}
        </Modal>
      )}
    </div>
  );
}
