"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useWizard } from "./WizardContext";
import { Step1Dishes } from "./Step1Dishes";
import { Step2Folks } from "./Step2Folks";
import { Step3Kitchen } from "./Step3Kitchen";
import { Step4Prompt } from "./Step4Prompt";
import { cn } from "@/lib/utils";

const STEPS = [
  { number: 1, label: "Food" },
  { number: 2, label: "People" },
  { number: 3, label: "Kitchen" },
  { number: 4, label: "Order" },
];

export function WizardShell() {
  const { state } = useWizard();

  return (
    <div className="flex flex-col h-screen bg-[#fafaf8]">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-4 pt-12 pb-3 flex-shrink-0">
        <div className="flex items-center gap-3 mb-3">
          <Link href="/" className="p-2 -ml-2 rounded-xl hover:bg-gray-100 transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </Link>
          <h1 className="font-semibold text-gray-900">New Meal Plan</h1>
        </div>

        {/* Step indicator */}
        <div className="flex items-center">
          {STEPS.map((step, i) => (
            <div key={step.number} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    "w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors",
                    state.step > step.number
                      ? "bg-green-500 text-white"
                      : state.step === step.number
                      ? "bg-green-600 text-white ring-4 ring-green-100"
                      : "bg-gray-100 text-gray-400"
                  )}
                >
                  {state.step > step.number ? "✓" : step.number}
                </div>
                <span
                  className={cn(
                    "text-[10px] mt-0.5 font-medium",
                    state.step >= step.number ? "text-green-600" : "text-gray-400"
                  )}
                >
                  {step.label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div
                  className={cn(
                    "flex-1 h-0.5 mx-1 mb-3 transition-colors",
                    state.step > step.number ? "bg-green-400" : "bg-gray-200"
                  )}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Step content */}
      <div className="flex-1 overflow-hidden flex flex-col">
        {state.step === 1 && <Step1Dishes />}
        {state.step === 2 && <Step2Folks />}
        {state.step === 3 && <Step3Kitchen />}
        {state.step === 4 && <Step4Prompt />}
      </div>
    </div>
  );
}
