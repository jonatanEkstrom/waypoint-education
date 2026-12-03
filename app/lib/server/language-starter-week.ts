type Word = [word: string, meaning: string]

const translations: Record<string, Word[]> = {
  English: [['Hello', 'A greeting'], ['Goodbye', 'A farewell'], ['Please', 'A polite request'], ['Thank you', 'A way to show thanks'], ['Yes', 'Agreement'], ['No', 'Disagreement'], ['One', '1'], ['Two', '2']],
  Swedish: [['Hej', 'Hello'], ['Hej då', 'Goodbye'], ['Snälla', 'Please'], ['Tack', 'Thank you'], ['Ja', 'Yes'], ['Nej', 'No'], ['Ett', 'One'], ['Två', 'Two']],
  Spanish: [['Hola', 'Hello'], ['Adiós', 'Goodbye'], ['Por favor', 'Please'], ['Gracias', 'Thank you'], ['Sí', 'Yes'], ['No', 'No'], ['Uno', 'One'], ['Dos', 'Two']],
  French: [['Bonjour', 'Hello'], ['Au revoir', 'Goodbye'], ['S’il vous plaît', 'Please'], ['Merci', 'Thank you'], ['Oui', 'Yes'], ['Non', 'No'], ['Un', 'One'], ['Deux', 'Two']],
  German: [['Hallo', 'Hello'], ['Tschüss', 'Goodbye'], ['Bitte', 'Please'], ['Danke', 'Thank you'], ['Ja', 'Yes'], ['Nein', 'No'], ['Eins', 'One'], ['Zwei', 'Two']],
  Italian: [['Ciao', 'Hello'], ['Arrivederci', 'Goodbye'], ['Per favore', 'Please'], ['Grazie', 'Thank you'], ['Sì', 'Yes'], ['No', 'No'], ['Uno', 'One'], ['Due', 'Two']],
  Portuguese: [['Olá', 'Hello'], ['Até logo', 'See you later'], ['Por favor', 'Please'], ['Agradeço', 'I appreciate it'], ['Sim', 'Yes'], ['Não', 'No'], ['Um', 'One'], ['Dois', 'Two']],
  Mandarin: [['你好 (nǐ hǎo)', 'Hello'], ['再见 (zàijiàn)', 'Goodbye'], ['请 (qǐng)', 'Please'], ['谢谢 (xièxie)', 'Thank you'], ['好 (hǎo)', 'Okay'], ['不用了 (bú yòng le)', 'No, thanks'], ['一 (yī)', 'One'], ['二 (èr)', 'Two']],
}

const practice = [
  { day: 'Monday', focus: 'Greet someone', activity: 'Take turns arriving and leaving. Use one expression as you arrive and the other as you leave.' },
  { day: 'Tuesday', focus: 'Ask politely', activity: 'Ask for a pencil or toy. Use the first expression when you ask and the second when you receive it.' },
  { day: 'Wednesday', focus: 'Accept or decline', activity: 'Offer a choice of objects. Take turns accepting or declining with the expressions above.' },
  { day: 'Thursday', focus: 'Count to two', activity: 'Put two objects on a table. Tap each object as you count aloud.' },
  { day: 'Friday', focus: 'Practise a short conversation', activity: 'Take turns greeting someone, asking for an object, responding, and saying goodbye.' },
]

export function languageStarterWeek(language: string, ageBand: string) {
  if (!Object.hasOwn(translations, language)) return null
  const words = translations[language]
  const vocabulary = words.map(([word, translation]) => ({ word, translation }))
  const adultLed = ageBand === '3-4' || ageBand === '5-6'

  return {
    week_number: 1,
    week_theme: 'Greetings, polite expressions and numbers',
    vocabulary,
    days: practice.map(({ day, focus, activity }, index) => {
      const entries = vocabulary.slice(index * 2, index * 2 + 2)
      return {
        day,
        focus,
        activity,
        new_words: entries.map(({ word }) => word),
        mini_lesson: adultLed
          ? 'An adult says the words aloud and acts them out. The child can point, gesture or repeat.'
          : 'Say each expression aloud. Then practise recalling it from its meaning before looking at the vocabulary.',
      }
    }),
    weekly_quiz: [0, 2, 4, 7, 1].map((wordIndex, index) => {
      const correct = index % 4
      const distractors = vocabulary.filter((_, i) => i !== wordIndex).slice(0, 3).map(({ word }) => word)
      distractors.splice(correct, 0, vocabulary[wordIndex].word)
      return {
        question: `Which expression matches “${vocabulary[wordIndex].translation}”?`,
        options: distractors,
        correct,
      }
    }),
    weekly_summary: `Practised these beginner expressions: ${words.map(([word]) => word).join(', ')}. Used greetings, polite requests, responses and counting to two.`,
  }
}
