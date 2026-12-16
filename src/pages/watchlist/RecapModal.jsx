import React, { useEffect } from "react";
import { X, ArrowRight } from "lucide-react";
import { VERDICTS } from "../../data/catalog";

/* ============================== RECAP MODAL ============================== */

export function RecapModal({ stats, level, onClose, onExplore }) {
  const favVerdict = VERDICTS.find((v) => v.key === stats.favoriteVerdict);
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="recap-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Your BingeFlix Recap">
        <button className="detail-close" onClick={onClose} aria-label="Close"><X size={18} /></button>
        <span className="rewind-eyebrow">BingeFlix Rewind</span>
        <h2 className="recap-title">Your Tales, So Far</h2>
        <div className="recap-grid">
          <div className="recap-stat"><span className="recap-num">{stats.rated}</span><span>Verdicts Given</span></div>
          <div className="recap-stat"><span className="recap-num">{stats.watchlist}</span><span>On Your Watchlist</span></div>
        </div>
        <div className="recap-row">
          <span>Favourite Verdict</span>
          <span className="recap-highlight">{favVerdict ? `${favVerdict.emoji} ${favVerdict.label}` : "Rate a title to find out"}</span>
        </div>
        <div className="recap-row">
          <span>Go-To Genre</span>
          <span className="recap-highlight">{stats.favoriteGenre || "Still discovering"}</span>
        </div>
        <div className="recap-row">
          <span>Culture Level</span>
          <span className="recap-highlight">{level}</span>
        </div>
        <button className="btn-primary sm" onClick={onExplore} style={{ marginTop: 12, width: "100%", justifyContent: "center" }}>
          Rate More Titles <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}

