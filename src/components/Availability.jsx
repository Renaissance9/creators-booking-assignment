import React, { useState, useEffect, useRef } from "react";
import {
  ArrowLeft,
  Globe,
  Plus,
  Shield,
  Check,
  X,
  ChevronDown,
  CalendarDays,
  Trash2,
} from "lucide-react";
import { Button, CheckBox, Field, Modal, Select } from "./UI";
import {
  defaults,
  dayNames,
  rangeLabel,
  clock,
  validHours,
  toMinutes,
} from "../data";

const clone = (v) => JSON.parse(JSON.stringify(v));
const timeOptions = Array.from(
  { length: 48 },
  (_, i) =>
    `${String(Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`,
);
function TimeSelect({ value, onChange, label }) {
  return (
    <Select
      className="time-select"
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {timeOptions.map((t) => (
        <option key={t} value={t}>
          {clock(t)}
        </option>
      ))}
    </Select>
  );
}
function BlockDate({ onClose, onAdd, existing }) {
  const [start, setStart] = useState(""),
    [end, setEnd] = useState(""),
    [reason, setReason] = useState(""),
    [error, setError] = useState("");
  function submit(e) {
    e.preventDefault();
    if (!start || !end || end < start) {
      setError("End date must be on or after the start date.");
      return;
    }
    if (existing.some((b) => start <= b.end && end >= b.start)) {
      setError("This range overlaps an existing unavailable period.");
      return;
    }
    onAdd({
      id: crypto.randomUUID(),
      start,
      end,
      reason: reason.trim() || "Unavailable",
    });
    onClose();
  }
  return (
    <Modal title="Add unavailable days" onClose={onClose}>
      <p className="muted">Block bookings for a day or a date range.</p>
      <form onSubmit={submit}>
        <div className="two-cols">
          <Field label="Start date">
            <input
              type="date"
              value={start}
              onChange={(e) => {
                setStart(e.target.value);
                if (end < e.target.value) setEnd(e.target.value);
              }}
              required
            />
          </Field>
          <Field label="End date">
            <input
              type="date"
              value={end}
              min={start}
              onChange={(e) => setEnd(e.target.value)}
              required
            />
          </Field>
        </div>
        <Field label="Reason (optional)" error={error}>
          <input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Travelling"
            maxLength={60}
          />
        </Field>
        <div className="modal-actions">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={!start || !end}>
            Add unavailable days
          </Button>
        </div>
      </form>
    </Modal>
  );
}
function BlockedDay({ item, onRemove }) {
  const date = new Date(item.start + "T12:00:00"),
    end = new Date(item.end + "T12:00:00");
  return (
    <div className="blocked-day">
      <div className="blocked-date">
        <small>
          {date.toLocaleDateString("en-US", { month: "short" }).toUpperCase()}
        </small>
        <strong>
          {date.getDate()}
          {item.start !== item.end ? "–" + end.getDate() : ""}
        </strong>
      </div>
      <div className="blocked-text">
        <b>{item.reason}</b>
        <span>
          {date.getMonth() !== end.getMonth()
            ? end.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              }) + " · "
            : ""}
          Unavailable all day
        </span>
      </div>
      <button
        className="icon-btn"
        aria-label={`Remove ${item.reason}`}
        onClick={onRemove}
      >
        <X size={14} />
      </button>
    </div>
  );
}
export default function Availability({ saved, onSave, onBack, notify }) {
  const [draft, setDraft] = useState(() => clone(saved)),
    [editing, setEditing] = useState(null),
    [copy, setCopy] = useState(null),
    [targets, setTargets] = useState([]),
    [block, setBlock] = useState(false),
    [price, setPrice] = useState(false),
    [saving, setSaving] = useState(false),
    [error, setError] = useState(""),
    [editError, setEditError] = useState("");
  const dirty = JSON.stringify(saved) !== JSON.stringify(draft);
  const saveTimer = useRef(null);
  useEffect(() => () => clearTimeout(saveTimer.current), []);
  function update(key, value) {
    setDraft((d) => ({ ...d, [key]: value }));
    setError("");
  }
  function changeDay(index, fn) {
    setDraft((d) => ({
      ...d,
      hours: d.hours.map((day, i) => (i === index ? fn(day) : day)),
    }));
    setError("");
  }
  function addSlot(i) {
    const slots = draft.hours[i].slots;
    const last = slots.length
      ? slots.reduce((latest, s) => (s[1] > latest ? s[1] : latest), "00:00")
      : "09:00";
    const minutes = toMinutes(last);
    const end =
      minutes + 60 <= 1410
        ? `${String(Math.floor((minutes + 60) / 60)).padStart(2, "0")}:${String((minutes + 60) % 60).padStart(2, "0")}`
        : "23:30";
    setEditing({ day: i, index: slots.length, start: last, end });
    setEditError("");
  }
  function commitEdit() {
    const { day, index, start, end } = editing;
    const previous = draft.hours[day].slots;
    const next = previous.map((slot, i) => (i === index ? [start, end] : slot));
    if (index === previous.length) next.push([start, end]);
    const validation = validHours(
      draft.hours.map((d, i) => (i === day ? { ...d, slots: next } : d)),
    );
    if (validation) {
      setEditError(validation);
      return;
    }
    changeDay(day, (d) => ({
      ...d,
      slots: next.sort((a, b) => a[0].localeCompare(b[0])),
    }));
    setEditing(null);
    setEditError("");
  }
  function deleteSlot() {
    const { day, index } = editing;
    changeDay(day, (d) => ({
      ...d,
      slots: d.slots.filter((s, i) => i !== index),
      enabled: d.slots.length > 1,
    }));
    setEditing(null);
  }
  function copyHours() {
    const source = clone(draft.hours[copy]);
    setDraft((d) => ({
      ...d,
      hours: d.hours.map((r, i) => (targets.includes(i) ? clone(source) : r)),
    }));
    setCopy(null);
    setTargets([]);
    notify(
      `Hours copied to ${targets.length} ${targets.length === 1 ? "day" : "days"}.`,
    );
  }
  function save() {
    if (
      ![draft.video, draft.voice].every(
        (v) =>
          String(v).trim() !== "" &&
          Number.isFinite(Number(v)) &&
          Number(v) >= 0 &&
          Number(v) <= 100000,
      )
    ) {
      setError("Call pricing must be between ₹0 and ₹100,000.");
      return;
    }
    if (editing) {
      setError("Finish the open time range before saving.");
      return;
    }
    const message = validHours(draft.hours);
    if (message) {
      setError(message);
      return;
    }
    setSaving(true);
    saveTimer.current = setTimeout(() => {
      onSave(clone(draft));
      setSaving(false);
      notify("Availability saved successfully.");
    }, 500);
  }
  function goBack() {
    if (!dirty || window.confirm("Discard unsaved availability changes?"))
      onBack();
  }
  return (
    <div className="availability page-content">
      <button className="breadcrumb link-button" onClick={goBack}>
        <ArrowLeft size={15} /> Bookings
      </button>
      <header className="page-header availability-header">
        <div>
          <h1>Availability</h1>
          <p>
            Set when people can book you, and what your calls cost.{" "}
            <button
              className="link-button edit-price-link"
              onClick={() => setPrice(true)}
            >
              Edit pricing
            </button>
          </p>
        </div>
        <div className="availability-header-actions">
          <span className="timezone-control">
            <Globe size={15} />
            <Select
              aria-label="Timezone"
              value={draft.timezone}
              onChange={(e) => update("timezone", e.target.value)}
            >
              {[
                "Asia/Kolkata (IST)",
                "Asia/Dubai (GST)",
                "Europe/London (GMT)",
                "America/New_York (ET)",
                "America/Los_Angeles (PT)",
              ].map((z) => (
                <option key={z}>{z}</option>
              ))}
            </Select>
          </span>
          <Button onClick={save} disabled={!dirty || saving}>
            {saving ? "Saving…" : "Save availability"}
          </Button>
        </div>
      </header>
      {error && (
        <div className="availability-error" role="alert">
          {error}
        </div>
      )}
      <div className="availability-grid">
        <section className="panel weekly-panel">
          <h2>Weekly hours</h2>
          <p className="muted panel-description">
            Set when you’re free. Fans and brands book from these hours — you
            approve every request. Brand calls follow your AI agent’s hours
            while it’s on.
          </p>
          <div className="weekly-list">
            {draft.hours.map((day, i) => (
              <div
                className={`day-row ${!day.enabled ? "day-disabled" : ""}`}
                key={i}
              >
                <div className="day-name">
                  <CheckBox
                    checked={day.enabled}
                    onChange={(checked) => {
                      changeDay(i, (d) => ({
                        ...d,
                        enabled: checked,
                        slots: d.slots.length ? d.slots : [["10:00", "17:00"]],
                      }));
                      setEditing(null);
                    }}
                  />
                  <b>{dayNames[i]}</b>
                </div>
                <div className="day-slots">
                  {day.enabled ? (
                    <>
                      {day.slots.map((slot, j) => (
                        <button
                          key={j}
                          className="time-pill"
                          onClick={() => {
                            setEditing({
                              day: i,
                              index: j,
                              start: slot[0],
                              end: slot[1],
                            });
                            setEditError("");
                            setCopy(null);
                          }}
                        >
                          {rangeLabel(slot)}
                        </button>
                      ))}
                      <button
                        className="add-slot icon-btn"
                        aria-label={`Add hours for ${dayNames[i]}`}
                        onClick={() => {
                          addSlot(i);
                          setCopy(null);
                        }}
                      >
                        <Plus size={14} />
                      </button>
                    </>
                  ) : (
                    <span className="muted">Unavailable</span>
                  )}
                  {editing?.day === i && (
                    <div className="inline-editor">
                      <div className="time-edit-controls">
                        <TimeSelect
                          value={editing.start}
                          label="Start time"
                          onChange={(start) =>
                            setEditing((e) => ({ ...e, start }))
                          }
                        />
                        <span>–</span>
                        <TimeSelect
                          value={editing.end}
                          label="End time"
                          onChange={(end) => setEditing((e) => ({ ...e, end }))}
                        />
                        <button
                          className="small-square dark"
                          aria-label="Confirm time range"
                          onClick={commitEdit}
                        >
                          <Check size={15} />
                        </button>
                        <button
                          className="small-square"
                          aria-label="Cancel edit"
                          onClick={() => setEditing(null)}
                        >
                          <X size={14} />
                        </button>
                        {editing.index < day.slots.length && (
                          <button
                            className="small-square"
                            title="Remove time range"
                            aria-label="Remove time range"
                            onClick={deleteSlot}
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                      {editError && (
                        <span className="field-error">{editError}</span>
                      )}
                    </div>
                  )}
                </div>
                <div className="copy-anchor">
                  <button
                    className="link-button copy-link"
                    disabled={!day.enabled}
                    onClick={() => {
                      setCopy(copy === i ? null : i);
                      setTargets([]);
                      setEditing(null);
                    }}
                  >
                    Copy
                  </button>
                  {copy === i && (
                    <div className="copy-popover">
                      <h3>Copy {dayNames[i]}’s hours to</h3>
                      <p className="muted">
                        {day.slots.map(rangeLabel).join(" · ")}
                      </p>
                      {dayNames.map(
                        (name, j) =>
                          j !== i && (
                            <CheckBox
                              key={name}
                              checked={targets.includes(j)}
                              label={name}
                              onChange={(checked) =>
                                setTargets((t) =>
                                  checked
                                    ? [...t, j]
                                    : t.filter((n) => n !== j),
                                )
                              }
                            />
                          ),
                      )}
                      <button
                        className="link-button select-all"
                        onClick={() =>
                          setTargets(
                            targets.length === 6
                              ? []
                              : dayNames
                                  .map((_, j) => j)
                                  .filter((j) => j !== i),
                          )
                        }
                      >
                        {targets.length === 6 ? "Clear all" : "Select all"}
                      </button>
                      <div className="copy-actions">
                        <Button variant="ghost" onClick={() => setCopy(null)}>
                          Cancel
                        </Button>
                        <Button disabled={!targets.length} onClick={copyHours}>
                          Copy to {targets.length}{" "}
                          {targets.length === 1 ? "day" : "days"}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
          <div className="notice-box">
            <Shield size={17} />
            <p>
              Changes to your hours only apply to new bookings — calls already
              booked won’t change. Every request needs your approval, and
              unanswered requests expire after 48h or 2h before the call.
            </p>
          </div>
        </section>
        <div className="availability-side">
          <section className="panel">
            <h2>Unavailable days</h2>
            <p className="muted panel-description">
              No one can book you on these days. If your AI agent is on, it
              still takes brand calls.
            </p>
            {draft.blocked.length ? (
              draft.blocked.map((item) => (
                <BlockedDay
                  key={item.id}
                  item={item}
                  onRemove={() =>
                    update(
                      "blocked",
                      draft.blocked.filter((b) => b.id !== item.id),
                    )
                  }
                />
              ))
            ) : (
              <p className="muted no-blocks">No unavailable days.</p>
            )}
            <Button
              variant="outline"
              className="full"
              onClick={() => setBlock(true)}
            >
              Add unavailable days
            </Button>
          </section>
          <section className="panel rules-panel">
            <h2>Booking rules</h2>
            <p className="muted panel-description">
              Recommended settings — most creators keep these.
            </p>
            {[
              [
                "Break between calls",
                "break",
                ["0 min", "5 min", "10 min", "15 min", "30 min", "60 min"],
              ],
              [
                "Notice before a booking",
                "notice",
                ["1 hour", "2 hours", "12 hours", "24 hours", "48 hours"],
              ],
              [
                "Book up to",
                "advance",
                [
                  "7 days ahead",
                  "14 days ahead",
                  "30 days ahead",
                  "60 days ahead",
                  "90 days ahead",
                ],
              ],
            ].map(([label, key, options]) => (
              <div className="rule-row" key={key}>
                <span>{label}</span>
                <Select
                  value={draft[key]}
                  aria-label={label}
                  onChange={(e) => update(key, e.target.value)}
                >
                  {options.map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </Select>
              </div>
            ))}
            <button
              className="link-button reset-rules"
              onClick={() =>
                setDraft((d) => ({
                  ...d,
                  break: defaults.break,
                  notice: defaults.notice,
                  advance: defaults.advance,
                }))
              }
            >
              Reset to recommended
            </button>
          </section>
          <section className="panel barter-panel">
            <h2>Barter collaborations</h2>
            <p className="muted panel-description">
              Whether brands can offer you a product-exchange deal instead of a
              paid one — based on your Instagram follower count.
            </p>
            <label className="barter-choice">
              <input
                type="checkbox"
                checked={draft.barter}
                onChange={(e) => update("barter", e.target.checked)}
              />
              <span className="barter-indicator" />
              <b>
                {draft.barter
                  ? "Available to you — under 10,000 Instagram followers"
                  : "Barter collaborations disabled"}
              </b>
            </label>
            <p className="muted panel-description">
              AI never takes a barter call, even if your AI agent is on. You’ll
              handle those yourself.
            </p>
          </section>
        </div>
      </div>
      {block && (
        <BlockDate
          existing={draft.blocked}
          onClose={() => setBlock(false)}
          onAdd={(item) => update("blocked", [...draft.blocked, item])}
        />
      )}
      {price && (
        <Modal title="Edit call pricing" onClose={() => setPrice(false)}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setPrice(false);
            }}
          >
            <Field label="Video (30 min) · INR">
              <input
                type="number"
                min="0"
                max="100000"
                required
                value={draft.video}
                onChange={(e) => update("video", e.target.value)}
              />
            </Field>
            <Field label="Voice (15 min) · INR">
              <input
                type="number"
                min="0"
                max="100000"
                required
                value={draft.voice}
                onChange={(e) => update("voice", e.target.value)}
              />
            </Field>
            <div className="modal-actions">
              <Button type="submit">Done</Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
