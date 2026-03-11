import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ArrowLeft } from "lucide-react";
import { DishesClient } from "./DishesClient";

export const revalidate = 0;

async function getData() {
  try {
    const [dishes, ingredients] = await Promise.all([
      prisma.dish.findMany({
        include: {
          ingredients: { include: { ingredient: true } },
        },
        orderBy: [{ category: "asc" }, { name_en: "asc" }],
      }),
      prisma.ingredient.findMany({ orderBy: { name_en: "asc" } }),
    ]);
    return { dishes, ingredients };
  } catch {
    return { dishes: [], ingredients: [] };
  }
}

export default async function ManageDishesPage() {
  const { dishes, ingredients } = await getData();

  return (
    <div className="min-h-screen bg-[#fafaf8]">
      <div className="bg-white border-b border-gray-100 px-4 pt-12 pb-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2 -ml-2 rounded-xl hover:bg-gray-100 transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </Link>
          <div>
            <h1 className="font-semibold text-gray-900">Manage Dishes</h1>
            <p className="text-sm text-gray-500">{dishes.length} dishes</p>
          </div>
        </div>
      </div>
      <DishesClient initialDishes={dishes} allIngredients={ingredients} />
    </div>
  );
}
