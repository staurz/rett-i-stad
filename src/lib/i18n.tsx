"use client";

import { createContext, useContext, useState, useEffect, type ReactNode } from "react";

export type Language = "en" | "no";

interface I18nContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    // App
    "app.title": "Rett i stad",
    "app.description": "Master every capital in the world. Choose your mode, pick a region, and start learning.",
    "app.madeFor": "Made for Ida",

    // Home
    "home.startPlaying": "Start Playing",
    "home.gamesPlayed": "Games played",
    "home.subtitle": "Adventure Awaits",
    "home.heroTitle": "Where in the\nworld?",
    "home.heroDescription": "Test your knowledge of world capitals. Pick a mode, choose a region, and prove you know your geography.",
    "home.goExplore": "Go Explore!",
    "home.totalScore": "Total Score",
    "home.quickPlay": "Quick Play",
    "home.quickPlayDesc": "Pick a region and start playing.",
    "home.viewAll": "View All",
    "home.rounds": "rounds",
    "home.startChallenge": "Start Challenge",
    "home.allCapitals": "All Capitals",
    "home.region.europe.desc": "From London to Moscow",
    "home.region.asia.desc": "Tokyo to New Delhi",
    "home.region.africa.desc": "Cairo to Cape Town",
    "home.region.americas.desc": "Washington to Buenos Aires",
    "home.region.oceania.desc": "Canberra to Wellington",
    "home.region.world.desc": "Every capital on Earth",

    // Features
    "feature.multipleChoice": "Multiple Choice",
    "feature.multipleChoice.desc": "Pick the right capital from 4 options",
    "feature.freeText": "Free Text",
    "feature.freeText.desc": "Type the capital from memory",
    "feature.mapPin": "Map Pin",
    "feature.mapPin.desc": "Drop a pin where the capital is",
    "feature.flagQuiz": "Flag Quiz",
    "feature.flagQuiz.desc": "Identify countries by their flags",

    // Navigation
    "nav.home": "Home",
    "nav.play": "Play",
    "nav.stats": "Stats",

    // Play setup
    "setup.title": "Game Setup",
    "setup.gameMode": "Game Mode",
    "setup.region": "Region",
    "setup.questions": "Questions",
    "setup.startGame": "Start Game",
    "setup.all": "All",
    "mode.multipleChoice": "Multiple Choice",
    "mode.multipleChoice.desc": "Pick the right capital",
    "mode.freeText": "Free Text",
    "mode.freeText.desc": "Type the answer",
    "mode.mapPin": "Map Pin",
    "mode.mapPin.desc": "Pin it on the map",
    "mode.flagQuiz": "Flag Quiz",
    "mode.flagQuiz.desc": "Name the country",
    "mode.mixed": "Mixed",
    "mode.mixed.desc": "All modes randomly",
    "region.world": "World",
    "region.africa": "Africa",
    "region.asia": "Asia",
    "region.europe": "Europe",
    "region.northAmerica": "North America",
    "region.southAmerica": "South America",
    "region.oceania": "Oceania",

    // Game
    "game.question": "Question",
    "game.of": "of",
    "game.whatIsCapital": "What is the capital?",
    "game.tapWhere": "Tap where",
    "game.isLocated": "is located",
    "game.whichCountry": "Which country does this flag belong to?",
    "game.revealAnswer": "Reveal Answer (0 pts)",
    "game.next": "Next",
    "game.submit": "Submit",
    "game.confirmPin": "Confirm Pin",
    "game.tapMap": "Tap the map to place your pin",
    "game.pts": "pts",
    "game.correctAnswer": "Correct answer",
    "game.exactLocation": "Exact location!",
    "game.kmAway": "km away",
    "game.typeCapital": "Type the capital...",
    "game.noQuestions": "No questions available for this selection.",
    "game.backToSetup": "Back to Setup",
    "game.loadingResults": "Loading results...",

    // Results
    "results.title": "Results",
    "results.outOf": "out of",
    "results.correct": "correct",
    "results.breakdown": "Breakdown",
    "results.revealed": "Revealed",
    "results.correctLabel": "Correct",
    "results.answer": "Answer",
    "results.retryMissed": "Retry Missed",
    "results.playAgain": "Play Again",
    "results.backToMenu": "Back to Menu",
    "results.noResults": "No results to show.",
    "results.playGame": "Play a Game",

    // Stats
    "stats.title": "Your Stats",
    "stats.noStats": "No Stats Yet",
    "stats.noStatsDesc": "Play some games to see your statistics!",
    "stats.startPlaying": "Start Playing",
    "stats.gamesPlayed": "Games Played",
    "stats.bestScores": "Best Scores",
    "stats.mostMissed": "Most Missed Capitals",
    "stats.clearAll": "Clear All Stats",
    "stats.clearConfirm": "Are you sure you want to clear all stats?",
  },
  no: {
    // App
    "app.title": "Rett i stad",
    "app.description": "Lær alle hovedstedene i verden. Velg modus, velg en region, og begynn å lære.",
    "app.madeFor": "Laget for Ida",

    // Home
    "home.startPlaying": "Begynn å spille",
    "home.gamesPlayed": "Spill spilt",
    "home.subtitle": "Eventyret venter",
    "home.heroTitle": "Hvor i\nverden?",
    "home.heroDescription": "Test kunnskapen din om verdens hovedsteder. Velg en modus, velg en region, og vis at du kan geografien.",
    "home.goExplore": "Utforsk!",
    "home.totalScore": "Totalpoeng",
    "home.quickPlay": "Hurtigspill",
    "home.quickPlayDesc": "Velg en region og begynn å spille.",
    "home.viewAll": "Se alle",
    "home.rounds": "runder",
    "home.startChallenge": "Start utfordring",
    "home.allCapitals": "Alle hovedsteder",
    "home.region.europe.desc": "Fra London til Moskva",
    "home.region.asia.desc": "Tokyo til New Delhi",
    "home.region.africa.desc": "Kairo til Cape Town",
    "home.region.americas.desc": "Washington til Buenos Aires",
    "home.region.oceania.desc": "Canberra til Wellington",
    "home.region.world.desc": "Alle hovedsteder på jorden",

    // Features
    "feature.multipleChoice": "Flervalg",
    "feature.multipleChoice.desc": "Velg riktig hovedstad fra 4 alternativer",
    "feature.freeText": "Fritekst",
    "feature.freeText.desc": "Skriv hovedstaden fra minnet",
    "feature.mapPin": "Kartpin",
    "feature.mapPin.desc": "Plasser en pin der hovedstaden er",
    "feature.flagQuiz": "Flaggquiz",
    "feature.flagQuiz.desc": "Gjenkjenn land fra flagget",

    // Navigation
    "nav.home": "Hjem",
    "nav.play": "Spill",
    "nav.stats": "Statistikk",

    // Play setup
    "setup.title": "Spilloppsett",
    "setup.gameMode": "Spillmodus",
    "setup.region": "Region",
    "setup.questions": "Spørsmål",
    "setup.startGame": "Start spill",
    "setup.all": "Alle",
    "mode.multipleChoice": "Flervalg",
    "mode.multipleChoice.desc": "Velg riktig hovedstad",
    "mode.freeText": "Fritekst",
    "mode.freeText.desc": "Skriv svaret",
    "mode.mapPin": "Kartpin",
    "mode.mapPin.desc": "Pin det på kartet",
    "mode.flagQuiz": "Flaggquiz",
    "mode.flagQuiz.desc": "Gjett landet",
    "mode.mixed": "Blandet",
    "mode.mixed.desc": "Alle moduser tilfeldig",
    "region.world": "Verden",
    "region.africa": "Afrika",
    "region.asia": "Asia",
    "region.europe": "Europa",
    "region.northAmerica": "Nord-Amerika",
    "region.southAmerica": "Sør-Amerika",
    "region.oceania": "Oseania",

    // Game
    "game.question": "Spørsmål",
    "game.of": "av",
    "game.whatIsCapital": "Hva er hovedstaden?",
    "game.tapWhere": "Trykk der",
    "game.isLocated": "ligger",
    "game.whichCountry": "Hvilket land tilhører dette flagget?",
    "game.revealAnswer": "Vis svar (0 poeng)",
    "game.next": "Neste",
    "game.submit": "Svar",
    "game.confirmPin": "Bekreft pin",
    "game.tapMap": "Trykk på kartet for å plassere din pin",
    "game.pts": "poeng",
    "game.correctAnswer": "Riktig svar",
    "game.exactLocation": "Nøyaktig plassering!",
    "game.kmAway": "km unna",
    "game.typeCapital": "Skriv hovedstaden...",
    "game.noQuestions": "Ingen spørsmål tilgjengelig for dette utvalget.",
    "game.backToSetup": "Tilbake til oppsett",
    "game.loadingResults": "Laster resultater...",

    // Results
    "results.title": "Resultater",
    "results.outOf": "av",
    "results.correct": "riktige",
    "results.breakdown": "Oversikt",
    "results.revealed": "Avslørt",
    "results.correctLabel": "Riktig",
    "results.answer": "Svar",
    "results.retryMissed": "Prøv feil på nytt",
    "results.playAgain": "Spill igjen",
    "results.backToMenu": "Tilbake til menyen",
    "results.noResults": "Ingen resultater å vise.",
    "results.playGame": "Spill et spill",

    // Stats
    "stats.title": "Din statistikk",
    "stats.noStats": "Ingen statistikk ennå",
    "stats.noStatsDesc": "Spill noen spill for å se statistikken din!",
    "stats.startPlaying": "Begynn å spille",
    "stats.gamesPlayed": "Spill spilt",
    "stats.bestScores": "Beste resultater",
    "stats.mostMissed": "Mest feilede hovedsteder",
    "stats.clearAll": "Slett all statistikk",
    "stats.clearConfirm": "Er du sikker på at du vil slette all statistikk?",
  },
};

const STORAGE_KEY = "capital-quest-language";

const I18nContext = createContext<I18nContextType | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("no");

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY) as Language | null;
    if (stored === "en" || stored === "no") {
      setLanguageState(stored);
    }
  }, []);

  function setLanguage(lang: Language) {
    setLanguageState(lang);
    localStorage.setItem(STORAGE_KEY, lang);
  }

  function t(key: string): string {
    return translations[language][key] ?? translations["en"][key] ?? key;
  }

  return (
    <I18nContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) throw new Error("useI18n must be used within I18nProvider");
  return context;
}
