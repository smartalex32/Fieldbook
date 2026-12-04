import React, { createContext, useContext, useState } from 'react';

const SessionBrowser = createContext(null);

export function LearnerSession({ privateStorage, children }) {
  const [browser] = useState(() => {
    if (!privateStorage) return window;
    const records = new Map();
    return {
      localStorage: {
        getItem: key => records.get(key) ?? null,
        setItem: (key, value) => records.set(key, value),
      },
    };
  });
  return <SessionBrowser.Provider value={browser}>{children}</SessionBrowser.Provider>;
}

export function useLearnerSession() {
  return useContext(SessionBrowser) ?? window;
}
