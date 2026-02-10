import { Injectable, signal, computed, WritableSignal, effect } from '@angular/core';
import { translations } from '../i18n';

export type Language = 'en' | 'ar';

const STORAGE_KEY = 'azion_taskgraph_language';

@Injectable({
  providedIn: 'root',
})
export class LanguageService {
  lang: WritableSignal<Language> = signal('ar');
  t = computed(() => translations[this.lang()]);

  readonly isRTL = computed(() => this.lang() === 'ar');
  readonly isLTR = computed(() => this.lang() === 'en');
  readonly dir = computed(() => this.isRTL() ? 'rtl' : 'ltr');

  constructor() {
    // Initialize from localStorage or detect browser language
    const savedLang = this.loadLanguage();
    const initialLang = savedLang ?? this.detectBrowserLanguage();
    this.lang.set(initialLang);

    // Existing effect for DOM updates
    effect(() => {
      const currentLang = this.lang();
      const dir = currentLang === 'ar' ? 'rtl' : 'ltr';
      document.documentElement.lang = currentLang;
      document.documentElement.dir = dir;
      document.body.dir = dir;
    });
  }

  setLanguage(language: Language): void {
    this.lang.set(language);
    this.saveLanguage();
  }

  toggleLanguage(): void {
    const newLang = this.lang() === 'ar' ? 'en' : 'ar';
    this.setLanguage(newLang);
  }

  private loadLanguage(): Language | null {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'ar') {
        return saved;
      }
      return null;
    } catch (e) {
      console.error('Failed to load language preference from localStorage', e);
      return null;
    }
  }

  private saveLanguage(): void {
    try {
      localStorage.setItem(STORAGE_KEY, this.lang());
    } catch (e) {
      console.error('Failed to save language preference to localStorage', e);
    }
  }

  private detectBrowserLanguage(): Language {
    try {
      const browserLang = navigator.language || navigator.languages?.[0];
      if (browserLang?.startsWith('ar')) {
        return 'ar';
      }
      return 'en';
    } catch {
      return 'ar';
    }
  }
}
