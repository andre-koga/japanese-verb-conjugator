# 動詞形 (Doushikei) - Japanese Verb Conjugation Practice

A NextJS and Tailwind CSS application for practicing Japanese verb conjugation. This app allows users to test their knowledge of different Japanese verb forms including tenses, polarity, and formality levels.

## Features

- Practice conjugating Japanese verbs in different forms:
  - Tenses: present/non-past, past, te-form, potential, passive, causative, imperative, volitional
  - Polarity: affirmative, negative
  - Formality: plain (casual), polite (です/ます)
- **Romaji input support**: Type your answers using the Latin alphabet, and they'll be automatically converted to Japanese characters
- Real-time conversion preview shows how your romaji will be converted
- Immediate feedback on your answers
- Track your progress with a score system
- Learn the correct conjugations for both ichidan and godan verbs

## Getting Started

### Prerequisites

- Node.js (v16 or later recommended)
- pnpm package manager

### Installation

1. Clone the repository
2. Install dependencies:

```bash
pnpm install
```

3. Start the development server:

```bash
pnpm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

## How to Use

1. Select the tense, polarity, and formality level you want to practice
2. Toggle the "Use Romaji Input" checkbox according to your preference:
   - When enabled, you can type using the Latin alphabet (e.g., "tabemasu")
   - The app will automatically convert your input to Japanese characters
3. A random Japanese verb will be displayed with its meaning
4. Type the correctly conjugated form in the input field
5. Click "Check" to verify your answer
6. If incorrect, you can click "Show Answer" to see the correct conjugation
7. Click "Next Verb" to continue practicing with a new verb

## Romaji Conversion Examples

- "tabemasu" → "たべます"
- "nomimashita" → "のみました"
- "ikimasu" → "いきます"
- "kakimasen" → "かきません"
- "tabeta" → "たべた"
- "yomemasu" → "よめます"

## Built With

- [SvelteKit](https://kit.svelte.dev/) - The web framework
- [Tailwind CSS](https://tailwindcss.com/) - For styling
- [TypeScript](https://www.typescriptlang.org/) - For type safety

## Future Enhancements

- Support for compound conjugations (e.g., てしまう, ておく)
- Practice modes (quiz, timed challenges)
- User accounts to save progress
- Pronunciation audio for verbs and their conjugations
- Add explanations about conjugation rules

## Verb catalog

Verb drills and reference pages cover N5 through N1 and a Common category. JLPT
labels use community estimates from [OpenJLPT](https://github.com/evanclan/OpenJLPT),
based on [Jonathan Waller's JLPT lists](https://www.tanos.co.uk/jlpt/). The Common
category includes verbs marked common in [JMdict](https://www.edrdg.org/jmdict/j_jmdict.html)
whose entries are outside those reference lists. The original N5 collection is
retained. The generated catalog omits archaic senses and inflection patterns the
drill engine does not support.

The generated `lib/jlpt-verbs/catalog-*.json` files adapt and redistribute
vocabulary from OpenJLPT and JMdict (Electronic Dictionary Research and Development
Group) under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
Changes include selecting verb entries and senses, deriving dictionary forms for
する verbs, and mapping dictionary tags to the app's conjugation classes.

To refresh the catalog, unpack [OpenJLPT's vocabulary JSON at 0d1d341](https://github.com/evanclan/OpenJLPT/tree/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab)
and the English JSON from [jmdict-simplified 3.6.2+20261215195728](https://github.com/scriptin/jmdict-simplified/releases/tag/3.6.2%2B20261215195728),
then run:

```bash
python3 scripts/generate-verb-catalog.py /path/to/openjlpt/data/json/vocab /path/to/jmdict-eng.json
```

## License

This project is open source and available under the MIT License.

---

日本語動詞の活用を練習するためのアプリです。ローマ字で入力することもできます！ぜひ使ってみてください！
