import React, { useState, useEffect } from "react";
import { X, MapPin, Maximize2, BedDouble, Building2, Sun, Car, Wifi, Star, Eye, Loader } from "lucide-react";
import { generatePropertySummary } from "../utils/api";

export default function PropertyModal({ property, userQuery, apiKey, onClose }) {
  const [summary, setSummary] = useState("");
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [summaryError, setSummaryError] = useState("");

  useEffect(() => {
    if (!property) return;
    const fetchSummary = async () => {
      if (!apiKey) {
        setSummary("Add your OpenRouter API key to see AI-powered property insights.");
        return;
      }
      setLoadingSummary(true);
      setSummaryError("");
      try {
        const s = await generatePropertySummary(property, userQuery || "a great property in Gurgaon", apiKey);
        setSummary(s);
      } catch (e) {
        setSummaryError("Could not load AI summary. Check your API key.");
      } finally {
        setLoadingSummary(false);
      }
    };
    fetchSummary();
  }, [property, userQuery, apiKey]);

  if (!property) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}><X size={20} /></button>

        <div className="modal-image-wrap">
          <img
            src={property.image}
            alt={property.title}
            className="modal-image"
            onError={(e) => { e.target.src = `https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600&q=80`; }}
          />
          <div className="modal-image-gradient" />
          <div className="modal-price-badge">{property.priceDisplay}</div>
          {property.virtualTour && (
            <div className="modal-vr-badge"><Eye size={14} /> 360° Tour Available</div>
          )}
        </div>

        <div className="modal-body">
          <div className="modal-header">
            <div>
              <h2 className="modal-title">{property.title}</h2>
              <p className="modal-location"><MapPin size={14} /> {property.sector}, {property.locality}, Gurgaon</p>
            </div>
            <div className="modal-score-wrap">
              {property.score > 0 && (
                <div className="modal-score">
                  <Star size={14} fill="currentColor" />
                  {property.score}% match
                </div>
              )}
            </div>
          </div>

          {/* AI Summary */}
          <div className="ai-summary-box">
            <div className="ai-summary-label">
              <span className="ai-dot" />
              AI Match Analysis
            </div>
            {loadingSummary ? (
              <div className="ai-loading">
                <Loader size={16} className="spin" />
                <span>Analyzing why this fits your search...</span>
              </div>
            ) : summaryError ? (
              <p className="ai-error">{summaryError}</p>
            ) : (
              <p className="ai-summary-text">{summary}</p>
            )}
          </div>

          {/* Key Details */}
          <div className="modal-details-grid">
            <div className="detail-item">
              <BedDouble size={16} />
              <span>{property.bhk}BHK</span>
            </div>
            <div className="detail-item">
              <Maximize2 size={16} />
              <span>{property.area} sq ft</span>
            </div>
            <div className="detail-item">
              <Building2 size={16} />
              <span>Floor {property.floor}</span>
            </div>
            <div className="detail-item">
              <Sun size={16} />
              <span>{property.facing} Facing</span>
            </div>
            <div className="detail-item">
              <Car size={16} />
              <span>{property.furnished}</span>
            </div>
            <div className="detail-item">
              <Wifi size={16} />
              <span>{property.possession}</span>
            </div>
          </div>

          {/* Amenities */}
          <div className="modal-section">
            <h4 className="modal-section-title">Amenities</h4>
            <div className="amenities-list">
              {property.amenities.map((a, i) => (
                <span key={i} className="amenity-tag">{a}</span>
              ))}
            </div>
          </div>

          {/* Nearby */}
          <div className="modal-section">
            <h4 className="modal-section-title">What's Nearby</h4>
            <div className="nearby-list">
              {property.nearby.map((n, i) => (
                <div key={i} className="nearby-item">
                  <MapPin size={12} />
                  <span>{n}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Match Reasons */}
          {property.matchReasons?.length > 0 && (
            <div className="modal-section">
              <h4 className="modal-section-title">Why It Matches Your Search</h4>
              <div className="reasons-list">
                {property.matchReasons.map((r, i) => (
                  <span key={i} className="reason-tag">✓ {r}</span>
                ))}
              </div>
            </div>
          )}

          <button className="modal-cta">Schedule a 360° Virtual Tour</button>
        </div>
      </div>
    </div>
  );
}
