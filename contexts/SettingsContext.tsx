import { createContext, useContext, useState, ReactNode } from 'react';

interface SettingsContextType {
  occlusionEnabled: boolean;
  setOcclusionEnabled: (enabled: boolean) => void;
  occlusionSupported: boolean | null;
  setOcclusionSupported: (supported: boolean) => void;
  // Wireframe look for AR models: dark body, black halo, bright outline (on by default)
  wireframeEnabled: boolean;
  setWireframeEnabled: (enabled: boolean) => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [occlusionEnabled, setOcclusionEnabled] = useState(false);
  const [occlusionSupported, setOcclusionSupported] = useState<boolean | null>(
    null
  );
  const [wireframeEnabled, setWireframeEnabled] = useState(true);

  return (
    <SettingsContext.Provider
      value={{
        occlusionEnabled,
        setOcclusionEnabled,
        occlusionSupported,
        setOcclusionSupported,
        wireframeEnabled,
        setWireframeEnabled,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}
