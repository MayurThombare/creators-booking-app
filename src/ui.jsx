import React, { useEffect, useRef } from "react";
import { X } from "lucide-react";
export function Modal({ children, close, kind = "", width = 560 }) {
  const el = useRef();
  useEffect(() => {
    const d = el.current;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={el}
      className={kind}
      style={{ width }}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === el.current) {
          const b = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < b.left ||
            e.clientX > b.right ||
            e.clientY < b.top ||
            e.clientY > b.bottom
          )
            close();
        }
      }}
    >
      {children}
    </dialog>
  );
}
export function Close({ onClick }) {
  return (
    <button
      type="button"
      className="close"
      aria-label="Close"
      onClick={onClick}
    >
      <X />
    </button>
  );
}
export function Avatar({ name, photo }) {
  return (
    <span className="avatar">
      {photo ? <img src={photo} alt="" /> : name[0]}
    </span>
  );
}
export function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
export function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
