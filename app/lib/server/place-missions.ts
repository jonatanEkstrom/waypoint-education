// Authored, source-backed contexts. This never ranks venues or calls an external service.
type Choice = { prompt: string; options: readonly string[]; answer: number; hint: string; why: string }
export type PlaceMission = {
  id: string
  clue: string
  place: string
  alternatives: readonly [string, string]
  source: { title: string; url: string }
  relatedSource?: { title: string; url: string }
  readTogether: boolean
  reading: string
  context: string
  understand: Choice
  apply: Choice
  tryIt?: string
}
type Exercise = Pick<PlaceMission, 'reading' | 'understand' | 'apply' | 'tryIt'>
type Landmark = Pick<PlaceMission, 'clue' | 'place' | 'alternatives' | 'context' | 'source'>
const tower: Landmark = {
  clue: 'Find the tall Stockholm landmark built for radio and television. It has a mast on top.',
  place: 'Kaknästornet', alternatives: ['Avicii Arena', 'Stockholm City Hall'],
  context: 'Built in the 1960s, the tower was cast in concrete for radio and TV transmission.',
  source: { title: 'Stockholmskällan', url: 'https://stockholmskallan.stockholm.se/post/32647' },
}
const arena: Landmark = {
  clue: 'Find the round arena in Stockholm that people used to call Globen.',
  place: 'Avicii Arena', alternatives: ['Kaknästornet', 'Stockholm City Hall'],
  context: 'The round building is home to Sweden’s national ice hockey team. Event capacity changes with the layout.',
  source: { title: 'SGA Fastigheter', url: 'https://sgafastigheter.se/vara-arenor-fastigheter/avicii-arena/' },
}
const wall: Landmark = {
  clue: 'Find the old wall around a city on the island of Gotland. It has towers and gates.',
  place: 'Visby ringmur', alternatives: ['Kaknästornet', 'Hadrian’s Wall'],
  context: 'The limestone wall was built in stages in the Middle Ages to defend the city and its trade.',
  source: { title: 'Region Gotland', url: 'https://gotland.se/download/18.77d939c18afea4fb1265fa/1697016340530/RG_190%2520V%C3%A4rldsarvsstrategi%2520%255BWEBB%255D%2520v1.pdf#page=14' },
}
const namSong: Landmark = {
  clue: 'Find the river that flows through Vang Vieng, a town surrounded by limestone mountains.',
  place: 'Nam Song', alternatives: ['Mekong', 'Thames'],
  context: 'The Nam Song river and the limestone mountains are landmarks of Vang Vieng.',
  source: { title: 'Tourism Laos', url: 'https://www.tourismlaos.org/central-provinces/vientiane-province/' },
}
const autobahn: Landmark = {
  clue: 'Find the name for Germany’s network of motorways. It is not one single road.',
  place: 'Autobahn', alternatives: ['The Channel Tunnel', 'The Rhine'],
  context: 'The German motorway operator describes a network of about 13,300 kilometres.',
  source: { title: 'Die Autobahn GmbH des Bundes', url: 'https://www.autobahn.de/presse/mitteilung/start-der-winterdienstsaison-nachhaltig-fuer-sichere-autobahnen' },
}
const check = (prompt: string, options: readonly string[], answer: number, hint: string, why: string): Choice =>
  ({ prompt, options, answer, hint, why })

