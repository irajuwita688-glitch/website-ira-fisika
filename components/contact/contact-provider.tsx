"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { ContactDialog } from "@/components/contact/contact-dialog";

type ContactContextValue = {
  isOpen: boolean;
  openContact: () => void;
  closeContact: () => void;
};

const ContactContext = createContext<ContactContextValue | null>(null);

export function ContactProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const openContact = useCallback(() => setIsOpen(true), []);
  const closeContact = useCallback(() => setIsOpen(false), []);

  const value = useMemo(
    () => ({ isOpen, openContact, closeContact }),
    [isOpen, openContact, closeContact],
  );

  return (
    <ContactContext.Provider value={value}>
      {children}
      <ContactDialog open={isOpen} onClose={closeContact} />
    </ContactContext.Provider>
  );
}

export function useContact() {
  const context = useContext(ContactContext);
  if (!context) {
    throw new Error("useContact harus dipakai di dalam ContactProvider");
  }
  return context;
}

type ContactTriggerProps = {
  children: React.ReactNode;
  className?: string;
};

export function ContactTrigger({ children, className }: ContactTriggerProps) {
  const { openContact } = useContact();
  return (
    <button
      type="button"
      onClick={openContact}
      className={className}
      aria-haspopup="dialog"
    >
      {children}
    </button>
  );
}
