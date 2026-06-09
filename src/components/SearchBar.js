import React, { useState, useEffect } from "react";
import { Search, Mic, MicOff, Loader, X } from "lucide-react";
import { useVoiceSearch } from "../hooks/useVoiceSearch";

const SUGGESTIONS = [
  "2BHK in Sector 50 under 80 lakhs with good sunlight near a school",
  "3BHK luxury apartment in DLF Phase 4 fully furnished",
  "affordable 1BHK near metro in Gurgaon",
  "spacious villa with private garden in Sector 47",
];

export default function SearchBar({ onSearch, loading }) {
  const [query, setQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const { isListening, transcript, error, isSupported, startListening, stopListening } = useVoiceSearch();

  useEffect(() => {
    if (transcript) setQuery(transcript);
  }, [transcript]);

  const handleSubmit = (q) => {
    const finalQ = q || query;
    if (!finalQ.trim()) return;
    setShowSuggestions(false);
    onSearch(finalQ.trim());
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleSubmit();
  };

  const handleVoiceToggle = () => {
    if (isListening) {
      stopListening();
      if (transcript) handleSubmit(transcript);
    } else {
      startListening();
    }
  };

  return (
    <div className="search-container">
      <div className={`search-bar ${isListening ? "listening" : ""}`}>
        <Search size={20} className="search-icon" />
        <input
          type="text"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setShowSuggestions(true); }}
          onKeyDown={handleKeyDown}
          onFocus={() => setShowSuggestions(true)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
          placeholder={isListening ? "Listening... speak your search" : "Describe your ideal home in plain language..."}
          className="search-input"
        />
        {query && (
          <button className="search-clear" onClick={() => setQuery("")}>
            <X size={16} />
          </button>
        )}
        {isSupported && (
          <button
            className={`voice-btn ${isListening ? "voice-active" : ""}`}
            onClick={handleVoiceToggle}
            title={isListening ? "Stop listening" : "Search by voice"}
          >
            {isListening ? <MicOff size={18} /> : <Mic size={18} />}
            {isListening && <span className="voice-ripple" />}
          </button>
        )}
        <button
          className="search-btn"
          onClick={() => handleSubmit()}
          disabled={loading || !query.trim()}
        >
          {loading ? <Loader size={18} className="spin" /> : "Search"}
        </button>
      </div>

      {error && <p className="voice-error">{error}</p>}
      {isListening && (
        <div className="voice-indicator">
          <span className="voice-wave" /><span className="voice-wave" /><span className="voice-wave" />
          <span className="voice-label">Listening in English (India)...</span>
        </div>
      )}

      {showSuggestions && !query && (
        <div className="suggestions-box">
          <p className="suggestions-label">Try searching for:</p>
          {SUGGESTIONS.map((s, i) => (
            <button
              key={i}
              className="suggestion-item"
              onMouseDown={() => { setQuery(s); handleSubmit(s); }}
            >
              <Search size={13} />
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
