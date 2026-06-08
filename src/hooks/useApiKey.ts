import { useState, useCallback } from "react";

const STORAGE_KEY = "virtuals_api_key";

export function useApiKey() {
  const [apiKey, setApiKeyState] = useState<string>(() => {
    return localStorage.getItem(STORAGE_KEY) ?? "";
  });

  const setApiKey = useCallback((key: string) => {
    localStorage.setItem(STORAGE_KEY, key);
    setApiKeyState(key);
  }, []);

  const clearApiKey = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setApiKeyState("");
  }, []);

  return {
    apiKey,
    setApiKey,
    clearApiKey,
    hasKey: apiKey.trim().length > 0,
  };
}
