import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { X, Check, FolderPlus, Lock, Globe, Plus } from "lucide-react";
import { getUserKey, DEFAULT_WATCH_LATER_COLLECTION } from "../../utils/helpers";
import { createCollection, toggleTitleInCollection } from "../../store/bingeflixSlice";

/* ============================== COLLECTION PICKER MODAL ============================== */

export function CollectionModal({ movie, onClose }) {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.bingeflix.user);
  const userKey = getUserKey(user);
  const collections = useSelector(
    (state) => state.bingeflix.userActivity[userKey]?.collections || [DEFAULT_WATCH_LATER_COLLECTION]
  );

  const [newName, setNewName] = useState("");
  const [newIsPublic, setNewIsPublic] = useState(false);

  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function handleCreate(e) {
    e.preventDefault();
    if (!newName.trim()) return;
    dispatch(createCollection({ name: newName.trim(), isPublic: newIsPublic, initialMovieId: movie.id }));
    setNewName("");
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="col-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Save to Collection">
        <button className="detail-close" onClick={onClose} aria-label="Close"><X size={16} /></button>
        <span className="rewind-eyebrow">Collections</span>
        <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.4rem", margin: "6px 0 4px" }}>
          Save "{movie.title}"
        </h3>
        <p style={{ color: "var(--text-dim)", fontSize: "0.82rem", margin: 0 }}>
          Choose existing playlists or create a new one.
        </p>

        <div className="col-checklist">
          {collections.map((col) => {
            const checked = col.items.includes(movie.id);
            return (
              <button
                key={col.id}
                type="button"
                className={`col-check-row ${checked ? "active" : ""}`}
                onClick={() => dispatch(toggleTitleInCollection({ collectionId: col.id, movieId: movie.id }))}
              >
                <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  {col.isPublic ? <Globe size={14} color="var(--goodtogo)" /> : <Lock size={14} color="var(--text-dim)" />}
                  <span>{col.name}</span>
                  <span style={{ fontSize: "0.72rem", color: "var(--text-faint)", fontFamily: "var(--font-mono)" }}>
                    ({col.items.length})
                  </span>
                </span>
                <span>{checked ? <Check size={16} color="var(--vermilion)" /> : <Plus size={16} />}</span>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleCreate}>
          <div className="col-create-bar">
            <input
              type="text"
              placeholder="New collection name (e.g. Weekend Sci-Fi)…"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
            <button
              type="button"
              className={`visibility-badge ${newIsPublic ? "public" : ""}`}
              onClick={() => setNewIsPublic((p) => !p)}
              title="Toggle Public or Private"
            >
              {newIsPublic ? <><Globe size={12} /> Public</> : <><Lock size={12} /> Private</>}
            </button>
          </div>
          <button type="submit" className="btn-primary sm" style={{ width: "100%", marginTop: 10 }} disabled={!newName.trim()}>
            <FolderPlus size={14} /> Create &amp; Add Title
          </button>
        </form>
      </div>
    </div>
  );
}

