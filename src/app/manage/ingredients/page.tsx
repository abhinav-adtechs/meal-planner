import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ArrowLeft } from "lucide-react";
import { IngredientsClient } from "./IngredientsClient";

export const revalidate = 0;

async function getIngredients() {
  try {
    return await prisma.ingredient.findMany({
      orderBy: [{ category: "asc" }, { name_en: "asc" }],
    });
  } catch {
    return [];
  }
}

export default async function ManageIngredientsPage() {
  const ingredients = await getIngredients();

  return (
    <div className="min-h-screen bg-[#fafaf8]">
      <div className="bg-white border-b border-gray-100 px-4 pt-12 pb-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2 -ml-2 rounded-xl hover:bg-gray-100 transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </Link>
          <div>
            <h1 className="font-semibold text-gray-900">Manage Ingredients</h1>
            <p className="text-sm text-gray-500">{ingredients.length} ingredients</p>
          </div>
        </div>
      </div>
      <IngredientsClient initialIngredients={ingredients} />
    </div>
  );
}