const towerCompare: Exercise = {
  reading: 'Make two paper towers. Line up their bottoms.',
  understand: check('Which ends go together?', ['The bottoms', 'The tops'], 0, 'Listen for “bottoms”.', 'Start both on the same line.'),
  apply: check('What shows which tower is taller?', ['Its top goes higher', 'Its colour is darker'], 0, 'Point to the tops.', 'When both start together, the higher top belongs to the taller tower.'),
  tryIt: 'Use two strips of paper. Point to the extra part.',
}
const towerBlocks: Exercise = {
  reading: 'Make a model tower. Lay blocks end to end. Use equal blocks. Leave no gaps.',
  understand: check('Which blocks do we need?', ['Blocks of equal length', 'Any blocks we find'], 0, 'Listen for “equal blocks”.', 'Equal blocks give the same unit each time.'),
  apply: check('What is the length if five blocks fit exactly?', ['Four blocks', 'Five blocks'], 1, 'Count each block once.', 'It measures five blocks, with no gaps or overlaps.'),
  tryIt: 'Measure a paper tower with equal blocks. Tell someone why there should be no gaps.',
}
const towerRuler: Exercise = {
  reading: 'The real tower is 155 m tall without its mast. A drawing of the tower is much smaller. Read a ruler in centimetres to measure a drawing, not the real tower.',
  understand: check('What are you measuring in centimetres with your ruler?', ['The drawing', 'The real tower'], 0, 'Read the final sentence again.', 'A ruler can measure the drawing. The text gives the real tower’s height in metres.'),
  apply: check('The drawing starts at 0 cm and ends at 15 cm. How tall is the drawing?', ['15 cm', '155 m', '16 cm'], 0, 'Read the endpoint, not the number of marks.', 'Start at zero. The top reaches 15 cm, so the drawing is 15 cm tall.'),
  tryIt: 'Draw your own tower. Put the ruler’s zero at its base and record its height, including the unit.',
}
const towerMultiply: Exercise = {
  reading: 'The real tower was cast in concrete, not built from our blocks. In a model, a child lays three pretend building blocks in a row. Each model block is 24 cm long.',
  understand: check('Which number is the length of one model block?', ['3', '24 cm'], 1, 'Look for “each”.', '24 cm is the length of each block. Three is the number of blocks.'),
  apply: check('How long is the row of three 24 cm blocks?', ['27 cm', '62 cm', '72 cm'], 2, 'Split 24 into 20 and 4.', '3 × 20 = 60 and 3 × 4 = 12; 60 + 12 = 72 cm.'),
}
const towerFloors: Exercise = {
  reading: 'The tower has 34 floors according to the Royal National City Park. That is the number of floors, not its height in metres.',
  understand: check('What does 34 count?', ['Floors', 'Metres'], 0, 'Read which word comes after 34.', 'The park gives 34 as a count of floors, not a length.'),
  apply: check('How do you split 34 into tens and ones?', ['3 tens and 4 ones', '4 tens and 3 ones'], 0, 'The first digit counts the tens.', 'Three tens make 30. Four more makes 34.'),
  tryIt: 'Draw one box per floor. Circle groups of ten.',
}
const wallTowers: Exercise = {
  reading: 'Region Gotland’s heritage strategy says the original wall had 29 towers rising from the ground and 22 towers on top of the wall.',
  understand: check('How many original towers rose from the ground?', ['22', '29'], 1, 'The two numbers describe different kinds of tower.', 'The strategy lists 29 of the towers that rose from the ground.'),
  apply: check('How do you split 29 into tens and ones?', ['2 tens and 9 ones', '9 tens and 2 ones'], 0, 'Build groups of ten from 29 marks.', 'Two tens make 20. Nine more makes 29.'),
}
const towerConvert: Exercise = {
  reading: 'The top of the concrete tower is 155 metres above its base, without the mast. A metre contains 100 centimetres.',
  understand: check('What does the 155 metres leave out?', ['The mast', 'The base of the tower'], 0, 'Look for the word “without”.', 'The figure gives the tower’s height without the mast.'),
  apply: check('How many centimetres is 155 metres?', ['1,550 cm', '15,500 cm', '155,000 cm'], 1, 'Each metre gives 100 centimetres.', '155 × 100 gives 15,500 cm. It is the same height expressed in smaller units.'),
}
const arenaNumbers: Exercise = {
  reading: 'A hockey crowd fills the arena when it reaches 13,850 people. The arena can hold a different number for a concert.',
  understand: check('Which event does 13,850 describe?', ['A concert', 'Ice hockey'], 1, 'Look for the event named next to the number.', '13,850 is the hockey capacity. It is not a general seat count for all events.'),
  apply: check('What is the value of the 3 in 13,850?', ['30', '300', '3,000'], 2, 'Count the places to the left of the ones.', 'The 3 sits in the thousands place, so it stands for 3,000.'),
}
const wallConvert: Exercise = {
  reading: 'Region Gotland describes the wall as just over 3.4 kilometres long. Use 3.4 kilometres for an estimate. One kilometre contains 1,000 metres.',
  understand: check('What does 3.4 kilometres describe?', ['The wall’s height', 'The wall’s length'], 1, 'What did Region Gotland use the figure for?', 'It is the length along the wall, not its height.'),
  apply: check('About how many metres is 3.4 kilometres?', ['340 m', '3,400 m', '34,000 m'], 1, 'Multiply by 1,000 to change kilometres into metres.', '3.4 × 1,000 = 3,400 m. Because the original figure is approximate, the result is too.'),
}
const riverTens: Exercise = {
  reading: 'The Nam Song runs through Vang Vieng. On a pretend river map for this exercise, one stop has 34 marked stones and another has 43. These are practice numbers, not a survey of the river.',
  understand: check('How many stones are marked at the first stop on our pretend map?', ['43', '34'], 1, 'Look for the first stop, not the second.', 'The story gives 34 at the first stop. The numbers belong to the pretend map.'),
  apply: check('How can you build 34 from tens and ones?', ['4 tens and 3 ones', '3 tens and 4 ones'], 1, 'Make groups of ten first and look at what is left.', '3 tens make 30, then 4 ones make 34.'),
  tryIt: 'Draw three bundles of ten marks and four separate marks. Point to the digit that tells you about the bundles.',
}
const roadConvert: Exercise = {
  reading: 'Germany has about 13,300 kilometres of Autobahn in total. This is a network of motorways. Each kilometre has 1,000 metres.',
  understand: check('Does 13,300 km describe one road or the whole network?', ['One road', 'The whole network'], 1, 'The words “in total” tell you what is being counted.', 'It is the combined length of the network, not a single journey.'),
  apply: check('About how many metres is 13,300 kilometres?', ['133,000 m', '1,330,000 m', '13,300,000 m'], 2, 'Convert from larger units to smaller ones by multiplying by 1,000.', '13,300 × 1,000 = 13,300,000 metres. The answer is still approximate.'),
}
const roadScale: Exercise = {
  reading: 'Draw a model map of two points on Germany’s motorway network. Its scale is 1 cm to 20 km. The points are 4 cm apart along the route on our model map. This is a practice route, not a measured road distance.',
  understand: check('What does 1 cm on our model represent?', ['20 km on the modelled route', 'The length of the whole Autobahn'], 0, 'Find the scale in the text.', 'The scale links a length on paper to a distance along the modelled route.'),
  apply: check('What distance does 4 cm along the route represent?', ['24 km', '80 km', '800 km'], 1, 'Each of the four centimetres stands for 20 kilometres.', '4 × 20 = 80 km on the practice route.'),
}
const towerEvidence: Exercise = {
  reading: 'Stockholmskällan describes a 155 m tower excluding the mast. Teracom, the tower’s operator, also lists 155 m without the mast. A classmate claims that 155 m is the full height including the mast.',
  understand: check('Which wording should you check against the claim?', ['Excluding the mast', 'Its role in broadcasting'], 0, 'Find the part that sets the boundary of the measurement.', '“Excluding the mast” directly qualifies what the figure covers.'),
  apply: check('Which conclusion can you defend from that source?', ['The full height is exactly 155 m', '155 m excludes the mast; the source’s 155 m figure does not establish the total'], 1, 'Separate what the text supports from what it does not tell you.', 'You can support the height without the mast. You need a separate measurement to establish the full height.'),
  tryIt: 'Write one sentence giving the claim, the evidence and the limit of that evidence.',
}

