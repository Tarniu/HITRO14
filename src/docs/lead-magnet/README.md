# Lead Magnet — HITRO Proces Realizacji Filmu B2B

## 📄 Co to jest

To **źródłowy plik Markdown** zawierający pełną treść lead magnetu PDF dla klientów B2B.

Lead magnet opisuje:
- Cały proces pracy z HITRO (od kontaktu do dostawy)
- Darmowy free value (teardown, roadmap)
- Przewidywalność i bezpieczeństwo (ryzyka, koszty, FAQ)
- Mocne CTA (umów teardown / call)

## 🎯 Cel biznesowy

**Nie generujemy masowych leadów.** Celujemy w **10–30 sensownych rozmów miesięcznie** (B2B tech / SaaS, high-ticket).

Lead magnet to:
- **Wspierający asset** do direct outreach (LinkedIn, email)
- **Domknięcie wątpliwości** ("jak wygląda proces?", "ile to kosztuje?")
- **Proof of professionalism** (nie jesteśmy "freelancerem z Fiverrа", tylko product-first platforma)

## 📁 Struktura plików

```
/docs/lead-magnet/
├── README.md (ten plik — instrukcje)
└── hitro-proces-realizacji-filmu-b2b.md (źródło do PDF)
```

## 🔄 Workflow — Jak używać tego pliku

### 1. **Źródło treści**
Plik `hitro-proces-realizacji-filmu-b2b.md` to **single source of truth** dla treści.

- Wszelkie zmiany merytoryczne → edytuj ten plik
- Trzymaj sync między tym plikiem a finalnym PDF

### 2. **Eksport do PDF**
Zalecane narzędzia:

