import { createContext, useContext, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setLanguage, selectLanguage } from "../slices/appSettingsSlice";
import {
  translations,
  registerBnTranslations,
  useTranslation,
} from "../hooks/useTranslation";
import { registerProductBn } from "../data/productTranslationsCache";

const LanguageContext = createContext(null);

export const LanguageProvider = ({ children }) => {
  const dispatch = useDispatch();

  // Safe fallback: if Redux store is not ready, default to 'en'
  const language = useSelector(selectLanguage) ?? "en";
  const { t } = useTranslation();

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = language;
    }
  }, [language]);

  // Lazy-load Bengali UI + product translation dictionaries only when needed
  useEffect(() => {
    if (language === "bn" && !translations.bn) {
      let cancelled = false;
      Promise.all([
        import("../data/uiTranslationsBn"),
        import("../data/productTranslationsBn"),
      ])
        .then(([uiMod, prodMod]) => {
          if (cancelled) return;
          registerProductBn(prodMod.default);
          registerBnTranslations(uiMod.default);
        })
        .catch(() => {});
      return () => {
        cancelled = true;
      };
    }
  }, [language]);

  const toggleLanguage = () => {
    dispatch(setLanguage(language === "en" ? "bn" : "en"));
  };

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

/**
 * useLanguage — must be used inside <LanguageProvider>.
 * Throws a clear error in development if used outside the provider.
 */
// eslint-disable-next-line react-refresh/only-export-components
export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (ctx === null) {
    throw new Error(
      "[useLanguage] Must be used inside <LanguageProvider>. " +
        "Wrap your app (or the component tree) with <LanguageProvider>."
    );
  }
  return ctx;
};

// eslint-disable-next-line react-refresh/only-export-components
export default useLanguage;