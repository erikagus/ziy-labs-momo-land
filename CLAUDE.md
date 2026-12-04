# CLAUDE.md — Ziy Labs: Momo Land (Kids Educational Game Hub)

Dokumen ini menjadi pedoman teknis proyek **Momo Land** di `E:\ziy-labs-momo-land`.

## 1. Tech Stack & Lokasi
- **Core App**: Vite 6 + React 19 + TypeScript + Framer Motion (`framer-motion`)
- **Mobile Wrapper**: Capacitor 7 (`id.ziylabs.momoland`, orientasi Portrait `9:16`)
- **Audio & Haptics**: Web Audio API (`src/utils/audio.ts`, 0ms delay + ambient loop, offline) + Web Speech `id-ID` instruksi interaktif + `@capacitor/haptics` (`src/utils/haptics.ts`)
- **Build APK Cloud**: GitHub Actions `.github/workflows/build-apk.yml` (manual trigger `workflow_dispatch`)

## 2. Arsitektur Layar & UX Anak Usia 3–6 Tahun
- **Candy-Toy Glossy UI**: Semua tombol navigasi dan kartu game memakai gaya 3D glossy dengan shadow bibir bawah tebal, header konsisten (`GameTopBar`: Back + `★` pill + Gear orang tua), serta prompt audio (`GamePromptBanner`).
- **Hub Utama (`HomeHubScreen.tsx`)**: 4 pulau kategori besar (`BELAJAR`, `MAIN`, `MEWARNAI`, `TEBAK`).
- **Peta Level (`LessonMapScreen.tsx`)**: Peta padang rumput berliku Level `1–6` dengan progres terbuka berurutan.
- **5 Mini-Game Inti**:
  1. `TapObjectGame.tsx` — Kuis audio & gambar 2×2 (*"Ketuk Pesawat"*).
  2. `DragHabitatGame.tsx` — Seret hewan ke rumahnya (`Hutan` vs `Laut`, real drag + tap fallback).
  3. `MatchCardGame.tsx` — Memori kartu pola sarang lebah (3×2 lalu 3×4).
  4. `OddOneOutGame.tsx` — Logika visual 2×2 (*"Cari yang Beda!"*).
  5. `ColoringScreen.tsx` — Mewarnai Robot / Roket / Momo dengan Undo/Redo & 7 krayon 3D.
- **Tanpa Tekanan & Tanpa Emoji UI**: Nol timer gagal / Game Over, `color-scheme: light only`, `base: "./"` di `vite.config.ts`, dan seluruh ikon memakai SVG rapi di `Icons.tsx` / `GameIllustrations.tsx`.

## 3. Monetisasi & Compliance
- **Mode Aktif**: `FREE_PROMO_ADS` (`src/config/monetization.ts`) — seluruh game & level terbuka gratis.
- **Iklan Ramah Anak**: `src/utils/ads.ts` membatasi maksimal **1× interstitial per sesi** pada jeda aman (`natural_break`), flag `childDirected: true`, `maxAdContentRating: "G"`.
- **Parental Gate Wajib**: Ikon Gear kanan atas di setiap layar wajib melewati `ParentalGateScreen` (ejaan 3 angka acak) sebelum membuka `ParentCornerScreen`.

## 4. Perintah Verifikasi Wajib Sebelum Push
```bash
npm run build
```
Pastikan `tsc --noEmit && vite build` lolos tanpa error.
