"use client";

import { useState } from "react";
import { Copy, Check, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919999999999";

interface Props {
  promptId: string;
  promptText: string;
  sentAt: string | null;
}

export function HistoryDetailClient({ promptId, promptText, sentAt }: Props) {
  const [copied, setCopied] = useState(false);
  const [hasSent, setHasSent] = useState(!!sentAt);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(promptText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleWhatsApp = async () => {
    const encoded = encodeURIComponent(promptText);
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`;
    window.open(url, "_blank");

    await fetch(`/api/prompts/${promptId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sent_at: new Date().toISOString() }),
    });
    setHasSent(true);
  };

  return (
    <div className="space-y-3">
      {/* Prompt preview */}
      <div className="bg-gray-50 rounded-2xl border border-gray-200 p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Order Prompt</h3>
          <div className="flex items-center gap-2">
            {hasSent && (
              <span className="text-xs text-green-600 font-medium flex items-center gap-1">
                <MessageCircle className="w-3 h-3" /> Sent
              </span>
            )}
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
        </div>
        <pre className="text-xs text-gray-600 whitespace-pre-wrap font-mono leading-relaxed">
          {promptText}
        </pre>
      </div>

      {/* Actions */}
      <Button
        onClick={handleWhatsApp}
        className="w-full bg-[#25D366] hover:bg-[#20ba59] text-white"
        size="lg"
      >
        <MessageCircle className="w-5 h-5 mr-2" />
        {hasSent ? "Resend on WhatsApp" : "Send on WhatsApp"}
      </Button>
    </div>
  );
}
