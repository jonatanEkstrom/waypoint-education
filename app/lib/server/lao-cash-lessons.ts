// Cash context for the existing money concepts, not new progress records.
// Denominations: https://kpl.gov.la/asean2024/en/pages/entering-laos.aspx
const lessons = {
  m34_money_play: {
    title: 'A pretend shop in Laos',
    intro: 'People in Laos use kip. Here are pretend notes.',
    main: 'Put out three paper notes. Pretend they are kip.',
    example: 'This toy costs three pretend notes. Count them out.',
    task: 'Give the shopkeeper three pretend notes for the toy.',
    check: 'Show the grown-up three notes.',
    success: 'Counts each note once and gives exactly three.',
  },
  m56_coins: {
    title: 'Make a price with kip notes',
    intro: 'Lao kip comes in banknotes. Read the number on each note.',
    main: 'Make pretend notes. Label them 1,000, 2,000 and 5,000 kip.',
    example: 'Two 5,000-kip notes make 10,000 kip.',
    task: 'Use your notes. Make 10,000 kip another way.',
    check: 'Can you make 10,000 kip two ways?',
    success: 'Makes two correct totals with different combinations of notes, for example two 5,000 notes or five 2,000 notes.',
  },
  m79_money_change: {
    title: 'Check your change in kip',
    intro: 'In this pretend shop in Laos, pay with kip notes and check your change.',
    main: 'Change is what comes back after paying. To find it, count up from the price to what you handed over.',
    example: 'A pretend item costs 12,000 kip. You give a 20,000-kip note. From 12,000 to 20,000 is 8,000.',
    task: 'Draw a number line. Mark a price of 13,000 kip and a payment of 20,000 kip. Count up and write the change.',
    check: 'A notebook costs 17,000 kip in this exercise. You give 20,000 kip. What change should you get?',
    success: 'Finds 3,000 kip and can check that 17,000 + 3,000 = 20,000.',
  },
  m1012_currency: {
    title: 'Convert into kip and back',
    intro: 'Lao kip is the currency of Laos. Use a made-up exchange rate to learn conversion.',
    main: 'On our practice board, €1 = 20,000 kip. This is a fictional rate for the exercise, not today’s rate. Multiply to find the kip amount and divide to go back to euros.',
    example: 'At this practice rate, €2 is 2 × 20,000 = 40,000 kip.',
    task: 'Write a two-row table for euros and kip. Convert €7 to kip, then convert 100,000 kip back to euros.',
    check: 'At the practice rate, how many kip is €3? How many euros is 80,000 kip?',
    success: 'Finds 60,000 kip and €4 and explains which operation to use in each direction.',
  },
}
export function laoCashLessonForGoal(goal: string) {
  if (!Object.hasOwn(lessons, goal)) return null
  const item = lessons[goal as keyof typeof lessons]
  return {
    reading_title: item.title, introduction: item.intro, main_content: item.main, example: item.example,
    activity: { title: 'Try it', description: item.task, materials: 'Paper and pencil' },
    check_for_understanding: item.check, parent_success_criterion: item.success,
  }
}
