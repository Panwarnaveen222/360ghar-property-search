import React from "react";
import { MapPin, Maximize2, IndianRupee, Zap, Eye } from "lucide-react";

export default function PropertyCard({ property, onSelect, isSelected }) {
  const topReasons = property.matchReasons?.slice(0, 2) || property.tags?.slice(0, 2) || [];

  return (
    <div
      className={`property-card ${isSelected ? "selected" : ""}`}
      onClick={() => onSelect(property)}
    >
      <div className="card-image-wrap">
        <img
          src={property.image}
          alt={property.title}
          className="card-image"
          onError={(e) => {
            e.target.src = `https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600&q=80`;
          }}
        />
        <div className="card-image-overlay" />
        <div className="card-badges-top">
          {property.virtualTour && (
            <span className="badge badge-vr">
              <Eye size={10} /> 360°
            </span>
          )}
          <span className="badge badge-type">{property.type}</span>
        </div>
        <div className="card-price-tag">
          {property.priceDisplay}
        </div>
      </div>

      <div className="card-body">
        <h3 className="card-title">{property.title}</h3>

        <div className="card-meta">
          <span className="card-meta-item">
            <Maximize2 size={12} />
            {property.bhk}BHK · {property.area} sq ft
          </span>
          <span className="card-meta-item">
            <MapPin size={12} />
            {property.sector}, {property.locality}
          </span>
        </div>

        {topReasons.length > 0 && (
          <div className="match-reasons">
            {topReasons.map((reason, i) => (
              <span key={i} className="match-badge">
                <Zap size={10} />
                {reason}
              </span>
            ))}
          </div>
        )}

        <div className="card-footer">
          <span className="card-furnished">{property.furnished}</span>
          <button className="card-cta" onClick={(e) => { e.stopPropagation(); onSelect(property); }}>
            View Details
          </button>
        </div>
      </div>
    </div>
  );
}
