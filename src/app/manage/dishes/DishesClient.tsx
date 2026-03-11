"use client";

import { useState } from "react";
import Image from "next/image";
import { Plus, Pencil, Trash2, Search, X, Check, ChevronDown, ChevronUp, Leaf, Drumstick } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Ingredient {
  id: string;
  name_en: string;
  name_hi: string;
  default_unit: string;
}

interface DishIngredient {
  ingredient_id: string;
  ingredient: Ingredient;
  quantity_per_person: number;
  unit: string;
}

interface Dish {
  id: string;
  name_en: string;
  name_hi: string;
  name_hi_roman: string;
  image_url?: string | null;
  is_veg: boolean;
  category: string;
  ingredients: DishIngredient[];
}

const CATEGORIES = ["breakfast", "lunch", "dinner", "snack"];
const UNITS = ["kg", "g", "pieces", "liters", "ml", "tbsp", "tsp"];

interface DishFormProps {
  initial?: Partial<Dish>;
  allIngredients: Ingredient[];
  onSave: (data: {
    name_en: string; name_hi: string; name_hi_roman: string;
    image_url: string | null; is_veg: boolean; category: string;
    ingredients: Array<{ ingredient_id: string; quantity_per_person: number; unit: string }>;
  }) => Promise<void>;
  onCancel: () => void;
}

