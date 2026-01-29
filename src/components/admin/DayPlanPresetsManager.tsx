import { useState, useEffect } from 'react';
import { presetsApi } from '../../services/dayplan/presets.service';
import { useUser } from '../../contexts/UserContext';

export default function DayPlanPresetsManager() {
  const { currentUser } = useUser();
  const [presets, setPresets] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ key: '', name: '', description: '', scene_types: '[]', default_values: '{}' });
  const [formErrors, setFormErrors] = useState<string[]>([]);

  useEffect(() => {
    load();
  }, []);

  // Real-time form validation
  React.useEffect(() => {
    const errs: string[] = [];
    if (!form.key || !/^[a-z0-9_-]+$/.test(form.key)) errs.push('Nieprawidłowy klucz: użyj małych liter, cyfr, - lub _');
    if (!form.name) errs.push('Nazwa jest wymagana');
    try {
      JSON.parse(form.scene_types || '[]');
    } catch (e) {
      errs.push('Scene types: nieprawidłowy JSON');
    }
    try {
      JSON.parse(form.default_values || '{}');
    } catch (e) {
      errs.push('Default values: nieprawidłowy JSON');
    }
    setFormErrors(errs);
  }, [form]);
  async function load() {
    setLoading(true);
    try {
      const list = await presetsApi.list();
      setPresets(list || []);
    } catch (e) {
      setPresets([]);
    } finally { setLoading(false); }
  }

  if (!currentUser || currentUser.type !== 'admin') {
    return <div className="text-sm text-gray-500">Tylko administratorzy mogą zarządzać presetami.</div>;
  }

  function openCreate() {
    setEditing(null);
    setForm({ key: '', name: '', description: '', scene_types: '[]', default_values: '{}' });
    setFormErrors([]);
    setShowModal(true);
  }

  function openEdit(p: any) {
    setEditing(p);
    setForm({ key: p.key, name: p.name, description: p.description || '', scene_types: JSON.stringify(p.scene_types || []), default_values: JSON.stringify(p.default_values || {}, null, 2) });
    setFormErrors([]);
    setShowModal(true);
  }

  async function save() {
    try {
      // Basic validation
      if (!form.key || !/^[a-z0-9_-]+$/.test(form.key)) return alert('Nieprawidłowy klucz: użyj małych liter, cyfr, - lub _');
      if (!form.name) return alert('Nazwa jest wymagana');

      // Validate JSON fields
      let parsedSceneTypes: any;
      let parsedDefaults: any;
      try {
        parsedSceneTypes = JSON.parse(form.scene_types || '[]');
      } catch (e) {
        return alert('Invalid JSON in Scene types');
      }
      try {
        parsedDefaults = JSON.parse(form.default_values || '{}');
      } catch (e) {
        return alert('Invalid JSON in Default values');
      }

      const payload: any = {
        key: form.key,
        name: form.name,
        description: form.description,
        scene_types: parsedSceneTypes,
        default_values: parsedDefaults,
      };

      const headers: any = { 'Content-Type': 'application/json' };
      const token = localStorage.getItem('authToken');
      if (token) headers['Authorization'] = `Bearer ${token}`;

      if (editing) {
        const resp = await fetch(`/api/dayplan/presets/${editing.id}`, { method: 'PUT', headers, body: JSON.stringify(payload) });
        if (!resp.ok) {
          const err = await resp.json().catch(() => ({ message: resp.statusText }));
          throw new Error(err.message || 'Błąd aktualizacji');
        }
        alert('Zaktualizowano preset');
      } else {
        const resp = await fetch('/api/dayplan/presets', { method: 'POST', headers, body: JSON.stringify(payload) });
        if (!resp.ok) {
          const err = await resp.json().catch(() => ({ message: resp.statusText }));
          throw new Error(err.message || 'Błąd tworzenia');
        }
        alert('Dodano preset');
      }
      setShowModal(false);
      load();
    } catch (e: any) {
      alert('Błąd walidacji lub sieci - ' + (e.message || 'sprawdź JSON i dane'));
    }
  }

  async function remove(p: any) {
    if (!confirm('Usuń preset?')) return;
    try {
      const headers: any = { 'Content-Type': 'application/json' };
      const token = localStorage.getItem('authToken');
      if (token) headers['Authorization'] = `Bearer ${token}`;
      const resp = await fetch(`/api/dayplan/presets/${p.id}`, { method: 'DELETE', headers });
      if (!resp.ok) {
        const err = await resp.json().catch(() => ({ message: resp.statusText }));
        throw new Error(err.message || 'Błąd usuwania');
      }
      load();
      alert('Usunięto');
    } catch (e: any) { alert('Błąd usuwania - ' + (e.message || '')); }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-semibold">Day Plan Presets</h4>
        <div className="flex gap-2">
          <button className="px-3 py-1 bg-green-600 text-white rounded" onClick={openCreate}>Dodaj preset</button>
          <button className="px-3 py-1 bg-gray-100 rounded" onClick={load}>Odśwież</button>
        </div>
      </div>

      {loading ? (
        <div>Ładowanie...</div>
      ) : presets.length === 0 ? (
        <div className="text-sm text-gray-500">Brak presetów.</div>
      ) : (
        <div className="space-y-2">
          {presets.map(p => (
            <div key={p.id} className="flex items-center justify-between p-2 bg-white rounded border">
              <div>
                <div className="font-medium">{p.name} <span className="text-xs text-gray-400">({p.key})</span></div>
                <div className="text-sm text-gray-500">{p.description}</div>
              </div>
              <div className="flex gap-2">
                <button className="text-sm text-blue-600" onClick={() => openEdit(p)}>Edytuj</button>
                <button className="text-sm text-red-600" onClick={() => remove(p)}>Usuń</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-lg p-6 w-2/3 max-w-2xl">
            <h3 className="text-lg font-semibold mb-3">{editing ? 'Edytuj preset' : 'Nowy preset'}</h3>
            <div className="grid grid-cols-2 gap-3">
              <label>
                Key
                <input className="w-full" value={form.key} onChange={e => setForm({...form, key: e.target.value})} />
              </label>
              <label>
                Name
                <input className="w-full" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
              </label>
              <label className="col-span-2">
                Description
                <input className="w-full" value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
              </label>
              <label className="col-span-2">
                Scene types (JSON array)
                <textarea className="w-full h-20" value={form.scene_types} onChange={e => setForm({...form, scene_types: e.target.value})} />
              </label>
              <label className="col-span-2">
                Default values (JSON)
                <textarea className="w-full h-36" value={form.default_values} onChange={e => setForm({...form, default_values: e.target.value})} />
              </label>
            </div>

            {formErrors.length > 0 && (
              <div className="p-2 bg-yellow-50 border border-yellow-100 rounded text-sm text-yellow-800 mb-3">
                <strong>Proszę poprawić:</strong>
                <ul className="mt-1 ml-4 list-disc">
                  {formErrors.map((e, i) => <li key={i}>{e}</li>)}
                </ul>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 mt-4">
              <button className="px-3 py-1" onClick={() => setShowModal(false)}>Anuluj</button>
              <button className="px-3 py-1 bg-indigo-600 text-white rounded" onClick={save} disabled={formErrors.length > 0}>Zapisz</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
