"use client";

import { useState, useEffect } from "react";
import { MessageCircle, Copy, Check, Loader2, RefreshCw } from "lucide-react";
import { useWizard } from "./WizardContext";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface OrderItem {
  name_en: string;
  name_hi: string;
  quantity: number;
  unit: string;
}

interface PromptResult {
  promptId: string;
  promptText: string;
  orderItems: OrderItem[];
}

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919999999999";

export function Step4Prompt() {
  const { state, setStep } = useWizard();
  const [result, setResult] = useState<PromptResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generatePrompt = async () => {
    setLoading(true);
    setError(null);
    try {
      // Step 1: Create the meal plan if not already saved
      let mealPlanId = state.meal_plan_id;
      if (!mealPlanId) {
        const planRes = await fetch("/api/meal-plans", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            batch_start: state.batch_start,
            batch_type: state.batch_type,
            days: state.days.map((day) => ({
              date: day.date,
              day_of_week: day.day_of_week,
              is_full_veg: day.is_full_veg,
              num_veg: day.num_veg,
              num_nonveg: day.num_nonveg,
              dish_ids: day.dishes.map((d) => d.dish_id),
            })),
          }),
        });

        if (!planRes.ok) throw new Error("Failed to save meal plan");
        const plan = await planRes.json();
        mealPlanId = plan.id;

        // Save kitchen availability
        const daysWithKitchen = plan.days.map((planDay: { id: string }, i: number) => ({
          id: planDay.id,
          num_veg: state.days[i]?.num_veg ?? 0,
          num_nonveg: state.days[i]?.num_nonveg ?? 0,
          is_full_veg: state.days[i]?.is_full_veg ?? false,
          kitchen_items: state.kitchen_availability
            .filter((ki) => ki.day_index === i)
            .map((ki) => ({ ingredient_id: ki.ingredient_id, is_available: ki.is_available })),
        }));

        await fetch(`/api/meal-plans/${mealPlanId}/days`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ days: daysWithKitchen }),
        });
      }

      // Step 2: Generate prompt
      const promptRes = await fetch("/api/prompts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ meal_plan_id: mealPlanId }),
      });

      if (!promptRes.ok) throw new Error("Failed to generate prompt");
      const { prompt, orderItems } = await promptRes.json();

      setResult({
        promptId: prompt.id,
        promptText: prompt.prompt_text,
        orderItems,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    generatePrompt();
  }, []);

  const handleCopy = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result.promptText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleWhatsApp = async () => {
    if (!result) return;
    const encoded = encodeURIComponent(result.promptText);
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`;
    window.open(url, "_blank");

    // Mark as sent
    await fetch(`/api/prompts/${result.promptId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sent_at: new Date().toISOString() }),
    });
  };

  const formatQty = (qty: number, unit: string) => {
    const rounded = Math.round(qty * 100) / 100;
    return `${rounded} ${unit}`;
  };

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-4 bg-white border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
            <MessageCircle className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">Order Prompt Ready!</h2>
            <p className="text-sm text-gray-500">Send via WhatsApp to Abhinav</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-48 gap-3">
            <Loader2 className="w-8 h-8 text-green-500 animate-spin" />
            <p className="text-sm text-gray-500">Calculating order...</p>
          </div>
        ) : error ? (
          <div className="px-4 py-8 text-center">
            <div className="text-red-500 text-sm mb-4">{error}</div>
            <Button variant="outline" onClick={generatePrompt}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Try Again
            </Button>
          </div>
        ) : result ? (
          <div className="px-4 py-4 space-y-4">
            {/* Order items summary */}
            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                <h3 className="font-semibold text-gray-800 text-sm">Items to Order</h3>
                <span className="text-xs text-gray-400">{result.orderItems.length} items</span>
              </div>
              <div className="divide-y divide-gray-50">
                {result.orderItems.map((item, i) => (
                  <div key={i} className="flex items-center gap-3 px-4 py-2.5">
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-800">{item.name_en}</div>
                      <div className="text-xs text-gray-400">{item.name_hi}</div>
                    </div>
                    <div className="text-sm font-semibold text-green-700">
                      {formatQty(item.quantity, item.unit)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Full prompt preview */}
            <div className="bg-gray-50 rounded-2xl border border-gray-200 p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Full Prompt</h3>
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1 text-xs text-blue-600 font-medium"
                >
                  {copied ? (
                    <><Check className="w-3.5 h-3.5" /> Copied!</>
                  ) : (
                    <><Copy className="w-3.5 h-3.5" /> Copy</>
                  )}
                </button>
              </div>
              <pre className="text-xs text-gray-600 whitespace-pre-wrap font-mono leading-relaxed">
                {result.promptText}
              </pre>
            </div>
          </div>
        ) : null}
      </div>

      {/* Footer */}
      {result && (
        <div className="px-4 pb-6 pt-3 bg-white border-t border-gray-100 space-y-3">
          <Button
            onClick={handleWhatsApp}
            className="w-full bg-[#25D366] hover:bg-[#20ba59] text-white"
            size="lg"
          >
            <MessageCircle className="w-5 h-5 mr-2" />
            Send on WhatsApp
          </Button>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setStep(3)} className="flex-1">
              ← Back
            </Button>
            <Button variant="secondary" onClick={handleCopy} className="flex-1">
              {copied ? <><Check className="w-4 h-4 mr-1" />Copied!</> : <><Copy className="w-4 h-4 mr-1" />Copy Text</>}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
