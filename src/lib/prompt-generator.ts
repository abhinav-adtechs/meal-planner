import { format } from "date-fns";

export interface OrderItem {
  name_en: string;
  name_hi: string;
  quantity: number;
  unit: string;
}

export interface DishSummary {
  day: string;
  date: string;
  dishes: string[];
}

export interface PromptData {
  batchLabel: string;
  orderItems: OrderItem[];
  dishSummary: DishSummary[];
}

export function generateInstamrtPrompt(data: PromptData): string {
  const itemLines = data.orderItems
    .map((item) => `- ${item.name_en} (${item.name_hi}) – ${formatQty(item.quantity, item.unit)}`)
    .join("\n");

  const dishLines = data.dishSummary
    .map((d) => `  ${d.day} (${d.date}): ${d.dishes.join(", ")}`)
    .join("\n");

  return `Please order the following on Instamart. Search each item by name and add the exact quantity to the cart. Only add/update items in the cart — I will handle the checkout myself.

ITEMS TO ORDER:
${itemLines}

MEAL PLAN — ${data.batchLabel}:
${dishLines}

Note: Search item names one by one, select the best match, set the quantity, and add to cart. Do not checkout.`;
}

function formatQty(quantity: number, unit: string): string {
  // Round to 2 decimal places and remove trailing zeros
  const rounded = Math.round(quantity * 100) / 100;
  return `${rounded} ${unit}`;
}
