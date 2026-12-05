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
const pisa: Landmark = {
  clue: 'Find the bell tower beside the cathedral in Pisa. It is famous for leaning.',
  place: 'Leaning Tower of Pisa', alternatives: ['Kaknästornet', 'Taipei 101'],
  context: 'The tower is the cathedral bell tower in Pisa’s Piazza del Duomo.',
  source: { title: 'Opera della Primaziale Pisana', url: 'https://www.opapisa.it/wp-content/uploads/2024/07/Scheda_informativa_Campanile_V01.pdf' },
}
const grimsta: Landmark = {
  clue: 'Find the sports ground in Hässelby-Vällingby that includes a full-size football pitch.',
  place: 'Grimsta IP', alternatives: ['Avicii Arena', 'Kaknästornet'],
  context: 'A City of Stockholm project report records the dimensions of the football pitch at this sports ground. Other pitches can be different sizes.',
  source: { title: 'City of Stockholm project report', url: 'https://meetingspublic.stockholm.se/welcome-sv/namnder-styrelser/fastighetsnamnden/mote-2021-03-09/agenda/godkand-r-1-grimsta-ip-atgardande-av-uppkomna-skador-pa-laktarbyggnad-och-fotbollsplan-genomforandebeslutpdf-93537?downloadMode=open#page=2' },
}
const taipeiTower: Landmark = {
  clue: 'Find the tall building in Taipei with an observatory on the 89th floor.',
  place: 'Taipei 101', alternatives: ['Leaning Tower of Pisa', 'Kaknästornet'],
  context: 'The building’s operator gives the height of the 89th-floor observation deck separately from the height of the tower.',
  source: { title: 'Taipei 101 Observatory', url: 'https://www.taipei-101.com.tw/en/observatory/' },
}
const mutianyu: Landmark = {
  clue: 'Find the section of the Great Wall in Beijing’s Huairou District known for its many watchtowers.',
  place: 'Mutianyu Great Wall', alternatives: ['Visby ringmur', 'Taipei 101'],
  context: 'Beijing’s municipal government identifies Mutianyu as a Ming-era section of the Great Wall.',
  source: { title: 'Beijing municipal government', url: 'https://english.beijing.gov.cn/travellinginbeijing/attractions/202603/t20260325_4566115.html' },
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

const arenaSeats: Exercise = {
  reading: 'Globen’s capacity depends on the event layout. In our pretend seating plan, one section has 452 seats. Families have booked 178 of them.',
  understand: check('Does 452 describe the real arena?', ['Yes, it is the arena capacity', 'No, it is one section of a pretend plan'], 1, 'Look for “pretend” and “one section”.', '452 and 178 are for a practice seating plan, not a real booking.'),
  apply: check('How many seats are not booked in this model?', ['274', '284', '630'], 0, 'Align the hundreds, tens and ones. You need to exchange to subtract eight ones from two.', '452 − 178 = 274. Exchange a ten for ten ones, then a hundred for ten tens.'),
  tryIt: 'Draw a hundreds, tens and ones grid. Show the exchanges and check by adding 178 + 274.',
}
const wallHistory: Exercise = {
  reading: 'Region Gotland describes a limestone wall built in stages to defend Visby and its trade. A solid wall created a barrier along the edge of the town.',
  understand: check('What was one reason for building the wall?', ['To protect the town and trade', 'To mark where people should plant trees'], 0, 'Look for the words “to defend”.', 'Defence was a reason for building the wall.'),
  apply: check('Which describes a result of putting up the wall?', ['People decided they wanted protection', 'The town had a stone barrier around it'], 1, 'A result is what happened after the builders acted.', 'Wanting protection comes before building. Having a barrier comes afterwards.'),
  tryIt: 'Explain the difference in two sentences: “They built it because…” and “As a result…”.',
}
const riverSummary: Exercise = {
  reading: 'Vang Vieng sits beside the Nam Song. Limestone peaks and cliffs rise around the town. Tourism Laos describes a landscape marked by both the river and the mountains.',
  understand: check('What is the passage mostly about?', ['How to buy a boat', 'The landscape around Vang Vieng'], 1, 'Look for what both the river and the peaks describe.', 'Both details tell us what the land around the town looks like.'),
  apply: check('Which sentence sums up the passage best?', ['Vang Vieng lies beside a river and is surrounded by limestone peaks.', 'Vang Vieng has only flat land and no river.'], 0, 'Keep the main idea and its two strongest details.', 'This keeps the river and the limestone landscape in one sentence.'),
  tryIt: 'Say the main idea in your own words. Keep it to one sentence.',
}
const pisaAngle: Exercise = {
  reading: 'Pisa’s bell tower leans. Imagine a practice drawing, not a measurement of the real tower. Its tower line leans to the right from its base. The ground line also runs to the right from that base.',
  understand: check('Which lines meet at the marked base in this drawing?', ['The leaning tower line and the ground line', 'Two lines at the top of the tower'], 0, 'Both lines in the last two sentences start at the base.', 'The angle we are comparing is between those two lines at the base.'),
  apply: check('How does that opening compare with a square paper corner?', ['It is wider', 'It is narrower', 'It is the same'], 1, 'Draw a vertical line at the base first. The right-leaning line moves toward the ground line.', 'The vertical and ground lines originally make a right angle. Leaning toward the ground makes a smaller opening.'),
  tryIt: 'Draw a second model that leans to the left. Compare its opening with the same right-pointing ground line.',
}
const pitchArea: Exercise = {
  reading: 'A City of Stockholm report records the rectangular pitch at Grimsta IP as 105 metres long and 65 metres wide. Imagine drawing a diagonal across that rectangle on paper.',
  understand: check('Which number is the width of the pitch in the report?', ['65 m', '105 m'], 0, 'Find the word “wide”.', '65 metres is the width, not the diagonal.'),
  apply: check('What is the area on one side of that diagonal?', ['6,825 m²', '3,412.5 m²', '170 m²'], 1, 'Multiply length by width, then halve the rectangle’s area.', 'The full rectangle is 105 × 65 = 6,825 m². The diagonal makes two equal triangles, each 3,412.5 m².'),
  tryIt: 'Draw a small rectangle and cut it along a diagonal. Turn one piece round to check the triangles are equal.',
}
const taipeiRound: Exercise = {
  reading: 'Taipei 101 describes the observation deck on floor 89 as 382 metres above the ground. The floor number and the height are two different measurements.',
  understand: check('What does 382 describe?', ['The floor number', 'The deck’s height in metres'], 1, 'Which number has the unit “metres”?', '382 metres is the deck height. 89 names the floor.'),
  apply: check('What is that height to the nearest ten and the nearest hundred?', ['380 m and 400 m', '390 m and 300 m', '380 m and 300 m'], 0, 'Compare 382 with 380 and 390, then with 300 and 400.', '382 is closer to 380 than 390. It is also closer to 400 than 300.'),
  tryIt: 'Mark 380, 382 and 390 on one number line. Use another line for the hundreds.',
}
const wallMap: Exercise = {
  reading: 'Beijing’s municipal government locates the Mutianyu section of the Great Wall in Huairou District. Huairou is within Beijing Municipality, which is in China. On a map, urban Beijing and the municipality are not the same area.',
  understand: check('Which district contains the Mutianyu section?', ['Huairou', 'Beijing Municipality'], 0, 'The first sentence names a district, not the municipality.', 'Huairou is the district. Beijing is the larger municipality.'),
  apply: check('Which order goes from the smallest area to the largest?', ['China → Huairou District → Beijing Municipality', 'Huairou District → Beijing Municipality → China'], 1, 'Put the district inside the municipality and the municipality inside the country.', 'Huairou is within Beijing Municipality. Beijing Municipality is within China.'),
  tryIt: 'Draw three boxes, one inside the next. Label the boxes with the three areas and mark Mutianyu in the smallest.',
}

type Entry = { id: string; country: readonly string[]; cities?: readonly string[]; landmark: Landmark; exercise: Exercise; goal: string; band: string }
const sweden = ['sweden', 'sverige', 'se']
const germany = ['germany', 'deutschland', 'tyskland', 'de']
const laos = ['laos', 'lao people s democratic republic', 'lao pdr', 'lao peoples democratic republic', 'la']
const stockholm = ['stockholm', 'stockholms stad']
const pisaCities = ['pisa']
const taipeiCities = ['taipei', 'taipei city', 'taibei', 'taipei municipality', '臺北', '臺北市', '台北', '台北市']
const beijingCities = ['beijing', 'beijing city', 'beijing municipality', 'peking', '北京市', '北京']
const vangVieng = ['vang vieng', 'vangvieng', 'vang viang', 'vangviang']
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
  { id: 'river-tens', country: laos, cities: vangVieng, landmark: namSong, exercise: riverTens, goal: 'm79_place_value_100', band: '7-9' },
  { id: 'road-convert', country: germany, landmark: autobahn, exercise: roadConvert, goal: 'm1012_unit_conversion', band: '10-12' },
  { id: 'road-scale', country: germany, landmark: autobahn, exercise: roadScale, goal: 'm13_scale_maps', band: '13+' },
  { id: 'tower-evidence', country: sweden, cities: stockholm, landmark: tower, exercise: towerEvidence, goal: 'hist_13plus_source_claim', band: '13+' },
  { id: 'arena-seats', country: sweden, cities: stockholm, landmark: arena, exercise: arenaSeats, goal: 'm79_column_sub', band: '7-9' },
  { id: 'wall-history', country: sweden, cities: ['visby'], landmark: wall, exercise: wallHistory, goal: 'hist_7-9_cause_effect', band: '7-9' },
  { id: 'river-summary', country: laos, cities: vangVieng, landmark: namSong, exercise: riverSummary, goal: 'e79_summarise', band: '7-9' },
  { id: 'pisa-angle', country: ['italy', 'italia', 'italien', 'it'], cities: pisaCities, landmark: pisa, exercise: pisaAngle, goal: 'm79_angles_lines', band: '7-9' },
  { id: 'grimsta-area', country: sweden, cities: stockholm, landmark: grimsta, exercise: pitchArea, goal: 'm1012_area_shapes', band: '10-12' },
  { id: 'taipei-round', country: ['taiwan', 'taiwan province of china', 'taiwan republic of china', 'tw', '臺灣', '台灣'], cities: taipeiCities, landmark: taipeiTower, exercise: taipeiRound, goal: 'm79_round_10_100', band: '7-9' },
  { id: 'mutianyu-map', country: ['china', 'kina', 'cn', 'mainland china', 'people s republic of china', '中国', '中华人民共和国'], cities: beijingCities, landmark: mutianyu, exercise: wallMap, goal: 'g79_cities_regions', band: '7-9' },
]
function normalise(location: string | null) {
  return (location ?? '').toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
}

const shortReadings: Record<string, string> = {
  'arena-seats': 'This is a pretend plan. One section has 452 seats. Families booked 178 seats.',
  'wall-history': 'People built the wall to protect Visby and its trade. The wall formed a barrier.',
  'river-summary': 'The Nam Song flows by Vang Vieng. Limestone mountains rise around the town.',
  'pisa-angle': 'Look at a pretend drawing. The tower line leans right. The ground line goes right too.',
  'grimsta-area': 'In the report, the pitch is 105 m long and 65 m wide. Draw a diagonal across its rectangle.',
  'taipei-round': 'The deck is on floor 89. The deck is 382 m high.',
  'mutianyu-map': 'Mutianyu is in Huairou District. Huairou is in Beijing Municipality. Beijing is in China.',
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
