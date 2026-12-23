"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslations } from "next-intl";

import Image from "next/image";

import { Button } from "@/components/ui";
import { SupportBotChat } from "./support-bot-chat";

export const SupportBotButton = () => {
  const t = useTranslations("assistant.button");
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div id="onboarding-support-btn" className="fixed right-3 -bottom-4 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <SupportBotChat onClose={() => setIsOpen(false)} />
          </motion.div>
        )}
      </AnimatePresence>

      <Button
        onClick={() => setIsOpen((prev) => !prev)}
        className="h-20 w-20 hover:bg-transparent"
        size="icon"
        variant="ghost"
        aria-label={isOpen ? t("close") : t("open")}
      >
        <motion.div
          className="pointer-events-none relative z-10 -mr-2 shrink-0"
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        >
          <Image
            src="/image/support-agent.svg"
            alt={t("imageAlt")}
            width={80}
            height={80}
            className="h-20 w-20"
            priority
          />
        </motion.div>
      </Button>
    </div>
  );
};