type Entry = { id: string; country: readonly string[]; cities?: readonly string[]; landmark: Landmark; exercise: Exercise; goal: string; band: string }
const sweden = ['sweden', 'sverige', 'se']
const germany = ['germany', 'deutschland', 'tyskland', 'de']
const laos = ['laos', 'lao people s democratic republic', 'lao pdr', 'lao peoples democratic republic', 'la']
const stockholm = ['stockholm', 'stockholms stad']
const entries: Entry[] = [
  { id: 'tower-compare', country: sweden, cities: stockholm, landmark: tower, exercise: towerCompare, goal: 'm34_long_short', band: '3-4' },
  { id: 'tower-blocks', country: sweden, cities: stockholm, landmark: tower, exercise: towerBlocks, goal: 'm56_length', band: '5-6' },
  { id: 'tower-floors', country: sweden, cities: stockholm, landmark: { ...tower, source: { title: 'Royal National City Park', url: 'https://www.nationalstadsparken.se/om-parken/slott-och-byggnader/kaknastornet/' } }, exercise: towerFloors, goal: 'm79_place_value_100', band: '7-9' },
  { id: 'wall-towers', country: sweden, cities: ['visby'], landmark: wall, exercise: wallTowers, goal: 'm79_place_value_100', band: '7-9' },
  { id: 'tower-ruler', country: sweden, cities: stockholm, landmark: tower, exercise: towerRuler, goal: 'm79_measure_units', band: '7-9' },
  { id: 'tower-multiply', country: sweden, cities: stockholm, landmark: tower, exercise: towerMultiply, goal: 'm79_multiply_2digit', band: '7-9' },
  { id: 'tower-convert', country: sweden, cities: stockholm, landmark: tower, exercise: towerConvert, goal: 'm1012_unit_conversion', band: '10-12' },
  { id: 'arena-numbers', country: sweden, cities: stockholm, landmark: arena, exercise: arenaNumbers, goal: 'm1012_place_value_million', band: '10-12' },
  { id: 'wall-convert', country: sweden, cities: ['visby'], landmark: wall, exercise: wallConvert, goal: 'm1012_unit_conversion', band: '10-12' },
  { id: 'river-tens', country: laos, cities: ['vang vieng', 'vangvieng', 'vang viang', 'vangviang'], landmark: namSong, exercise: riverTens, goal: 'm79_place_value_100', band: '7-9' },
  { id: 'road-convert', country: germany, landmark: autobahn, exercise: roadConvert, goal: 'm1012_unit_conversion', band: '10-12' },
  { id: 'road-scale', country: germany, landmark: autobahn, exercise: roadScale, goal: 'm13_scale_maps', band: '13+' },
  { id: 'tower-evidence', country: sweden, cities: stockholm, landmark: tower, exercise: towerEvidence, goal: 'hist_13plus_source_claim', band: '13+' },
]
function normalise(location: string | null) {
  return (location ?? '').toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, ' ').trim()
}

