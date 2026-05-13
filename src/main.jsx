import { useState } from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";

window.storage = {
  _store: (() => {
    try {
      const saved = localStorage.getItem("__clg_storage__");
      return saved ? JSON.parse(saved) : {};
    } catch { return {}; }
  })(),
  _save() {
    try { localStorage.setItem("__clg_storage__", JSON.stringify(this._store)); } catch {}
  },
  async get(key, shared) {
    const k = shared ? `shared:${key}` : `private:${key}`;
    const val = this._store[k];
    if (val === undefined) throw new Error("Key not found");
    return { key, value: val, shared };
  },
  async set(key, value, shared) {
    const k = shared ? `shared:${key}` : `private:${key}`;
    this._store[k] = value;
    this._save();
    return { key, value, shared };
  },
  async delete(key, shared) {
    const k = shared ? `shared:${key}` : `private:${key}`;
    delete this._store[k];
    this._save();
    return { key, deleted: true, shared };
  },
  async list(prefix, shared) {
    const p = shared ? `shared:${prefix || ""}` : `private:${prefix || ""}`;
    const keys = Object.keys(this._store).filter(k => k.startsWith(p)).map(k => k.replace(/^(shared:|private:)/, ""));
    return { keys, prefix, shared };
  }
};

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
