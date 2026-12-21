import React, { useState, useEffect } from "react";
import {
  getAboutCoreValues, saveAboutCoreValue, deleteAboutCoreValue,
  getAboutAdvantages, saveAboutAdvantage, deleteAboutAdvantage,
  getAboutFounder, saveAboutFounder,
  getAboutEcosystemStats, saveAboutEcosystemStats,
} from "../../../lib/cms";
import { FormField, TextInput, TextArea, Toggle } from "../components/FormField";
import SaveButton from "../components/SaveButton";
import { Plus, Trash2, User, Heart, MapPin } from "lucide-react";
import { alertAdminError } from "../../../lib/errorMessages";

const ICON_OPTIONS = [
  "Flag","Zap","Globe","ShieldCheck","Star","Award","MapPin","Users","Clock",
  "Handshake","Lock","Rocket","Heart","CheckCircle","Lightbulb","TrendingUp",
  "BarChart2","Layers","Code","Cpu","Wifi","Server","Database","Phone","Mail",
  "MessageSquare","Target","Compass","Briefcase","Building","DollarSign",
  "CreditCard","Smartphone","Shield","User","Trophy","Plane","Languages",
];

function IconPicker({ value, onChange }) {
  return (
    <select
      value={value || "Star"}
      onChange={(e) => onChange(e.target.value)}
      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
    >
      {ICON_OPTIONS.map((name) => (
        <option key={name} value={name}>{name}</option>
      ))}
    </select>
  );
}

// ── Fondateur ─────────────────────────────────────────────────────────────────
const STATIC_FOUNDER = {
  name: "Mamadou Cellou Kante",
  title: "Fondateur & CEO",
  image: "/Cellou.png",
  linkedinUrl: "https://www.linkedin.com/in/mamadou-cellou-kante",
  quote: "« Je m'appelle Mamadou Cellou Kante... »",
  story: ["", "", ""],
  tags: ["Administrateur Réseaux & Systèmes", "Certifié Cybersécurité", "Entrepreneur Tech"],
};