const shortReadings: Record<string, string> = {
  'tower-floors': 'The tower has 34 floors. The number is a count, not a height.',
  'wall-towers': 'The old wall had two kinds of tower. 29 rose from the ground. 22 sat on the wall.',
  'tower-ruler': 'The tower is 155 m tall without its mast. Measure the drawing in centimetres.',
  'tower-multiply': 'This is a model. It has three blocks. Each block is 24 cm long.',
  'tower-convert': 'The tower is 155 metres tall without the mast. 1 metre is 100 centimetres.',
  'arena-numbers': 'At a hockey match, 13,850 people fill the arena. Concerts can fit a different number.',
  'wall-convert': 'The wall is about 3.4 kilometres long. 1 kilometre is 1,000 metres.',
  'river-tens': 'Our pretend river map shows 34 stones at the first stop. It shows 43 at the second.',
  'road-convert': 'All the motorways together are about 13,300 kilometres long. 1 kilometre is 1,000 metres.',
  'road-scale': 'This is a pretend map. 1 cm stands for 20 km. The route is 4 cm on the map.',
  'tower-evidence': 'Stockholmskällan and Teracom say the tower is 155 m without the mast. A classmate says 155 m includes the mast.',
}

export function placeMissionForGoal(input: {
  city: string | null; country: string | null; band: string; goal: string; readingLevel: string | null;
}): PlaceMission | null {
  const city = normalise(input.city)
  const country = normalise(input.country)
  const entry = entries.find(x => x.band === input.band && x.goal === input.goal &&
    x.country.includes(country) && (!x.cities || x.cities.includes(city)))
  if (!entry) return null
  const readTogether = entry.band === '3-4' || entry.band === '5-6' || input.readingLevel === 'letters' || input.readingLevel === 'early'
  const clue = entry.band === '3-4' || entry.band === '5-6'
    ? 'Find the tall tower for TV. Look for a mast.' : entry.landmark.clue
  return {
    id: entry.id, ...entry.landmark, ...entry.exercise, clue, readTogether,
    reading: readTogether ? shortReadings[entry.id] ?? entry.exercise.reading : entry.exercise.reading,
    ...(entry.id === 'tower-evidence' ? { relatedSource: {
      title: 'Teracom', url: 'https://www.mynewsdesk.com/se/teracom/pressreleases/kaknaestornet-blir-en-regnbaage-igen-2086369',
    } } : {}),
  }
}