#### Opcja A: **Figma** (najlepsze dla brand consistency)
1. Otwórz Figma → nowy dokument A4 (210×297mm)
2. Copy/paste sekcje z Markdown do text frames
3. Zastosuj HITRO brand styling:
   - Kolory: Indigo (#4F46E5) → Purple (#7C3AED) gradient
   - Font: Inter / DM Sans (z aplikacji)
   - Ikony: Lucide (line style, 2px stroke)
4. Dodaj wizualizacje (timeline, boxy, callouts) wg "NOTES FOR DESIGNER" na końcu pliku
5. Export → PDF (300 DPI, RGB, hyperlinks enabled)

#### Opcja B: **Canva** (szybkie, template-based)
1. Użyj template "A4 Document" lub "Lead Magnet"
2. Copy/paste treść z Markdown
3. Zastosuj HITRO brand colors (dodaj do palety)
4. Dodaj ikony z biblioteki Canva (line style)
5. Export → PDF (Standard quality)

#### Opcja C: **Notion → PDF**
1. Stwórz nową stronę w Notion
2. Copy/paste Markdown (Notion parsuje automatycznie)
3. Dodaj kolory do callouts (⚠️ boxes)
4. Export → PDF
   - ⚠️ Ograniczenia: mniejsza kontrola nad layoutem, może wymagać dodatkowej edycji

#### Opcja D: **Pandoc + LaTeX** (dla tech-savvy)
```bash
pandoc hitro-proces-realizacji-filmu-b2b.md \
  -o hitro-proces.pdf \
  --pdf-engine=xelatex \
  --variable mainfont="Inter" \
  --variable geometry:margin=20mm
```
- Wymaga: Pandoc, TeX distribution, font Inter zainstalowany
- Dobry dla automatyzacji, ale wymaga więcej setup

### 3. **Wersjonowanie**
- **Źródło (Markdown):** Trzymaj w repo Git (wersje, historia zmian)
- **PDF finalny:** Upload do:
  - `/public/assets/lead-magnets/hitro-proces-b2b-v1.pdf` (w repo, do pobrania na stronie)
  - Google Drive / Dropbox (do wysyłania w DM / email)

## 📐 Design Guidelines (z pliku źródłowego)

Pełne wytyczne layoutu znajdziesz w sekcji **"NOTES FOR DESIGNER"** na końcu pliku Markdown.

**TL;DR:**
- **Strony:** 12–16 stron A4 portrait
- **Struktura:** Cover → TOC → Content → CTA → Back cover
- **Kolory:** Indigo/Purple gradient (brand HITRO) + white space
- **Ikony:** Line style (Lucide / Feather / Heroicons)
- **Typography:** Sans-serif (Inter / DM Sans), bold headings, generous spacing
- **Boxy:** 2 callout boxes (📦 "Co przygotować" + 🚫 "7 błędów")
- **Hyperlinks:** Aktywne (klikalne email, Calendly, LinkedIn)

## 🚀 Użycie lead magnetu

### Gdzie używać:
1. **Direct outreach (LinkedIn / email)**
   - "Cześć [Name], widziałem Twoją stronę [X]. Nagrałem Ci quick teardown (5 min) — link w DM. A tutaj pełny proces jak pracujemy: [PDF]"

2. **Follow-up po Video Fit Call**
   - "Dzięki za call! Jak mówiłem, tutaj pełny breakdown procesu: [PDF]. Jeśli chcesz iść dalej → wybierz slot na Filmshop"

3. **Strona HITRO (CTA download)**
   - Landing page: "Pobierz darmowy przewodnik: Jak wygląda realizacja filmu B2B w HITRO (PDF, 14 stron)"

4. **LinkedIn post / content**
   - "Właśnie opublikowaliśmy pełny breakdown naszego procesu produkcji (14 stron PDF). Zero lania wody, tylko konkret: od kontaktu do dostawy. Link w komentarzu 👇"

### Czego NIE robić:
❌ Nie używaj jako "broszura sprzedażowa do masowej dystrybucji" (to nie broszura, to edukacja + domknięcie)  
❌ Nie wysyłaj "na zimno" bez kontekstu (najpierw mini-audit / teardown, potem PDF)  
❌ Nie traktuj jako zamiennika rozmowy (PDF wspiera, nie zastępuje Video Fit Call)

## 📊 Metryki sukcesu

Mierz:
- **Download rate** (jeśli na stronie): % odwiedzających, którzy pobrali PDF
- **Conversion to call** (jeśli w email follow-up): % leadów, którzy po PDF umówili Video Fit Call
- **Time to decision**: Czy PDF skraca czas od kontaktu do decyzji (mniej pytań o proces)

**Nie mierz:**
- Liczby downloadów (to nie masowy lead magnet)
- Sharing (nie celujemy w viralność)

## 🔄 Aktualizacje

**Kiedy aktualizować Markdown:**
1. Zmiana procesu (np. nowy krok w wizard, inne pakiety)
2. Zmiana pricing model (high-level, nie konkretne ceny)
3. Nowe FAQ / obiekcje (z realnych rozmów z klientami)
4. Rebrand (zmiana tonu, messaging)

**Workflow aktualizacji:**
1. Edytuj `hitro-proces-realizacji-filmu-b2b.md`
2. Re-export do PDF (nowa wersja, np. `v2`)
3. Zamień link w repo / Google Drive
4. Oznacz starą wersję jako deprecated

## ✅ Checklist przed eksportem do PDF

- [ ] Treść w Markdown jest aktualna (proces, FAQ, CTA)
- [ ] Brand colors zgodne z HITRO app (Indigo #4F46E5 → Purple #7C3AED)
- [ ] Font zgodny (Inter / DM Sans)
- [ ] Ikony spójne (line style, 2px stroke)
- [ ] Boxy / callouts wyróżnione (colored backgrounds)
- [ ] Hyperlinks działają (email, Calendly, LinkedIn)
- [ ] File size <5MB (optimize images)
- [ ] Test print (jeśli drukowany): kolory CMYK OK
- [ ] Test mobile (PDF czytelny na telefonie): font size min 11pt

## 📞 Kontakt

Pytania o lead magnet / treść / design?

- **Slack:** #marketing channel
- **Email:** team@hitro.pl
- **Owner:** [Twoje imię / Marketing Lead]

---

**Ostatnia aktualizacja:** 2025-01-XX  
**Wersja dokumentu:** v1.0
