import React, { useState } from "react";
import { Key, ExternalLink, X } from "lucide-react";

export default function ApiKeyModal({ onSave, onClose }) {
  const [key, setKey] = useState("");
  const [error, setError] = useState("");

  const handleSave = () => {
    if (!key.trim()) {
      setError("Please enter an API key.");
      return;
    }
    onSave(key.trim());
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="apikey-modal" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}><X size={20} /></button>
        <div className="apikey-icon"><Key size={32} /></div>
        <h2 className="apikey-title">Connect OpenRouter</h2>
        <p className="apikey-desc">
          To enable AI-powered search parsing and property summaries, add your free OpenRouter API key.
        </p>
        <a
          href="https://openrouter.ai/keys"
          target="_blank"
          rel="noreferrer"
          className="apikey-link"
        >
          Get your free key at openrouter.ai <ExternalLink size={13} />
        </a>
        <input
          type="password"
          placeholder="sk-or-v1-..."
          value={key}
          onChange={e => { setKey(e.target.value); setError(""); }}
          className="apikey-input"
          onKeyDown={e => e.key === "Enter" && handleSave()}
          autoFocus
        />
        {error && <p className="apikey-error">{error}</p>}
        <button className="apikey-save" onClick={handleSave} disabled={!key.trim()}>
          Save & Enable AI
        </button>
        <p className="apikey-note">Key is stored only in your browser session — never sent to any server except OpenRouter.</p>
      </div>
    </div>
  );
}