function DishForm({ initial, allIngredients, onSave, onCancel }: DishFormProps) {
  const [form, setForm] = useState({
    name_en: initial?.name_en ?? "",
    name_hi: initial?.name_hi ?? "",
    name_hi_roman: initial?.name_hi_roman ?? "",
    image_url: initial?.image_url ?? "",
    is_veg: initial?.is_veg ?? true,
    category: initial?.category ?? "lunch",
  });
  const [dishIngredients, setDishIngredients] = useState<
    Array<{ ingredient_id: string; quantity_per_person: number; unit: string }>
  >(
    (initial?.ingredients ?? []).map((di) => ({
      ingredient_id: di.ingredient_id,
      quantity_per_person: di.quantity_per_person,
      unit: di.unit,
    }))
  );
  const [saving, setSaving] = useState(false);
  const [ingSearch, setIngSearch] = useState("");

  const filteredIngredients = allIngredients.filter(
    (i) =>
      !dishIngredients.some((di) => di.ingredient_id === i.id) &&
      (i.name_en.toLowerCase().includes(ingSearch.toLowerCase()) ||
        i.name_hi.includes(ingSearch))
  );

  const addIngredient = (ing: Ingredient) => {
    setDishIngredients((prev) => [
      ...prev,
      { ingredient_id: ing.id, quantity_per_person: 0.1, unit: ing.default_unit },
    ]);
    setIngSearch("");
  };

  const removeIngredient = (ingredient_id: string) => {
    setDishIngredients((prev) => prev.filter((di) => di.ingredient_id !== ingredient_id));
  };

  const updateIngredient = (ingredient_id: string, field: "quantity_per_person" | "unit", value: number | string) => {
    setDishIngredients((prev) =>
      prev.map((di) => (di.ingredient_id === ingredient_id ? { ...di, [field]: value } : di))
    );
  };

  const handleSave = async () => {
    if (!form.name_en || !form.name_hi) {
      alert("Name in English and Hindi required");
      return;
    }
    setSaving(true);
    await onSave({ ...form, image_url: form.image_url || null, ingredients: dishIngredients });
    setSaving(false);
  };

  return (
    <div className="bg-white rounded-2xl border border-green-200 p-4 space-y-4 shadow-sm">
      {/* Basic info */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-gray-500 mb-1 block">English Name *</label>
          <Input value={form.name_en} onChange={(e) => setForm({ ...form, name_en: e.target.value })} placeholder="e.g. Dal Tadka" />
        </div>
        <div>
          <label className="text-xs text-gray-500 mb-1 block">Hindi Name * (देवनागरी)</label>
          <Input value={form.name_hi} onChange={(e) => setForm({ ...form, name_hi: e.target.value })} placeholder="e.g. दाल तड़का" />
        </div>
        <div>
          <label className="text-xs text-gray-500 mb-1 block">Hindi Romanized</label>
          <Input value={form.name_hi_roman} onChange={(e) => setForm({ ...form, name_hi_roman: e.target.value })} placeholder="e.g. Dal Tadka" />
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
            {CATEGORIES.map((c) => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs text-gray-500 mb-1 block">Type</label>
          <button
            type="button"
            onClick={() => setForm({ ...form, is_veg: !form.is_veg })}
            className={cn(
              "w-full h-11 rounded-xl border-2 flex items-center justify-center gap-2 text-sm font-medium transition-colors",
              form.is_veg ? "border-green-300 bg-green-50 text-green-700" : "border-orange-300 bg-orange-50 text-orange-700"
            )}
          >
            {form.is_veg ? <><Leaf className="w-4 h-4" />Vegetarian</> : <><Drumstick className="w-4 h-4" />Non-Veg</>}
          </button>
        </div>
      </div>

      {/* Ingredients */}
      <div>
        <label className="text-xs text-gray-500 mb-2 block font-medium">Ingredients (per person)</label>

        {/* Current ingredients */}
        {dishIngredients.length > 0 && (
          <div className="space-y-2 mb-3">
            {dishIngredients.map((di) => {
              const ing = allIngredients.find((i) => i.id === di.ingredient_id);
              return (
                <div key={di.ingredient_id} className="flex items-center gap-2 bg-gray-50 rounded-xl p-2">
                  <span className="text-xs text-gray-700 flex-1 font-medium">{ing?.name_en ?? di.ingredient_id}</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={di.quantity_per_person}
                    onChange={(e) => updateIngredient(di.ingredient_id, "quantity_per_person", parseFloat(e.target.value))}
                    className="w-16 h-8 rounded-lg border border-gray-200 text-xs text-center"
                  />
                  <select
                    value={di.unit}
                    onChange={(e) => updateIngredient(di.ingredient_id, "unit", e.target.value)}
                    className="h-8 rounded-lg border border-gray-200 text-xs px-1"
                  >
                    {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
                  </select>
                  <button onClick={() => removeIngredient(di.ingredient_id)} className="text-red-400 hover:text-red-600">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Search to add */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
          <Input
            value={ingSearch}
            onChange={(e) => setIngSearch(e.target.value)}
            placeholder="Search to add ingredient..."
            className="pl-8 text-xs h-9"
          />
        </div>
        {ingSearch && (
          <div className="mt-1 bg-white border border-gray-200 rounded-xl max-h-32 overflow-y-auto shadow-sm">
            {filteredIngredients.slice(0, 8).map((ing) => (
              <button
                key={ing.id}
                onClick={() => addIngredient(ing)}
                className="w-full flex items-center gap-2 px-3 py-2 hover:bg-gray-50 text-left text-xs"
              >
                <Plus className="w-3.5 h-3.5 text-green-500" />
                <span className="font-medium">{ing.name_en}</span>
                <span className="text-gray-400">{ing.name_hi}</span>
              </button>
            ))}
            {filteredIngredients.length === 0 && (
              <div className="px-3 py-2 text-xs text-gray-400">No ingredients found</div>
            )}
          </div>
        )}
      </div>

      <div className="flex gap-2">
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

export function DishesClient({ initialDishes, allIngredients }: { initialDishes: Dish[]; allIngredients: Ingredient[] }) {
  const [dishes, setDishes] = useState(initialDishes);
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = dishes.filter(
    (d) =>
      d.name_en.toLowerCase().includes(search.toLowerCase()) ||
      d.name_hi.includes(search) ||
      d.name_hi_roman.toLowerCase().includes(search.toLowerCase())
  );

  const grouped = filtered.reduce((acc, dish) => {
    if (!acc[dish.category]) acc[dish.category] = [];
    acc[dish.category].push(dish);
    return acc;
  }, {} as Record<string, Dish[]>);

  const handleAdd = async (data: Parameters<DishFormProps["onSave"]>[0]) => {
    const res = await fetch("/api/dishes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const created: Dish = await res.json();
    setDishes((prev) => [...prev, created]);
    setShowAdd(false);
  };

  const handleEdit = async (id: string, data: Parameters<DishFormProps["onSave"]>[0]) => {
    const res = await fetch(`/api/dishes/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const updated: Dish = await res.json();
    setDishes((prev) => prev.map((d) => (d.id === id ? updated : d)));
    setEditId(null);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this dish?")) return;
    await fetch(`/api/dishes/${id}`, { method: "DELETE" });
    setDishes((prev) => prev.filter((d) => d.id !== id));
  };

  return (
    <div className="px-4 py-5 space-y-4">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search dishes..." className="pl-9" />
        </div>
        <Button onClick={() => setShowAdd(true)} size="icon" className="flex-shrink-0">
          <Plus className="w-5 h-5" />
        </Button>
      </div>

      {showAdd && (
        <DishForm allIngredients={allIngredients} onSave={handleAdd} onCancel={() => setShowAdd(false)} />
      )}

      {Object.entries(grouped).map(([category, items]) => (
        <div key={category}>
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
            {category} ({items.length})
          </h3>
          <div className="space-y-2">
            {items.map((dish) => (
              <div key={dish.id}>
                {editId === dish.id ? (
                  <DishForm
                    initial={dish}
                    allIngredients={allIngredients}
                    onSave={(data) => handleEdit(dish.id, data)}
                    onCancel={() => setEditId(null)}
                  />
                ) : (
                  <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                    <div className="flex items-center gap-3 p-3">
                      {dish.image_url ? (
                        <div className="relative w-14 h-14 rounded-xl overflow-hidden flex-shrink-0">
                          <Image src={dish.image_url} alt={dish.name_en} fill className="object-cover" sizes="56px" />
                        </div>
                      ) : (
                        <div className="w-14 h-14 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0 text-2xl">🍽️</div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-800 text-sm">{dish.name_en}</span>
                          <div className={cn(
                            "w-3.5 h-3.5 rounded border-2 flex items-center justify-center",
                            dish.is_veg ? "border-green-600" : "border-red-500"
                          )}>
                            <div className={cn("w-2 h-2 rounded-full", dish.is_veg ? "bg-green-600" : "bg-red-500")} />
                          </div>
                        </div>
                        <div className="text-xs text-gray-500">{dish.name_hi}</div>
                        <div className="text-xs text-gray-400">{dish.ingredients.length} ingredients</div>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => setExpandedId(expandedId === dish.id ? null : dish.id)}
                          className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center hover:bg-gray-100 transition-colors"
                        >
                          {expandedId === dish.id ? <ChevronUp className="w-3.5 h-3.5 text-gray-500" /> : <ChevronDown className="w-3.5 h-3.5 text-gray-500" />}
                        </button>
                        <button
                          onClick={() => setEditId(dish.id)}
                          className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center hover:bg-blue-100 transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5 text-blue-600" />
                        </button>
                        <button
                          onClick={() => handleDelete(dish.id)}
                          className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center hover:bg-red-100 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-red-500" />
                        </button>
                      </div>
                    </div>

                    {/* Expanded ingredients */}
                    {expandedId === dish.id && dish.ingredients.length > 0 && (
                      <div className="border-t border-gray-50 px-4 py-3">
                        <div className="text-xs font-medium text-gray-500 mb-2">Ingredients per person:</div>
                        <div className="flex flex-wrap gap-2">
                          {dish.ingredients.map((di) => (
                            <span key={di.ingredient_id} className="text-xs bg-gray-100 text-gray-700 rounded-lg px-2 py-1">
                              {di.ingredient.name_en}: {di.quantity_per_person} {di.unit}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}

      {filtered.length === 0 && !showAdd && (
        <div className="text-center py-12 text-gray-400">
          <div className="text-4xl mb-2">🍽️</div>
          <div>No dishes found</div>
        </div>
      )}
    </div>
  );
}
