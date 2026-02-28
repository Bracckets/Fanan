import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";

interface UploadModalContextValue {
  open: boolean;
  openUploadModal: () => void;
  closeUploadModal: () => void;
  setOpen: (open: boolean) => void;
}

const UploadModalContext = createContext<UploadModalContextValue | null>(null);

export function UploadModalProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <UploadModalContext.Provider
      value={{
        open,
        setOpen,
        openUploadModal: () => setOpen(true),
        closeUploadModal: () => setOpen(false),
      }}
    >
      {children}
    </UploadModalContext.Provider>
  );
}

export function useUploadModal() {
  const ctx = useContext(UploadModalContext);
  if (!ctx) throw new Error("useUploadModal must be used inside UploadModalProvider");
  return ctx;
}
