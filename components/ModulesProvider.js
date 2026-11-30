"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";

const Ctx = createContext({ modules: [], role: null, loaded: false, reload: () => {} });
export const useModules = () => useContext(Ctx);

// Loads the live module list (from the admin-managed store) + the logged-in role
export default function ModulesProvider({ children }) {
  const [state, setState] = useState({ modules: [], role: null, loaded: false });
  const reload = useCallback(async () => {
    try {
      const [m, me] = await Promise.all([fetch("/api/modules").then((r) => r.json()), fetch("/api/auth/me").then((r) => r.json())]);
      setState({ modules: m.modules || [], role: me.role, loaded: true });
    } catch { setState((s) => ({ ...s, loaded: true })); }
  }, []);
  useEffect(() => { reload(); }, [reload]);
  return <Ctx.Provider value={{ ...state, reload }}>{children}</Ctx.Provider>;
}
