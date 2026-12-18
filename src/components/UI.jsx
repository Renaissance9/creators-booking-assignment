import React, { useEffect, useRef } from "react";
import { X, Check, ChevronDown } from "lucide-react";
export function Button({
  children,
  variant = "primary",
  className = "",
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      className={`btn btn-${variant} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
export function Avatar({ name = "", photo, size = "normal", dark = false }) {
  return (
    <span className={`avatar avatar-${size} ${dark ? "avatar-dark" : ""}`}>
      {photo ? (
        <img src={photo} alt={name} />
      ) : (
        name
          .split(" ")
          .slice(0, 2)
          .map((n) => n[0] || "")
          .join("")
          .toUpperCase()
      )}
    </span>
  );
}
export function Modal({
  children,
  onClose,
  title,
  wide = false,
  className = "",
  drawer = false,
}) {
  const ref = useRef(null);
  useEffect(() => {
    const old = document.activeElement;
    const el = ref.current;
    const first = el?.querySelector(
      'button, input, select, textarea, [tabindex="0"]',
    );
    first?.focus();
    const fn = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && el) {
        const list = [
          ...el.querySelectorAll(
            'button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex="0"]',
          ),
        ];
        if (!list.length) return;
        const first = list[0],
          last = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", fn);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", fn);
      document.body.style.overflow = overflow;
      old?.focus?.();
    };
  }, [onClose]);
  return (
    <div
      className={`modal-overlay ${drawer ? "drawer-overlay" : ""}`}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <section
        ref={ref}
        className={`modal ${wide ? "modal-wide" : ""} ${drawer ? "drawer" : ""} ${className}`}
        role="dialog"
        aria-modal="true"
        aria-label={title || "Dialog"}
      >
        {title && (
          <div className="modal-header">
            <h2>{title}</h2>
            <button className="icon-btn" aria-label="Close" onClick={onClose}>
              <X size={19} />
            </button>
          </div>
        )}
        {children}
      </section>
    </div>
  );
}
export function Field({ label, error, children, hint }) {
  return (
    <label className="field">
      {label && <span className="field-label">{label}</span>}
      {children}
      {error && (
        <span className="field-error" role="alert">
          {error}
        </span>
      )}
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  );
}
export function CheckBox({ checked, onChange, label, disabled }) {
  return (
    <label className="check-label">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        disabled={disabled}
      />
      <span className="check-drawn">
        <Check size={12} strokeWidth={3} />
      </span>
      {label && <span>{label}</span>}
    </label>
  );
}
export function Select({ children, className = "", ...props }) {
  return (
    <span className={`select-wrap ${className}`}>
      <select {...props}>{children}</select>
      <ChevronDown size={13} />
    </span>
  );
}
export function Logo() {
  return (
    <div className="brand">
      <span className="brand-icon" /> <span>Creators.app</span>
    </div>
  );
}
