import React, { createContext, useContext, useEffect, useState } from 'react';
import type { QuizTheme } from '@/types/quiz';

interface ThemeContextType {
  theme: QuizTheme;
  setTheme: (theme: QuizTheme) => void;
  isDark: boolean;
  toggleDarkMode: () => void;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

function hexToHSL(hex: string): string {
  // Remove # if present
  hex = hex.replace('#', '');
  
  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }

  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<QuizTheme>({
    darkMode: false,
    primaryColor: undefined,
    font: undefined,
  });

  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    // Apply dark mode
    if (theme.darkMode !== undefined) {
      setIsDark(theme.darkMode);
      if (theme.darkMode) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }

    // Apply primary color
    if (theme.primaryColor) {
      const hsl = hexToHSL(theme.primaryColor);
      document.documentElement.style.setProperty('--primary', hsl);
    }

    // Apply font
    if (theme.font) {
      document.documentElement.style.setProperty('--font-family', theme.font);
      document.body.style.fontFamily = theme.font;
    }
  }, [theme]);

  const setTheme = (newTheme: QuizTheme) => {
    setThemeState(prev => ({ ...prev, ...newTheme }));
  };

  const toggleDarkMode = () => {
    setThemeState(prev => ({ ...prev, darkMode: !prev.darkMode }));
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, isDark, toggleDarkMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
