import React, { useState, useCallback } from "react";
import { Key, Home, Sparkles } from "lucide-react";
import SearchBar from "./components/SearchBar";
import PropertyCard from "./components/PropertyCard";
import PropertyModal from "./components/PropertyModal";
import ApiKeyModal from "./components/ApiKeyModal";
import FollowUpBanner from "./components/FollowUpBanner";
import { properties as allProperties } from "./data/properties";
import { parseSearchQuery, filterAndRankProperties, generateFollowUpQuestion } from "./utils/api";
import "./App.css";

export default function App() {
  const [apiKey, setApiKey] = useState(localStorage.getItem("360ghar_key") || "");
  const [showApiModal, setShowApiModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [parsedFilters, setParsedFilters] = useState(null);
  const [results, setResults] = useState(allProperties.map(p => ({ ...p, matchReasons: p.tags })));
  const [loading, setLoading] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [searchError, setSearchError] = useState("");
  const [followUpQuestion, setFollowUpQuestion] = useState("");
  const [hasSearched, setHasSearched] = useState(false);
  const [filterSummary, setFilterSummary] = useState("");

  const handleSaveKey = (key) => {
    setApiKey(key);
    localStorage.setItem("360ghar_key", key);
    setShowApiModal(false);
  };

  const handleSearch = useCallback(async (query) => {
    setSearchQuery(query);
    setLoading(true);
    setSearchError("");
    setFollowUpQuestion("");
    setHasSearched(true);

    let filters = null;
    let summary = "";

    if (apiKey) {
      try {
        filters = await parseSearchQuery(query, apiKey);
        if (filters?.summary) {
          summary = filters.summary;
          setFilterSummary(summary);
        }
        // Generate follow-up question in background
        generateFollowUpQuestion(query, filters, apiKey)
          .then(q => { if (q && q.trim()) setFollowUpQuestion(q.trim()); })
          .catch(() => {});
      } catch (e) {
        setSearchError("AI parsing failed — showing keyword-based results. Check your API key.");
        // Fallback: basic keyword matching
        filters = buildBasicFilters(query);
      }
    } else {
      // Fallback without AI
      filters = buildBasicFilters(query);
      setFilterSummary("");
    }

    const ranked = filterAndRankProperties(allProperties, filters);
    setResults(ranked.length > 0 ? ranked : allProperties.map(p => ({ ...p, matchReasons: p.tags })));
    setParsedFilters(filters);
    setLoading(false);
  }, [apiKey]);

  function buildBasicFilters(query) {
    const q = query.toLowerCase();
    const bhkMatch = q.match(/(\d)\s*bhk/);
    const priceMatch = q.match(/under\s*(\d+)\s*(lakh|cr|crore)?/);
    const sectorMatch = q.match(/sector\s*(\d+)/ig);
    return {
      bhk: bhkMatch ? parseInt(bhkMatch[1]) : null,
      maxPrice: priceMatch ? parsePrice(priceMatch[1], priceMatch[2]) : null,
      sectors: sectorMatch || [],
      sunlight: q.includes("sunlight") || q.includes("sunny") ? "high" : null,
      nearSchool: q.includes("school"),
      nearMetro: q.includes("metro"),
    };
  }

  function parsePrice(amount, unit) {
    const n = parseInt(amount);
    if (!unit || unit.toLowerCase() === "lakh") return n * 100000;
    if (unit.toLowerCase().startsWith("cr")) return n * 10000000;
    return n * 100000;
  }

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-inner">
          <div className="logo">
            <div className="logo-icon"><Home size={20} /></div>
            <div>
              <span className="logo-text">360<span className="logo-accent">Ghar</span></span>
              <span className="logo-tagline">AI · VR · Real Estate</span>
            </div>
          </div>
          <button
            className={`api-key-btn ${apiKey ? "connected" : ""}`}
            onClick={() => setShowApiModal(true)}
          >
            <Key size={15} />
            {apiKey ? "AI Connected" : "Connect AI"}
          </button>
        </div>
      </header>

      {/* Hero */}
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-badge">
            <Sparkles size={14} />
            India's First AI + VR Property Platform
          </div>
          <h1 className="hero-title">
            Find Your Dream Home<br />
            <span className="hero-accent">Just by Describing It</span>
          </h1>
          <p className="hero-subtitle">
            Type or speak what you're looking for — our AI understands you.
          </p>
          <SearchBar onSearch={handleSearch} loading={loading} />
          {!apiKey && (
            <p className="hero-ai-note">
              <Sparkles size={12} />
              <button onClick={() => setShowApiModal(true)} className="inline-link">
                Connect your free OpenRouter key
              </button>
              {" "}to enable AI-powered search
            </p>
          )}
        </div>
      </section>

      {/* Main Content */}
      <main className="main">
        <div className="main-inner">
          {/* Follow-up AI question */}
          <FollowUpBanner
            question={followUpQuestion}
            onAnswer={(q) => {
              const refined = `${searchQuery}. Also, ${q.replace(/\?$/, "")}`;
              handleSearch(refined);
            }}
            onDismiss={() => setFollowUpQuestion("")}
          />

          {/* Search Error */}
          {searchError && <div className="search-error">{searchError}</div>}

          {/* Results Header */}
          {hasSearched && (
            <div className="results-header">
              <div>
                <h2 className="results-title">
                  {results.length} {results.length === 1 ? "Property" : "Properties"} Found
                </h2>
                {filterSummary && (
                  <p className="results-subtitle">
                    <Sparkles size={12} /> {filterSummary}
                  </p>
                )}
              </div>
              {parsedFilters && (
                <div className="active-filters">
                  {parsedFilters.bhk && <span className="filter-chip">{parsedFilters.bhk}BHK</span>}
                  {parsedFilters.maxPrice && <span className="filter-chip">Under ₹{(parsedFilters.maxPrice / 100000).toFixed(0)}L</span>}
                  {parsedFilters.sectors?.map((s, i) => <span key={i} className="filter-chip">{s}</span>)}
                  {parsedFilters.sunlight === "high" && <span className="filter-chip">Great Sunlight</span>}
                  {parsedFilters.nearSchool && <span className="filter-chip">Near School</span>}
                  {parsedFilters.nearMetro && <span className="filter-chip">Near Metro</span>}
                </div>
              )}
            </div>
          )}

          {!hasSearched && (
            <div className="results-header">
              <h2 className="results-title">All Properties in Gurgaon</h2>
              <p className="results-subtitle">Search above to find your perfect match</p>
            </div>
          )}

          {/* Property Grid */}
          {loading ? (
            <div className="loading-grid">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="skeleton-card">
                  <div className="skeleton skeleton-image" />
                  <div className="skeleton-body">
                    <div className="skeleton skeleton-title" />
                    <div className="skeleton skeleton-line" />
                    <div className="skeleton skeleton-line short" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="property-grid">
              {results.map(p => (
                <PropertyCard
                  key={p.id}
                  property={p}
                  onSelect={setSelectedProperty}
                  isSelected={selectedProperty?.id === p.id}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Modals */}
      {selectedProperty && (
        <PropertyModal
          property={selectedProperty}
          userQuery={searchQuery}
          apiKey={apiKey}
          onClose={() => setSelectedProperty(null)}
        />
      )}
      {showApiModal && (
        <ApiKeyModal onSave={handleSaveKey} onClose={() => setShowApiModal(false)} />
      )}
    </div>
  );
}
