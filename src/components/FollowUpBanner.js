import React from "react";
import { MessageCircle, X } from "lucide-react";

export default function FollowUpBanner({ question, onAnswer, onDismiss }) {
  if (!question) return null;

  return (
    <div className="followup-banner">
      <MessageCircle size={18} className="followup-icon" />
      <div className="followup-content">
        <p className="followup-label">AI wants to clarify:</p>
        <p className="followup-question">{question}</p>
      </div>
      <div className="followup-actions">
        <button className="followup-answer" onClick={() => onAnswer(question)}>
          Refine Search
        </button>
        <button className="followup-dismiss" onClick={onDismiss}>
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