export type FieldMission = { readTogether: boolean; reading: string; understand: string; apply: string }
const fieldExercises: Readonly<Record<string, Omit<FieldMission, 'readTogether'>>> = {
  m34_maths_walk: {
    reading: 'Find a place sign or a photo.',
    understand: 'Point to something round.',
    apply: 'Point to two things alike.',
  },
  m56_length: {
    reading: 'Choose a place sign nearby. Ask its name. Draw the sign.',
    understand: 'Which part will you measure? Point to it.',
    apply: 'Use equal blocks to measure your drawing. Leave no gaps.',
  },
  m79_measure_units: {
    reading: 'Find the name of a local place on a sign, map or photo. Draw one part of it. You are measuring your drawing, not the real building.',
    understand: 'What does the length you record describe: the real place or your drawing?',
    apply: 'Line up the ruler’s zero with one end of your drawing. Record the length in centimetres and show where you read the answer.',
  },
  m79_area_squares: {
    reading: 'Find the name of a nearby football pitch on a sign or map. Make a small paper model. You are measuring the model, not the real pitch.',
    understand: 'Does area mean the space inside the boundary or the distance around it?',
    apply: 'Draw a 4-by-3 rectangle of equal squares for your model pitch. Count the squares inside. Label the result in square units.',
  },
  m1012_unit_conversion: {
    reading: 'Look up a walking route to a nearby landmark. Find its name and the distance on a map. If the map does not give a number, measure an indoor route instead.',
    understand: 'Does your number describe the walked route or a straight line? What unit is it in?',
    apply: 'Convert kilometres to metres, or metres to centimetres for your indoor route. State what you measured and show the unit conversion.',
  },
  m1012_area_shapes: {
    reading: 'Find the name of a nearby football pitch. If a public sign or website gives dimensions, use those. Otherwise label a 20 m by 10 m example as a model pitch, not the real one.',
    understand: 'Which numbers are for an actual pitch and which are assumptions? Is the diagonal the width?',
    apply: 'Find the rectangular area in square metres. Draw a diagonal from one corner to the opposite corner so it divides the rectangle into two equal triangles. Find the area of one triangle and explain why it is half.',
  },
  m13_scale_maps: {
    reading: 'Pick a monument in your area. Find its name on a map and check the map’s scale. If you do not have a scale, draw a model map and label the scale yourself.',
    understand: 'What real or model distance does one centimetre on your map represent?',
    apply: 'Measure a straight line from the monument to another public landmark. Use your scale to convert the distance and state why it might differ from the walking route.',
  },
}
export function fieldMissionForGoal(input: {
  city: string | null; country: string | null; band: string; goal: string; readingLevel: string | null;
}): FieldMission | null {
  if (!input.city?.trim() || !input.country?.trim() || !Object.hasOwn(fieldExercises, input.goal)) return null
  const readTogether = input.band === '3-4' || input.band === '5-6' || input.readingLevel === 'letters' || input.readingLevel === 'early'
  return { ...fieldExercises[input.goal], readTogether }
}
