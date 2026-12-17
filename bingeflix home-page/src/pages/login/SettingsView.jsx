import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { ChevronLeft } from "lucide-react";
import { updateUserProfile } from "../../store/bingeflixSlice";
import { Field } from "./AuthOverlay";

/* ============================== SETTINGS VIEW ============================== */

export function SettingsView({ onBack }) {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.bingeflix.user);

  const [firstName, setFirstName] = useState(user?.firstName || "");
  const [lastName, setLastName] = useState(user?.lastName || "");
  const [email, setEmail] = useState(user?.email || "");
  const [savedToast, setSavedToast] = useState(false);

  if (!user) {
    return (
      <section className="settings-wrap">
        <h1 className="page-title">Settings</h1>
        <p className="page-sub">Sign in to manage your BingeFlix account settings.</p>
      </section>
    );
  }

  function handleSave(e) {
    e.preventDefault();
    if (!firstName.trim()) return;
    dispatch(
      updateUserProfile({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim() || null,
      })
    );
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  }

  return (
    <section className="settings-wrap">
      <button className="btn-ghost sm" onClick={onBack} style={{ marginBottom: 16 }}>
        <ChevronLeft size={15} /> Back to My Profile
      </button>
      <h1 className="page-title">Account Settings</h1>
      <p className="page-sub">Update your public display details synced with your cloud profile.</p>

      <form className="settings-card" onSubmit={handleSave}>
        {savedToast && <div className="form-toast ok">Profile changes saved to cloud!</div>}
        <div className="field-row">
          <Field id="setFirst" label="First Name">
            <input id="setFirst" type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
          </Field>
          <Field id="setLast" label="Last Name">
            <input id="setLast" type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} />
          </Field>
        </div>
        <Field id="setUser" label="Username (fixed)">
          <input id="setUser" type="text" value={`@${user.username}`} disabled style={{ opacity: 0.6 }} />
        </Field>
        <Field id="setMobile" label="Verified Mobile">
          <input id="setMobile" type="text" value={`+91 ${user.mobile}`} disabled style={{ opacity: 0.6 }} />
        </Field>
        <Field id="setEmail" label="Email" optional>
          <input id="setEmail" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <button type="submit" className="btn-primary sm" style={{ width: "100%", marginTop: 8 }}>
          Save Changes
        </button>
      </form>
    </section>
  );
}
