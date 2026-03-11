"use client";

import Image from "next/image";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface DishCardProps {
  dish: {
    id: string;
    name_en: string;
    name_hi: string;
    name_hi_roman: string;
    image_url?: string | null;
    is_veg: boolean;
    category: string;
  };
  selected?: boolean;
  onClick?: () => void;
}

export function DishCard({ dish, selected = false, onClick }: DishCardProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "relative flex flex-col rounded-2xl overflow-hidden border-2 transition-all active:scale-95 text-left w-full",
        selected
          ? "border-green-500 shadow-md shadow-green-100"
          : "border-gray-100 hover:border-gray-200"
      )}
    >
      {/* Image */}
      <div className="relative w-full aspect-square bg-gray-100">
        {dish.image_url ? (
          <Image
            src={dish.image_url}
            alt={dish.name_en}
            fill
            className="object-cover"
            sizes="(max-width: 480px) 45vw, 200px"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl">
            🍽️
          </div>
        )}
        {/* Veg/NonVeg badge */}
        <div className={cn(
          "absolute top-2 left-2 w-5 h-5 rounded border-2 flex items-center justify-center",
          dish.is_veg ? "bg-white border-green-600" : "bg-white border-red-500"
        )}>
          <div className={cn(
            "w-2.5 h-2.5 rounded-full",
            dish.is_veg ? "bg-green-600" : "bg-red-500"
          )} />
        </div>
        {/* Selected checkmark */}
        {selected && (
          <div className="absolute top-2 right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow">
            <Check className="w-4 h-4 text-white" strokeWidth={3} />
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-2 bg-white">
        <div className="font-semibold text-gray-800 text-xs leading-tight truncate">{dish.name_en}</div>
        <div className="text-gray-500 text-xs mt-0.5">{dish.name_hi}</div>
        <div className="text-gray-400 text-[10px]">{dish.name_hi_roman}</div>
      </div>
    </button>
  );
}
