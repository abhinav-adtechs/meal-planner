"use client";

import { useState } from "react";
import Image from "next/image";
import { Plus, Pencil, Trash2, Search, X, Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Ingredient {
  id: string;
  name_en: string;
  name_hi: string;
  name_hi_roman: string;
  image_url?: string | null;
  category: string;
  default_unit: string;
}

const CATEGORIES = ["vegetables", "proteins", "grains", "dairy", "spices", "condiments", "beverages", "other"];
const UNITS = ["kg", "g", "pieces", "liters", "ml", "tbsp", "tsp"];

interface IngredientFormProps {
  initial?: Partial<Ingredient>;
  onSave: (data: Omit<Ingredient, "id">) => Promise<void>;
  onCancel: () => void;
}

function IngredientForm({ initial, onSave, onCancel }: IngredientFormProps) {
  const [form, setForm] = useState({
    name_en: initial?.name_en ?? "",
    name_hi: initial?.name_hi ?? "",
    name_hi_roman: initial?.name_hi_roman ?? "",
    image_url: initial?.image_url ?? "",
    category: initial?.category ?? "vegetables",
    default_unit: initial?.default_unit ?? "kg",
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!form.name_en || !form.name_hi) {
      alert("Name in English and Hindi required");
      return;
    }
    setSaving(true);
    await onSave({ ...form, image_url: form.image_url || null });
    setSaving(false);
  };

  return (
    <div className="bg-white rounded-2xl border border-green-200 p-4 space-y-3 shadow-sm">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-gray-500 mb-1 block">English Name *</label>
          <Input value={form.name_en} onChange={(e) => setForm({ ...form, name_en: e.target.value })} placeholder="e.g. Onion" />
        </div>
        <div>
          <label className="text-xs text-gray-500 mb-1 block">Hindi Name * (देवनागरी)</label>
          <Input value={form.name_hi} onChange={(e) => setForm({ ...form, name_hi: e.target.value })} placeholder="e.g. प्याज" />
        </div>
        <div>
          <label className="text-xs text-gray-500 mb-1 block">Hindi Romanized</label>
          <Input value={form.name_hi_roman} onChange={(e) => setForm({ ...form, name_hi_roman: e.target.value })} placeholder="e.g. Pyaaz" />
        </div>
        <div>
          <label className="text-xs text-gray-500 mb-1 block">Image URL</label>
          <Input value={form.image_url ?? ""} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="https://..." />
        </div>
        <div>
          <label className="text-xs text-gray-500 mb-1 block">Category</label>
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full h-11 rounded-xl border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs text-gray-500 mb-1 block">Default Unit</label>
          <select
            value={form.default_unit}
            onChange={(e) => setForm({ ...form, default_unit: e.target.value })}
            className="w-full h-11 rounded-xl border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
          </select>
        </div>
      </div>
      <div className="flex gap-2 pt-1">
        <Button onClick={handleSave} disabled={saving} className="flex-1">
          {saving ? "Saving..." : <><Check className="w-4 h-4 mr-1" />Save</>}
        </Button>
        <Button variant="secondary" onClick={onCancel} className="flex-1">
          <X className="w-4 h-4 mr-1" />Cancel
        </Button>
      </div>
    </div>
  );
}

export function IngredientsClient({ initialIngredients }: { initialIngredients: Ingredient[] }) {
  const [ingredients, setIngredients] = useState(initialIngredients);
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const filtered = ingredients.filter(
    (i) =>
      i.name_en.toLowerCase().includes(search.toLowerCase()) ||
      i.name_hi.includes(search) ||
      i.name_hi_roman.toLowerCase().includes(search.toLowerCase())
  );

  // Group by category
  const grouped = filtered.reduce((acc, ing) => {
    if (!acc[ing.category]) acc[ing.category] = [];
    acc[ing.category].push(ing);
    return acc;
  }, {} as Record<string, Ingredient[]>);

  const handleAdd = async (data: Omit<Ingredient, "id">) => {
    const res = await fetch("/api/ingredients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const created: Ingredient = await res.json();
    setIngredients((prev) => [...prev, created]);
    setShowAdd(false);
  };

  const handleEdit = async (id: string, data: Omit<Ingredient, "id">) => {
    const res = await fetch(`/api/ingredients/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const updated: Ingredient = await res.json();
    setIngredients((prev) => prev.map((i) => (i.id === id ? updated : i)));
    setEditId(null);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this ingredient? This may affect dishes using it.")) return;
    await fetch(`/api/ingredients/${id}`, { method: "DELETE" });
    setIngredients((prev) => prev.filter((i) => i.id !== id));
  };

  return (
    <div className="px-4 py-5 space-y-4">
      {/* Search + Add */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search ingredients..." className="pl-9" />
        </div>
        <Button onClick={() => setShowAdd(true)} size="icon" className="flex-shrink-0">
          <Plus className="w-5 h-5" />
        </Button>
      </div>

      {/* Add form */}
      {showAdd && (
        <IngredientForm onSave={handleAdd} onCancel={() => setShowAdd(false)} />
      )}

      {/* Grouped list */}
      {Object.entries(grouped).map(([category, items]) => (
        <div key={category}>
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
            {category} ({items.length})
          </h3>
          <div className="space-y-2">
            {items.map((ing) => (
              <div key={ing.id}>
                {editId === ing.id ? (
                  <IngredientForm
                    initial={ing}
                    onSave={(data) => handleEdit(ing.id, data)}
                    onCancel={() => setEditId(null)}
                  />
                ) : (
                  <div className="bg-white rounded-2xl border border-gray-100 p-3 flex items-center gap-3">
                    {ing.image_url ? (
                      <div className="relative w-12 h-12 rounded-xl overflow-hidden flex-shrink-0">
                        <Image src={ing.image_url} alt={ing.name_en} fill className="object-cover" sizes="48px" />
                      </div>
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0 text-xl">🥗</div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-gray-800 text-sm">{ing.name_en}</div>
                      <div className="text-xs text-gray-500">{ing.name_hi} · {ing.name_hi_roman}</div>
                      <div className="text-xs text-gray-400">{ing.default_unit}</div>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => setEditId(ing.id)}
                        className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center hover:bg-blue-100 transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5 text-blue-600" />
                      </button>
                      <button
                        onClick={() => handleDelete(ing.id)}
                        className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center hover:bg-red-100 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-red-500" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}

      {filtered.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          <div className="text-4xl mb-2">🥗</div>
          <div>No ingredients found</div>
        </div>
      )}
    </div>
  );
}