function FounderSection() {
  const [data, setData]       = useState(null);
  const [saving, setSaving]   = useState(false);
  const [saved, setSaved]     = useState(false);

  useEffect(() => {
    getAboutFounder()
      .then((d) => setData(d || STATIC_FOUNDER))
      .catch(() => setData(STATIC_FOUNDER));
  }, []);

  function update(field, value) {
    setData((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  }

  function updateStory(i, value) {
    setData((prev) => {
      const story = [...(prev.story || [])];
      story[i] = value;
      return { ...prev, story };
    });
    setSaved(false);
  }

  function addParagraph() {
    setData((prev) => ({ ...prev, story: [...(prev.story || []), ""] }));
  }

  function removeParagraph(i) {
    setData((prev) => ({ ...prev, story: prev.story.filter((_, idx) => idx !== i) }));
    setSaved(false);
  }

  async function save() {
    setSaving(true);
    try {
      await saveAboutFounder(data);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      alertAdminError(err, "Échec de l'enregistrement. Vos modifications n'ont pas été sauvegardées.");
    } finally {
      setSaving(false);
    }
  }

  if (!data) return <div className="text-gray-400 text-sm py-8 text-center">Chargement...</div>;

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">Informations de base</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <FormField label="Nom">
            <TextInput value={data.name || ""} onChange={(v) => update("name", v)} placeholder="Mamadou Cellou Kante" />
          </FormField>
          <FormField label="Titre / Poste">
            <TextInput value={data.title || ""} onChange={(v) => update("title", v)} placeholder="Fondateur & CEO" />
          </FormField>
          <FormField label="Chemin image (ex: /Cellou.png)">
            <TextInput value={data.image || ""} onChange={(v) => update("image", v)} placeholder="/Cellou.png" />
          </FormField>
          <FormField label="URL LinkedIn">
            <TextInput value={data.linkedinUrl || ""} onChange={(v) => update("linkedinUrl", v)} placeholder="https://linkedin.com/in/..." />
          </FormField>
        </div>
        <div className="mt-4">
          <FormField label="Citation">
            <TextArea value={data.quote || ""} onChange={(v) => update("quote", v)} rows={3} placeholder="« Citation... »" />
          </FormField>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-gray-700">Paragraphes de l'histoire</h3>
          <button
            onClick={addParagraph}
            className="inline-flex items-center gap-1.5 bg-orange-500 hover:bg-orange-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium"
          >
            <Plus size={12} /> Ajouter
          </button>
        </div>
        <div className="space-y-2">
          {(data.story || []).map((para, i) => (
            <div key={i} className="flex gap-2 items-start">
              <div className="flex-1">
                <TextArea value={para} onChange={(v) => updateStory(i, v)} rows={2} placeholder={`Paragraphe ${i + 1}...`} />
              </div>
              <button onClick={() => removeParagraph(i)} className="text-red-400 hover:text-red-600 p-1.5 mt-1 flex-shrink-0">
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <FormField label="Tags (un par ligne)">
          <TextArea
            value={(data.tags || []).join("\n")}
            onChange={(v) => update("tags", v.split("\n").filter(Boolean))}
            rows={3}
            placeholder={"Administrateur Réseaux & Systèmes\nCertifié Cybersécurité\nEntrepreneur Tech"}
          />
        </FormField>
      </div>

      <div className="flex justify-end">
        <SaveButton loading={saving} saved={saved} onClick={save} label="Sauvegarder le fondateur" />
      </div>
    </div>
  );
}

// ── Valeurs ───────────────────────────────────────────────────────────────────
function ValuesSection() {
  const [items, setItems]   = useState([]);
  const [saving, setSaving] = useState(null);
  const [saved, setSaved]   = useState(null);

  useEffect(() => {
    getAboutCoreValues(false).then((d) => setItems(d || [])).catch(() => {});
  }, []);

  function update(id, field, value) {
    setItems((prev) => prev.map((m) => m.id === id ? { ...m, [field]: value } : m));
    setSaved(null);
  }

  async function save(item) {
    setSaving(item.id);
    try {
      const updated = await saveAboutCoreValue(item);
      setItems((prev) => prev.map((m) => m.id === item.id ? updated : m));
      setSaved(item.id);
      setTimeout(() => setSaved(null), 2500);
    } catch (err) {
      alertAdminError(err, "Échec de l'enregistrement. Vos modifications n'ont pas été sauvegardées.");
    } finally {
      setSaving(null);
    }
  }

  async function addNew() {
    const created = await saveAboutCoreValue({
      sort_order: items.length + 1, active: true,
      icon: "Star", title: "Nouvelle valeur", description: "Description...",
    });
    setItems((prev) => [...prev, created]);
  }

  async function remove(id) {
    if (!confirm("Supprimer cette valeur ?")) return;
    await deleteAboutCoreValue(id);
    setItems((prev) => prev.filter((m) => m.id !== id));
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center">
            <Heart size={14} color="white" />
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900">Valeurs fondamentales</h2>
            <p className="text-xs text-gray-500">Grille de 6 valeurs sur la page À propos</p>
          </div>
        </div>
        <button
          onClick={addNew}
          className="inline-flex items-center gap-1.5 bg-orange-500 hover:bg-orange-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium"
        >
          <Plus size={14} /> Ajouter
        </button>
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.id} className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="grid sm:grid-cols-3 gap-3 mb-3">
              <FormField label="Icône">
                <IconPicker value={item.icon} onChange={(v) => update(item.id, "icon", v)} />
              </FormField>
              <FormField label="Titre">
                <TextInput value={item.title} onChange={(v) => update(item.id, "title", v)} placeholder="Innovation" />
              </FormField>
              <FormField label="Ordre">
                <input
                  type="number"
                  value={item.sort_order || 0}
                  onChange={(e) => update(item.id, "sort_order", parseInt(e.target.value))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                />
              </FormField>
            </div>
            <FormField label="Description">
              <TextArea value={item.description} onChange={(v) => update(item.id, "description", v)} rows={2} placeholder="Description de la valeur..." />
            </FormField>
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
              <Toggle checked={item.active} onChange={(v) => update(item.id, "active", v)} label="Visible" />
              <div className="flex items-center gap-2">
                <SaveButton loading={saving === item.id} saved={saved === item.id} onClick={() => save(item)} label="Sauver" />
                <button onClick={() => remove(item.id)} className="text-red-400 hover:text-red-600 p-1.5">
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          </div>
        ))}
        {items.length === 0 && (
          <div className="text-center py-12 text-gray-400 text-sm bg-white rounded-xl border border-dashed border-gray-200">
            Aucune valeur. Cliquez sur "Ajouter" pour commencer.
          </div>
        )}
      </div>
    </div>
  );
}

// ── Pourquoi Guinée ? ─────────────────────────────────────────────────────────
function WhyGuineaSection() {
  const [advantages, setAdvantages]         = useState([]);
  const [savingAdv, setSavingAdv]           = useState(null);
  const [savedAdv, setSavedAdv]             = useState(null);
  const [ecoStats, setEcoStats]             = useState([]);
  const [savingEco, setSavingEco]           = useState(false);
  const [savedEco, setSavedEco]             = useState(false);

  useEffect(() => {
    getAboutAdvantages(false).then((d) => setAdvantages(d || [])).catch(() => {});
    getAboutEcosystemStats().then((d) => setEcoStats(d || [])).catch(() => {});
  }, []);

  function updateAdv(id, field, value) {
    setAdvantages((prev) => prev.map((m) => m.id === id ? { ...m, [field]: value } : m));
    setSavedAdv(null);
  }

  async function saveAdv(item) {
    setSavingAdv(item.id);
    try {
      const updated = await saveAboutAdvantage(item);
      setAdvantages((prev) => prev.map((m) => m.id === item.id ? updated : m));
      setSavedAdv(item.id);
      setTimeout(() => setSavedAdv(null), 2500);
    } catch (err) {
      alertAdminError(err, "Échec de l'enregistrement. Vos modifications n'ont pas été sauvegardées.");
    } finally {
      setSavingAdv(null);
    }
  }

  async function addAdv() {
    const created = await saveAboutAdvantage({
      sort_order: advantages.length + 1, active: true,
      icon: "MapPin", title: "Nouvel avantage", stats: "Statistique", description: "Description...",
    });
    setAdvantages((prev) => [...prev, created]);
  }

  async function removeAdv(id) {
    if (!confirm("Supprimer cet avantage ?")) return;
    await deleteAboutAdvantage(id);
    setAdvantages((prev) => prev.filter((m) => m.id !== id));
  }

  function updateEcoStat(i, field, value) {
    setEcoStats((prev) => prev.map((s, idx) => idx === i ? { ...s, [field]: value } : s));
    setSavedEco(false);
  }

  async function saveEco() {
    setSavingEco(true);
    try {
      await saveAboutEcosystemStats(ecoStats);
      setSavedEco(true);
      setTimeout(() => setSavedEco(false), 2500);
    } catch (err) {
      alertAdminError(err, "Échec de l'enregistrement. Vos modifications n'ont pas été sauvegardées.");
    } finally {
      setSavingEco(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Advantages */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-secondary rounded-lg flex items-center justify-center">
              <MapPin size={14} color="white" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900">Avantages de la Guinée</h2>
              <p className="text-xs text-gray-500">6 avantages en grille sur la page À propos</p>
            </div>
          </div>
          <button
            onClick={addAdv}
            className="inline-flex items-center gap-1.5 bg-orange-500 hover:bg-orange-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium"
          >
            <Plus size={14} /> Ajouter
          </button>
        </div>
        <div className="space-y-3">
          {advantages.map((item) => (
            <div key={item.id} className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="grid sm:grid-cols-5 gap-3 mb-3">
                <FormField label="Icône">
                  <IconPicker value={item.icon} onChange={(v) => updateAdv(item.id, "icon", v)} />
                </FormField>
                <FormField label="Titre">
                  <TextInput value={item.title} onChange={(v) => updateAdv(item.id, "title", v)} placeholder="Emplacement Stratégique" />
                </FormField>
                <FormField label="Statistique">
                  <TextInput value={item.stats || ""} onChange={(v) => updateAdv(item.id, "stats", v)} placeholder="400M+ personnes" />
                </FormField>
                <FormField label="Source (si chiffre externe)">
                  <TextInput value={item.source || ""} onChange={(v) => updateAdv(item.id, "source", v)} placeholder="ECOWAS, 2024" />
                </FormField>
                <FormField label="Ordre">
                  <input
                    type="number"
                    value={item.sort_order || 0}
                    onChange={(e) => updateAdv(item.id, "sort_order", parseInt(e.target.value))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                  />
                </FormField>
              </div>
              <FormField label="Description">
                <TextArea value={item.description} onChange={(v) => updateAdv(item.id, "description", v)} rows={2} placeholder="Description de l'avantage..." />
              </FormField>
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                <Toggle checked={item.active} onChange={(v) => updateAdv(item.id, "active", v)} label="Visible" />
                <div className="flex items-center gap-2">
                  <SaveButton loading={savingAdv === item.id} saved={savedAdv === item.id} onClick={() => saveAdv(item)} label="Sauver" />
                  <button onClick={() => removeAdv(item.id)} className="text-red-400 hover:text-red-600 p-1.5">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Ecosystem stats */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-gray-900">Statistiques écosystème</h2>
            <p className="text-xs text-gray-500">Indicateurs affichés en grille — n'en garder que si une source réelle est citée</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
          {ecoStats.map((stat, i) => (
            <div key={i} className="grid sm:grid-cols-4 gap-3 pb-3 border-b border-gray-100 last:border-0 last:pb-0">
              <FormField label="Icône">
                <IconPicker value={stat.icon} onChange={(v) => updateEcoStat(i, "icon", v)} />
              </FormField>
              <FormField label="Valeur">
                <TextInput value={stat.value || ""} onChange={(v) => updateEcoStat(i, "value", v)} placeholder="150+" />
              </FormField>
              <FormField label="Libellé">
                <TextInput value={stat.label || ""} onChange={(v) => updateEcoStat(i, "label", v)} placeholder="Startups Technologiques" />
              </FormField>
              <FormField label="Source (affichée en petit sous le chiffre)">
                <TextInput value={stat.source || ""} onChange={(v) => updateEcoStat(i, "source", v)} placeholder="DataReportal, Digital 2024" />
              </FormField>
            </div>
          ))}
        </div>
        <div className="flex justify-end mt-3">
          <SaveButton loading={savingEco} saved={savedEco} onClick={saveEco} label="Sauvegarder les stats" />
        </div>
      </div>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
const TABS = [
  { id: "founder",    label: "Fondateur"        },
  { id: "values",     label: "Valeurs"           },
  { id: "guinea",     label: "Pourquoi Guinée ?" },
];

export default function AboutContentAdmin() {
  const [tab, setTab] = useState("founder");

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">Contenu À propos</h1>
        <p className="text-gray-500 text-sm mt-0.5">Sections dynamiques de la page À propos</p>
      </div>

      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl mb-6 flex-wrap">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              tab === t.id
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "founder" && <FounderSection />}
      {tab === "values"  && <ValuesSection />}
      {tab === "guinea"  && <WhyGuineaSection />}
    </div>
  );
}
