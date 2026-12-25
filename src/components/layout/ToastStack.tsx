"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, AlertCircle, Info } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";

export function ToastStack() {
  const { toasts } = useStore();

  return (
    <div className="fixed bottom-20 right-5 z-50 flex flex-col gap-2.5 max-w-sm pointer-events-none">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className="pointer-events-auto flex items-center gap-2.5 bg-[#242424] text-[#F5F1E8] px-4 py-3 text-xs tracking-wide border border-[#B89B62]/50 shadow-xl"
          >
            {t.type === "success" && <Check className="w-3.5 h-3.5 text-[#D8C7AE] shrink-0" />}
            {t.type === "error" && <AlertCircle className="w-3.5 h-3.5 text-[#E8B2A2] shrink-0" />}
            {t.type === "info" && <Info className="w-3.5 h-3.5 text-[#D8C7AE] shrink-0" />}
            <span>{t.text}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
