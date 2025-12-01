import { Injectable, signal, computed, WritableSignal, effect } from '@angular/core';
import { translations } from '../i18n';

export type Language = 'en' | 'ar';

@Injectable({
  providedIn: 'root',
})
export class LanguageService {
  lang: WritableSignal<Language> = signal('ar');
  t = computed(() => translations[this.lang()]);

  constructor() {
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
  }
}
