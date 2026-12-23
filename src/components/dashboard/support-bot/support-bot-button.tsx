"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslations } from "next-intl";

import { HelpButton } from "../onboarding/help-button";
import { SupportBotChat } from "./support-bot-chat";

export const SupportBotButton = () => {
  const t = useTranslations("assistant.button");
  const [isOpen, setIsOpen] = useState(false);
  const chatId = useId();

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id={chatId}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <SupportBotChat onClose={() => setIsOpen(false)} />
          </motion.div>
        )}
      </AnimatePresence>
      <HelpButton
        label={t("label")}
        aria-expanded={isOpen}
        aria-controls={isOpen ? chatId : undefined}
        onClick={() => setIsOpen((open) => !open)}
      />
    </>
  );
};
