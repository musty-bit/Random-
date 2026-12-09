(function () {
'use strict';
const CATS = window.CATS || [], IMP = window.IMPOSTER || [], TOP = window.TOP10 || [];
const $app = document.getElementById('app');

/* ---------- storage (safe) ---------- */
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};

/* ---------- strings ---------- */
const T = {
ar: {
  tagline: 'ألعاب الجَمعة — جوال واحد يكفي، فريق ضد فريق',
  play: 'يلا نلعب', cont: 'كمّل اللعبة', newGame: 'لعبة جديدة', howTo: 'طريقة اللعب', gotIt: 'فهمت',
  home: 'الرئيسية', back: 'رجوع', start: 'ابدأ', yes: 'إيه', no: 'لا',
  teams: 'تحدّي الفرق', teamsDesc: 'اختاروا ٦ فئات، وكل سؤال نقاطه حسب صعوبته: ٢٠٠ سهل، ٤٠٠ متوسط، ٦٠٠ صعب. اللي يجاوب صح ياخذ النقاط.',
  imp: 'مين الدخيل؟', impDesc: 'الكل ياخذ نفس الكلمة إلا واحد… قولوا كلمات لها علاقة واكشفوا الدخيل قبل لا يفلت.',
  stats: '{c} فئة • {q} سؤال • {l} قائمة توب 10 • {w} كلمة للدخيل',
  team1: 'الفريق الأول', team2: 'الفريق الثاني', timer: 'وقت الإجابة', off: 'بدون', s: 'ث', lifelines: 'وسائل المساعدة',
  chooseCats: 'اختاروا ٦ فئات', nowPicks: 'الحين يختار: {team}', ready: 'جاهزين! 🔥', random: 'عشوائي', clear: 'مسح',
  yourTurn: 'دوركم', endGame: 'إنهاء اللعبة', endConfirm: 'متأكدين تبون تنهون اللعبة وتشوفون النتيجة؟',
  turnOf: 'دور {team}', steal: 'فرصة {team} للسرقة!', timeUp: 'خلص الوقت ⏰', reveal: 'اكشف الجواب', answer: 'الجواب',
  whoGot: 'مين جاوب صح؟', nobody: 'ولا أحد', close: 'إغلاق',
  life_call: 'اتصال بصديق', life_two: 'جوابين', life_dbl: 'دبل',
  on_call: '📞 +٣٠ ثانية', on_two: '✌️ مسموح جوابين', on_dbl: '×2 لـ{team}',
  winner: '{team} فاز!', tie: 'تعادل!', rematch: 'لعبة جديدة',
  players: 'عدد اللاعبين', playerN: 'لاعب {n}', wordCats: 'فئات الكلمات', all: 'الكل', mode: 'نوع اللعب',
  classic: 'كلاسيك', classicD: 'الدخيل يدري إنه دخيل وما يعرف الكلمة',
  under: 'متخفّي', underD: 'الدخيل ياخذ كلمة قريبة… وما يدري إنه الدخيل!',
  hint: 'تلميح: الدخيل يشوف الفئة', impCount: 'عدد الدخلاء', rounds: 'عدد الجولات', twoNeeds: '(٢ يحتاج ٦ لاعبين أو أكثر)',
  passTo: 'مرّر الجهاز إلى', noPeek: 'لا أحد يطالع الشاشة غيره 👀', iAm: 'أنا {name} — اكشف كلمتي',
  youImp: 'أنت الدخيل!', impTip: 'لا تنكشف… اسمع كلماتهم وقول شي يمشي معاهم.', category: 'الفئة', yourWord: 'كلمتك السرية',
  hidePass: 'خبّها ومرّر', allSeen: 'خبّها — الكل شاف كلمته ✓',
  roundX: 'الجولة {n} من {m}', roundTip: 'كل واحد بالترتيب يقول كلمة وحدة لها علاقة بالكلمة السرية. لا تكون واضحة مرة… ولا بعيدة مرة.',
  nextRound: 'الجولة التالية', toVote: 'وقت التصويت!', skipVote: 'روحوا للتصويت الحين',
  voteTitle: 'مين الدخيل؟', voteTip: 'تناقشوا وصوّتوا بصوت عالي، وبعدين اختاروا اللي عليه أكثر أصوات.', pickK: 'اختاروا {k}', confirmVote: 'اكشف!',
  caught: 'انكشف الدخيل!', escaped: 'الدخيل فلت منكم!', impWas: 'الدخيل', impsWere: 'الدخلاء',
  lastChance: 'فرصة أخيرة: يا دخيل، قول الكلمة السرية بصوت عالي!', guessed: 'خمّنها صح ✅', missed: 'غلط ❌',
  stoleIt: 'الدخيل خمّن الكلمة وسرق نقطة!', theWord: 'الكلمة السرية', impWord: 'كلمة الدخيل', scores: 'النقاط',
  nextWord: 'كلمة جديدة', editPlayers: 'تعديل اللاعبين', resetScores: 'تصفير النقاط',
  sound: 'الصوت', fullscreen: 'ملء الشاشة', noMap: 'الخريطة تحتاج إنترنت — تأكدوا من الاتصال وافتحوا السؤال مرة ثانية',
  top: 'توب 10', topDesc: 'قوائم مرتّبة: الجواب اللي الكل يعرفه بنقطة وحدة، واللي ما يجي على بال أحد ياخذ لين ١٠ نقاط.',
  listsN: 'عدد القوائم', livesN: 'الأخطاء المسموحة لكل فريق', listX: 'القائمة {n} من {m}',
  guessPh: 'اكتبوا الجواب…', submit: 'جاوب', dontKnow: 'ما نعرف', revealList: 'اكشف القائمة', undo: 'تراجع',
  nextList: 'القائمة التالية', finalRes: 'النتيجة النهائية', saysTurn: 'دور {team} — قولوا جواب',
  hit: 'صح! {name} +{pts}', miss: '«{g}» مو موجودة بالقائمة', dup: '«{name}» انقالت قبل — جربوا جواب ثاني',
  ambig: 'حددوا أكثر — فيه أكثر من جواب يشبهه', listOver: 'خلصت القائمة!', ptsShort: 'ن',
  pointsHint: 'الجواب رقم ١ بنقطة… والأخير بأعلى نقاط',
  howTop: [
    'الجهاز يختار قوائم مرتّبة (مثل: أكبر ١٠ دول مساحة).',
    'الفرق تتناوب: كل دور تقولون جواب واحد ويكتبه واحد منكم.',
    'كل جواب صح ياخذ نقاط حسب ترتيبه: رقم ١ (اللي الكل يعرفه) بنقطة، ورقم ١٠ بعشر نقاط. الجواب النادر يسوى أكثر!',
    'الجواب الغلط أو «ما نعرف» ينقص قلب ❤️ من الفريق. اللي تخلص قلوبه يوقف، والثاني يكمل.',
    'تخلص القائمة إذا انكشفت كلها أو خلصت قلوب الفريقين. «تراجع» يلغي آخر محاولة لو صار خطأ بالكتابة.',
    'الإملاء مو مشكلة كبيرة — اللعبة تقبل الأخطاء البسيطة، وتقبل العربي والإنجليزي.'
  ],
  howTeams: [
    'كل فريق يختار ٣ فئات بالتناوب (المجموع ٦).',
    'كل فئة فيها ٦ أسئلة: ٢٠٠ (سهل)، ٤٠٠ (متوسط)، ٦٠٠ (صعب) — مرتين.',
    'الفريق اللي عليه الدور يختار سؤال ويجاوب. إذا خلص وقتهم، الفريق الثاني ياخذ فرصة يسرق بنص الوقت.',
    'اكشفوا الجواب واضغطوا على الفريق اللي جاوب صح — النقاط تروح له. الدور يتبادل بعد كل سؤال.',
    'كل فريق عنده ٣ وسائل مساعدة، كل وحدة مرة باللعبة: 📞 اتصال بصديق (+٣٠ ثانية)، ✌️ جوابين، ×2 دبل (النقاط مضاعفة إذا جاوبتوا صح).',
    'تقدرون تعدلون النقاط يدوياً بـ + و −. اللي عنده أكثر نقاط بعد ما تخلص اللوحة يفوز!'
  ],
  howImp: [
    'حددوا عدد اللاعبين واكتبوا أسماءكم.',
    'مرّروا الجهاز: كل واحد يشوف كلمته بالسر، ويخبّيها قبل لا يمرّر.',
    'الكل عنده نفس الكلمة… إلا الدخيل.',
    'بكل جولة، كل لاعب بالترتيب يقول كلمة وحدة لها علاقة بالكلمة السرية.',
    'بعد الجولات، تناقشوا وصوّتوا على الدخيل.',
    'النقاط: إذا انكشف الدخيل، كل البقية +1 — إلا إذا خمّن الكلمة فهو ياخذ +1. إذا فلت، الدخيل ياخذ +2.'
  ]
},
en: {
  tagline: 'Party games for the whole majlis — one phone, two teams',
  play: 'Play', cont: 'Continue game', newGame: 'New game', howTo: 'How to play', gotIt: 'Got it',
  home: 'Home', back: 'Back', start: 'Start', yes: 'Yes', no: 'No',
  teams: 'Team Showdown', teamsDesc: 'Pick 6 categories. Every question is worth points by difficulty: 200 easy, 400 medium, 600 hard. Answer right, take the points.',
  imp: 'Who\'s the Imposter?', impDesc: 'Everyone gets the same word except one. Say words that fit and catch the imposter before they slip away.',
  stats: '{c} categories • {q} questions • {l} Top 10 lists • {w} imposter words',
  team1: 'Team 1', team2: 'Team 2', timer: 'Answer time', off: 'Off', s: 's', lifelines: 'Lifelines',
  chooseCats: 'Choose 6 categories', nowPicks: 'Now picking: {team}', ready: 'Ready! 🔥', random: 'Random', clear: 'Clear',
  yourTurn: 'Your turn', endGame: 'End game', endConfirm: 'End the game now and see the result?',
  turnOf: '{team}\'s turn', steal: '{team} can steal!', timeUp: 'Time\'s up ⏰', reveal: 'Reveal answer', answer: 'Answer',
  whoGot: 'Who got it right?', nobody: 'Nobody', close: 'Close',
  life_call: 'Phone a friend', life_two: 'Two answers', life_dbl: 'Double',
  on_call: '📞 +30 seconds', on_two: '✌️ Two answers allowed', on_dbl: '×2 for {team}',
  winner: '{team} wins!', tie: 'It\'s a tie!', rematch: 'New game',
  players: 'Players', playerN: 'Player {n}', wordCats: 'Word categories', all: 'All', mode: 'Mode',
  classic: 'Classic', classicD: 'The imposter knows they\'re the imposter, but not the word',
  under: 'Undercover', underD: 'The imposter gets a similar word… and doesn\'t know it!',
  hint: 'Hint: imposter sees the category', impCount: 'Imposters', rounds: 'Rounds', twoNeeds: '(2 needs 6+ players)',
  passTo: 'Pass the device to', noPeek: 'Nobody else looks at the screen 👀', iAm: 'I\'m {name} — show my word',
  youImp: 'You\'re the imposter!', impTip: 'Don\'t get caught. Listen to their words and say something that blends in.', category: 'Category', yourWord: 'Your secret word',
  hidePass: 'Hide & pass', allSeen: 'Hide — everyone has seen theirs ✓',
  roundX: 'Round {n} of {m}', roundTip: 'Going in order, each player says ONE word linked to the secret word. Not too obvious… not too vague.',
  nextRound: 'Next round', toVote: 'Time to vote!', skipVote: 'Skip to the vote',
  voteTitle: 'Who\'s the imposter?', voteTip: 'Discuss, vote out loud, then tap whoever got the most votes.', pickK: 'Pick {k}', confirmVote: 'Reveal!',
  caught: 'Imposter caught!', escaped: 'The imposter got away!', impWas: 'The imposter', impsWere: 'The imposters',
  lastChance: 'Last chance: imposter, say the secret word out loud!', guessed: 'Guessed it ✅', missed: 'Wrong ❌',
  stoleIt: 'The imposter guessed the word and stole a point!', theWord: 'Secret word', impWord: 'Imposter\'s word', scores: 'Scores',
  nextWord: 'New word', editPlayers: 'Edit players', resetScores: 'Reset scores',
  sound: 'Sound', fullscreen: 'Fullscreen', noMap: 'The map needs internet — check the connection and open the question again',
  top: 'Top 10', topDesc: 'Ranked lists: the answer everyone knows is worth 1 point, the one nobody thinks of is worth up to 10.',
  listsN: 'Number of lists', livesN: 'Wrong answers allowed per team', listX: 'List {n} of {m}',
  guessPh: 'Type the answer…', submit: 'Answer', dontKnow: 'Pass', revealList: 'Reveal list', undo: 'Undo',
  nextList: 'Next list', finalRes: 'Final result', saysTurn: '{team}\'s turn — give an answer',
  hit: 'Correct! {name} +{pts}', miss: '"{g}" isn\'t on the list', dup: '"{name}" was already found — try another',
  ambig: 'Be more specific — that matches more than one answer', listOver: 'List complete!', ptsShort: 'pt',
  pointsHint: 'Answer #1 is worth 1 point… the last one is worth the most',
  howTop: [
    'The game picks ranked lists (e.g. the 10 largest countries by area).',
    'Teams take turns: each turn you give one answer and someone types it in.',
    'A correct answer scores its rank: #1 (the obvious one) is 1 point, #10 is 10 points. Rare answers pay more!',
    'A wrong answer or a pass costs the team a heart ❤️. A team with no hearts left sits out and the other team carries on.',
    'The list ends when every answer is found or both teams are out of hearts. "Undo" cancels the last attempt if it was a typo.',
    'Spelling is forgiving — small typos are fine, and Arabic or English both work.'
  ],
  howTeams: [
    'Each team picks 3 categories, taking turns (6 in total).',
    'Each category has 6 questions: 200 (easy), 400 (medium), 600 (hard) — two of each.',
    'The team whose turn it is picks a question and answers. If their time runs out, the other team gets a chance to steal with half the time.',
    'Reveal the answer and tap the team that got it right — they get the points. Turns swap after every question.',
    'Each team has 3 lifelines, once per game: 📞 Phone a friend (+30 seconds), ✌️ Two answers, ×2 Double (points doubled if you get it right).',
    'Fix scores by hand with + and −. Most points when the board is cleared wins!'
  ],
  howImp: [
    'Set the number of players and type your names.',
    'Pass the device: each player secretly looks at their word, then hides it before passing on.',
    'Everyone has the same word… except the imposter.',
    'Each round, going in order, every player says one word linked to the secret word.',
    'After the rounds, discuss and vote for the imposter.',
    'Scoring: if the imposter is caught, everyone else gets +1 — unless the imposter guesses the word, then they get +1. If the imposter escapes, they get +2.'
  ]
}};
/* ---------- strings added in the redesign (plain text, no emoji: icons are drawn) ---------- */
Object.assign(T.ar, {
  ready: 'جاهزين!', timeUp: 'خلص الوقت', on_call: 'زيادة ٣٠ ثانية', on_two: 'مسموح جوابين',
  noPeek: 'لا أحد يطالع الشاشة غيره', guessed: 'خمّنها صح', missed: 'غلط', allSeen: 'خبّها — الكل شاف كلمته',
  noMap: 'الخريطة تحتاج إنترنت — تأكدوا من الاتصال وافتحوا السؤال مرة ثانية',
  pickGame: 'اختاروا لعبة',
  teamsShort: '٦ فئات تختارونها و٣٦ سؤال، والنقاط حسب الصعوبة.',
  topShort: 'خمّنوا القوائم المرتّبة — الجواب النادر نقاطه أعلى.',
  impShort: 'الكل يعرف الكلمة السرية إلا واحد… اكشفوه قبل لا يفلت.',
  m_twoTeams: 'فريقين', m_players: '٣–١٥ لاعب', m_lists: '{n} قائمة', m_cats: '{n} فئة', m_words: '{n} كلمة',
  inProgress: 'لعبة شغّالة', resTeams: 'باقي {n} من {m} سؤال', resTop: 'القائمة {n} من {m}', resImp: '{n} لاعبين',
  teamsH: 'الفرق', settingsH: 'الإعدادات',
  sub_teams: 'سمّوا الفريقين، وبعدين كل فريق يختار ٣ فئات بالتناوب.',
  sub_top: 'فريقين يتناوبون على تخمين قوائم مرتّبة. الجواب الصح ياخذ نقاط ترتيبه.',
  sub_imp: 'جوال واحد يتمرّر بين اللاعبين، وكل واحد يشوف كلمته بالسر.',
  picking: 'يختار الحين', slotsHint: 'اضغطوا على فئة مختارة عشان تشيلونها',
  qDone: '{d} من {m} سؤال', listProg: 'القائمة {n} من {m}',
  adjTitle: 'نقاط {team}', adjHint: 'للتصحيح فقط — لو انحسبت نقاط بالغلط.', done: 'تم', used: 'مستخدمة', active: 'مفعّلة',
  editScore: 'تعديل النقاط', byPts: 'بفارق {n} نقطة', backBoard: 'رجوع للوحة',
  stealSub: 'عندكم نص الوقت', overSub: 'اكشفوا الجواب', callSub: 'زيادة ٣٠ ث', twoSub: 'محاولتين', dblSub: 'نقاط ×٢',
  replaceQ: 'فيه لعبة شغّالة. تبون تمسحونها وتبدون لعبة جديدة؟',
  grp_pics: 'صور وإيموجي', grp_geo: 'دول وعالم', grp_know: 'معلومات وعلوم', grp_sport: 'رياضة', grp_fun: 'ترفيه',
  grp_culture: 'ثقافة ودين', grp_puzzle: 'ألغاز', grp_other: 'المزيد',
  wordsHint: 'اختاروا فئة أو أكثر، أو خلّوها على «الكل».', teamPh1: 'مثلاً: الصقور', teamPh2: 'مثلاً: النجوم', heat1: 'سهل', heat2: 'متوسط', heat3: 'صعب', dblFor: 'دبل لـ{team}', impIs: 'دخيل', firstSays: 'يبدأ',
  howTeams: [
    'كل فريق يختار ٣ فئات بالتناوب (المجموع ٦).',
    'كل فئة فيها ٦ أسئلة: ٢٠٠ (سهل)، ٤٠٠ (متوسط)، ٦٠٠ (صعب) — مرتين.',
    'الفريق اللي عليه الدور يختار سؤال ويجاوب. إذا خلص وقتهم، الفريق الثاني ياخذ فرصة يسرق بنص الوقت.',
    'اكشفوا الجواب واضغطوا على الفريق اللي جاوب صح — النقاط تروح له. الدور يتبادل بعد كل سؤال.',
    'كل فريق عنده ٣ وسائل مساعدة، كل وحدة مرة وحدة باللعبة: اتصال بصديق (+٣٠ ثانية)، جوابين، ودبل (النقاط مضاعفة إذا جاوبتوا صح).',
    'لو انحسبت نقاط بالغلط، اضغطوا على رقم نقاط الفريق وعدّلوها. اللي عنده أكثر نقاط بعد ما تخلص اللوحة يفوز!'
  ],
  howTop: [
    'الجهاز يختار قوائم مرتّبة (مثل: أكبر ١٠ دول مساحة).',
    'الفرق تتناوب: كل دور تقولون جواب واحد ويكتبه واحد منكم.',
    'كل جواب صح ياخذ نقاط حسب ترتيبه: رقم ١ (اللي الكل يعرفه) بنقطة، ورقم ١٠ بعشر نقاط. الجواب النادر يسوى أكثر!',
    'الجواب الغلط أو «ما نعرف» ينقص قلب من الفريق. اللي تخلص قلوبه يوقف، والثاني يكمل.',
    'تخلص القائمة إذا انكشفت كلها أو خلصت قلوب الفريقين. «تراجع» يلغي آخر محاولة لو صار خطأ بالكتابة.',
    'الإملاء مو مشكلة كبيرة — اللعبة تقبل الأخطاء البسيطة، وتقبل العربي والإنجليزي.'
  ]
});
Object.assign(T.en, {
  ready: 'Ready!', timeUp: 'Time\'s up', on_call: '+30 seconds', on_two: 'Two answers allowed',
  noPeek: 'Nobody else looks at the screen', guessed: 'Guessed it', missed: 'Wrong', allSeen: 'Hide — everyone has seen theirs',
  pickGame: 'Pick a game',
  teamsShort: '6 categories you choose, 36 questions, points by difficulty.',
  topShort: 'Guess the ranked lists. Rarer answers score more.',
  impShort: 'Everyone knows the secret word except one. Catch them before they slip away.',
  m_twoTeams: '2 teams', m_players: '3–15 players', m_lists: '{n} lists', m_cats: '{n} categories', m_words: '{n} words',
  inProgress: 'Game in progress', resTeams: '{n} of {m} questions left', resTop: 'List {n} of {m}', resImp: '{n} players',
  teamsH: 'Teams', settingsH: 'Settings',
  sub_teams: 'Name both teams, then each team picks 3 categories, taking turns.',
  sub_top: 'Two teams take turns guessing ranked lists. A right answer scores its rank.',
  sub_imp: 'One phone, passed around. Everyone sees their word in secret.',
  picking: 'Picking now', slotsHint: 'Tap a chosen category to remove it',
  qDone: '{d} of {m} questions', listProg: 'List {n} of {m}',
  adjTitle: '{team} score', adjHint: 'For corrections only, if points were given by mistake.', done: 'Done', used: 'Used', active: 'On',
  editScore: 'Edit score', byPts: 'by {n} points', backBoard: 'Back to board',
  stealSub: 'You get half the time', overSub: 'Reveal the answer', callSub: '+30s', twoSub: 'Two tries', dblSub: 'Points ×2',
  replaceQ: 'A game is in progress. Discard it and start a new one?',
  grp_pics: 'Pictures & emoji', grp_geo: 'World & countries', grp_know: 'Knowledge & science', grp_sport: 'Sports', grp_fun: 'Entertainment',
  grp_culture: 'Culture & faith', grp_puzzle: 'Puzzles', grp_other: 'More',
  wordsHint: 'Pick one or more, or leave it on All.', teamPh1: 'e.g. Falcons', teamPh2: 'e.g. Stars', heat1: 'easy', heat2: 'medium', heat3: 'hard', dblFor: 'Double for {team}', impIs: 'imposter', firstSays: 'Starts',
  howTeams: [
    'Each team picks 3 categories, taking turns (6 in total).',
    'Each category has 6 questions: 200 (easy), 400 (medium), 600 (hard), two of each.',
    'The team whose turn it is picks a question and answers. If their time runs out, the other team gets a chance to steal with half the time.',
    'Reveal the answer and tap the team that got it right: they get the points. Turns swap after every question.',
    'Each team has 3 lifelines, once per game: Phone a friend (+30 seconds), Two answers, and Double (points doubled if you get it right).',
    'If points were given by mistake, tap a team\'s score to fix it. Most points when the board is cleared wins!'
  ],
  howTop: [
    'The game picks ranked lists (e.g. the 10 largest countries by area).',
    'Teams take turns: each turn you give one answer and someone types it in.',
    'A correct answer scores its rank: #1 (the obvious one) is 1 point, #10 is 10 points. Rare answers pay more!',
    'A wrong answer or a pass costs the team a heart. A team with no hearts left sits out and the other team carries on.',
    'The list ends when every answer is found or both teams are out of hearts. "Undo" cancels the last attempt if it was a typo.',
    'Spelling is forgiving: small typos are fine, and Arabic or English both work.'
  ]
});
/* ---------- strings for the hub, details pages, rosters and the newer games ---------- */
Object.assign(T.ar, {
  introTitle: 'ألعاب الجمعة بجوال واحد', introGo: 'يلا نبدأ', skip: 'تخطّي',
  f1: 'جوال واحد للكل', f1d: 'لا تحميل ولا حسابات', f2: 'فرق أو كل واحد لحاله', f2d: 'من لاعبين لين ٢٠', f3: '{n} ألعاب', f3d: 'أسئلة، تمثيل، كلمات وضحك',
  hubTitle: '{n} ألعاب لجمعتكم', hubSub: 'اختاروا لعبة عشان تشوفون طريقتها وتجهّزونها.',
  f_all: 'الكل', f_teams: 'فرق', f_players: 'لاعبين', newTag: 'جديدة',
  k_teams: 'فريقين', k_players: 'كل واحد لحاله', playersRange: '{a}–{b} لاعب', minsRange: '{a}–{b} دقيقة',
  need_phone: 'جوال واحد بس', need_paper: 'جوال + ورقة وقلم لكل لاعب',
  d_players: 'اللاعبين', d_time: 'المدة تقريباً', d_kind: 'نوع اللعب', d_need: 'تحتاجون',
  d_about: 'وش اللعبة؟', d_how: 'طريقة اللعب', d_tips: 'نصايح', setUp: 'جهّزوا اللعبة', allGames: 'كل الألعاب', back: 'رجوع',
  members: 'اللاعبين', optional: 'اختياري', addPlayer: 'أضف لاعب', namePh: 'اكتبوا اسم…', add: 'إضافة', remove: 'شيل',
  presets: 'أسماء جاهزة', custom: 'أو اكتبوا اسم', teamMin: 'كل فريق يحتاج {n} لاعبين على الأقل',
  needPlayers: 'تحتاجون {n} لاعبين على الأقل', maxPlayers: 'الحد الأعلى {n} لاعب', playersCount: '{n} لاعب',
  emptyRoster: 'لسا ما أضفتوا أحد. اكتبوا الأسماء تحت.', upNow: 'يجاوب: {name}', actorNow: 'الدور على: {name}', shuffleTeams: 'وزّعوا عشوائي',
  roundTime: 'وقت الدور', turnsN: 'عدد الأدوار لكل فريق', skips: 'التخطّي', allowed: 'مسموح', notAllowed: 'ممنوع',
  wordCats2: 'فئات الكلمات', actionsCat: 'حركات وأفعال',
  passPhone: 'مرّروا الجوال إلى', ofTeam: 'من فريق {team}', actRule: 'مثّل بدون كلام ولا أصوات', descRule: 'وصّف بدون ما تقول الكلمة أو جزء منها',
  readyGo: 'جاهز؟ ابدأ', got: 'صح', skipW: 'تخطّي', turnOver: 'خلص الوقت!', turnPts: '{team} جاب {n}', fixHint: 'اضغطوا على أي كلمة لتصحيحها', saveTurn: 'تمام، الدور اللي بعده', seeResult: 'النتيجة النهائية',
  turnX: 'الدور {n} من {m}', noWords: 'ما فيه كلمات', wordsRight: 'كلمات صح',
  qCount: 'عدد الأسئلة', level: 'الصعوبة', mixed: 'خليط', buzzHint: 'حطّوا الجوال بالنص بين الفريقين', buzzIt: 'اضغط!', buzzed: '{team} ضغط أول!',
  buzzWait: 'استعدوا…', right: 'صح', wrong: 'غلط', nextQ: 'السؤال اللي بعده', showAns: 'اكشف الجواب', nobodyBuzz: 'محد عرف', qX: 'السؤال {n} من {m}', otherChance: 'فرصة {team}!',
  minN: 'أقل شي {n}', myWordsH: 'كلماتكم الخاصة', myWordsHint: 'أضيفوا أسماء ومواقف تعرفونها، وتنخلط مع الكلمات.', wordPh: 'اكتبوا كلمة…', mineCat: 'كلماتنا', myPromptsH: 'أسئلتكم الخاصة', myPromptsHint: 'اكتبوا «مين أكثر واحد…» على كيفكم. أسئلتكم تطلع أول.', promptPh: 'مثلاً: ينسى جواله بالسيارة', getReady: 'استعدّوا…', morePrompts: 'كلمة وسؤال للتمثيل والضحك', letCats: 'الفئات', letTime: 'الوقت', noTime: 'بدون', roundsN: 'عدد الجولات', letterIs: 'الحرف', startTime: 'ابدأ الوقت', stop: 'وقف!',
  scoreRound: 'نقاط الجولة', scoreHint: '١٠ للجواب اللي ما أحد كتبه، ٥ للمكرر، وصفر للفاضي.', saveRound: 'احفظوا الجولة', roundOf: 'الجولة {n} من {m}', drawLetter: 'اسحب الحرف', writeNow: 'اكتبوا الحين!',
  board: 'الترتيب', titlesN: 'ألقاب: {n}', totalN: 'المجموع: {n}', mostLikely: 'مين أكثر واحد…', pointNow: 'عدّوا ٣-٢-١ وكل واحد يأشّر', whoMost: 'مين عليه أكثر أصابع؟', tieSkip: 'تعادل', promptX: 'السؤال {n} من {m}',
  champion: '{name} بطل الجمعة!', tieAll: 'تعادل!', playAgain: 'العب مرة ثانية', endEarly: 'إنهاء', endConfirm2: 'تبون تنهون اللعبة وتشوفون الترتيب؟',
  howAct: [
    'قسّموا نفسكم فريقين، وكل فريق فيه لاعبين على الأقل.',
    'بكل دور، لاعب من الفريق ياخذ الجوال ويضغط «جاهز؟ ابدأ».',
    'يمثّل الكلمة اللي على الشاشة بدون كلام ولا أصوات، وفريقه يخمّن.',
    'خمّنوها؟ اضغط «صح». صعبة؟ «تخطّي» (إذا مسموح).',
    'لما يخلص الوقت، صحّحوا لو فيه غلط، والجوال يروح للفريق الثاني.',
    'الدور يلف على كل اللاعبين. اللي يجمع كلمات أكثر يفوز.'
  ],
  howDesc: [
    'قسّموا نفسكم فريقين، وكل فريق فيه لاعبين على الأقل.',
    'بكل دور، لاعب ياخذ الجوال ويوصف الكلمة لفريقه بالكلام.',
    'ممنوع يقول الكلمة نفسها أو جزء منها أو يترجمها أو يأشّر عليها.',
    'كل كلمة يخمّنونها «صح» بنقطة. لو قالها بالغلط، اضغطوا «تخطّي».',
    'لما يخلص الوقت، الجوال يروح للفريق الثاني.',
    'بعد كل الأدوار، الفريق اللي جمع أكثر يفوز.'
  ],
  howBuzz: [
    'حطّوا الجوال على الطاولة بين الفريقين. الجرس الأحمر لفريق، والأخضر للثاني.',
    'واحد يكون المقدّم: يقرأ السؤال بصوت عالي.',
    'اللي يضغط جرسه أول يجاوب.',
    'المقدّم يضغط «صح» (نقطة للفريق) أو «غلط» (فرصة للفريق الثاني).',
    'لو محد عرف، اكشفوا الجواب وكمّلوا.',
    'بعد آخر سؤال، الفريق اللي عنده نقاط أكثر يفوز.'
  ],
  howLet: [
    'كل لاعب يجهّز ورقة وقلم، ويكتب فوق الفئات اللي اخترتوها.',
    'اسحبوا الحرف، وبعدين اضغطوا «ابدأ الوقت».',
    'كل واحد يكتب كلمة تبدأ بالحرف لكل فئة.',
    'أول واحد يخلص يقول «وقف!» ويضغطها، أو ينتهي الوقت.',
    'قارنوا الأجوبة: ١٠ للجواب اللي ما أحد كتبه، ٥ للمكرر، وصفر للفاضي أو الغلط.',
    'سجّلوا نقاط كل واحد. بعد آخر جولة، صاحب أكثر نقاط يفوز.'
  ],
  howLike: [
    'اكتبوا أسماء كل اللي بيلعبون.',
    'يطلع سؤال «مين أكثر واحد…؟»، واحد يقراه بصوت عالي.',
    'عدّوا ٣-٢-١ وكل واحد يأشّر على شخص (مسموح تأشّر على نفسك).',
    'اضغطوا على اسم اللي عليه أكثر أصابع. تعادل؟ اضغطوا «تعادل».',
    'بالنهاية، اللي جمع ألقاب أكثر هو بطل الجمعة.'
  ]
});
Object.assign(T.en, {
  introTitle: 'Game night, one phone', introGo: 'Let\'s play', skip: 'Skip',
  f1: 'One phone for everyone', f1d: 'No downloads, no accounts', f2: 'Teams or solo', f2d: 'From 2 up to 20 players', f3: '{n} games', f3d: 'Quizzes, acting, words and laughs',
  hubTitle: '{n} games for your gathering', hubSub: 'Pick a game to see how it works and set it up.',
  f_all: 'All', f_teams: 'Teams', f_players: 'Solo', newTag: 'New',
  k_teams: 'Two teams', k_players: 'Every player for themselves', playersRange: '{a}–{b} players', minsRange: '{a}–{b} min',
  need_phone: 'Just one phone', need_paper: 'Phone + pen and paper each',
  d_players: 'Players', d_time: 'About', d_kind: 'Format', d_need: 'You need',
  d_about: 'What is it?', d_how: 'How to play', d_tips: 'Tips', setUp: 'Set up the game', allGames: 'All games', back: 'Back',
  members: 'Players', optional: 'optional', addPlayer: 'Add a player', namePh: 'Type a name…', add: 'Add', remove: 'Remove',
  presets: 'Ready-made names', custom: 'or type your own', teamMin: 'Each team needs at least {n} players',
  needPlayers: 'You need at least {n} players', maxPlayers: 'Up to {n} players', playersCount: '{n} players',
  emptyRoster: 'Nobody added yet. Type the names below.', upNow: 'Answering: {name}', actorNow: 'Up now: {name}', shuffleTeams: 'Shuffle teams',
  roundTime: 'Time per turn', turnsN: 'Turns per team', skips: 'Skipping', allowed: 'Allowed', notAllowed: 'Not allowed',
  wordCats2: 'Word categories', actionsCat: 'Actions',
  passPhone: 'Pass the phone to', ofTeam: 'from {team}', actRule: 'Act it out, no words or sounds', descRule: 'Describe it without saying the word or part of it',
  readyGo: 'Ready? Go', got: 'Got it', skipW: 'Skip', turnOver: 'Time\'s up!', turnPts: '{team} got {n}', fixHint: 'Tap a word to correct it', saveTurn: 'OK, next turn', seeResult: 'Final result',
  turnX: 'Turn {n} of {m}', noWords: 'No words', wordsRight: 'words right',
  qCount: 'Questions', level: 'Difficulty', mixed: 'Mixed', buzzHint: 'Put the phone in the middle, between the teams', buzzIt: 'Buzz!', buzzed: '{team} buzzed first!',
  buzzWait: 'Get ready…', right: 'Right', wrong: 'Wrong', nextQ: 'Next question', showAns: 'Show answer', nobodyBuzz: 'Nobody knew', qX: 'Question {n} of {m}', otherChance: '{team}\'s chance!',
  minN: 'min {n}', myWordsH: 'Your own words', myWordsHint: 'Add names and inside jokes; they get mixed into the words.', wordPh: 'Type a word…', mineCat: 'Our words', myPromptsH: 'Your own prompts', myPromptsHint: 'Write your own "Who\'s most likely to…". Yours come up first.', promptPh: 'e.g. leave their phone in the car', getReady: 'Get ready…', morePrompts: 'words and prompts for acting and laughs', letCats: 'Categories', letTime: 'Time', noTime: 'Off', roundsN: 'Rounds', letterIs: 'Letter', startTime: 'Start the clock', stop: 'Stop!',
  scoreRound: 'Round points', scoreHint: '10 for an answer nobody else wrote, 5 if shared, 0 if blank.', saveRound: 'Save round', roundOf: 'Round {n} of {m}', drawLetter: 'Draw the letter', writeNow: 'Write now!',
  board: 'Standings', titlesN: 'Titles: {n}', totalN: 'Total: {n}', mostLikely: 'Who\'s most likely to…', pointNow: 'Count 3-2-1 and everyone points', whoMost: 'Who got the most fingers?', tieSkip: 'Tie', promptX: 'Prompt {n} of {m}',
  champion: '{name} is the champion!', tieAll: 'It\'s a tie!', playAgain: 'Play again', endEarly: 'Finish', endConfirm2: 'Finish now and see the standings?',
  howAct: [
    'Split into two teams, with at least two players on each.',
    'Each turn, one player takes the phone and taps "Ready? Go".',
    'They act out the word on screen with no talking or sounds while their team guesses.',
    'Guessed it? Tap "Got it". Too hard? "Skip" (if allowed).',
    'When the time runs out, fix any mistakes, and the phone goes to the other team.',
    'Turns rotate through every player. The team with the most words wins.'
  ],
  howDesc: [
    'Split into two teams, with at least two players on each.',
    'Each turn, one player takes the phone and describes the word to their team out loud.',
    'No saying the word, part of it, a translation, or pointing at it.',
    'Each word guessed is a point. If the word slips out, tap "Skip".',
    'When the time runs out, the phone goes to the other team.',
    'After all turns, the team with the most points wins.'
  ],
  howBuzz: [
    'Put the phone flat on the table between the teams. One team gets the red buzzer, the other the green.',
    'One person is the host and reads each question out loud.',
    'Whoever buzzes first answers.',
    'The host taps "Right" (a point to that team) or "Wrong" (the other team gets a chance).',
    'If nobody knows, show the answer and move on.',
    'After the last question, the team with more points wins.'
  ],
  howLet: [
    'Everyone gets pen and paper and writes the chosen categories across the top.',
    'Draw the letter, then tap "Start the clock".',
    'Everyone writes one word starting with that letter for each category.',
    'The first to finish shouts "Stop!" and taps it, or the time runs out.',
    'Compare answers: 10 for an answer nobody else wrote, 5 if shared, 0 if blank or wrong.',
    'Enter each player\'s points. After the last round, the highest score wins.'
  ],
  howLike: [
    'Add the names of everyone playing.',
    'A "Who\'s most likely to…" prompt appears. Someone reads it out loud.',
    'Count 3-2-1 and everyone points at someone (pointing at yourself is allowed).',
    'Tap the name with the most fingers pointing at them. A tie? Tap "Tie".',
    'At the end, whoever collected the most titles is the champion.'
  ]
});
let lang = LS.get('w_lang', 'ar') === 'en' ? 'en' : 'ar';
const t = k => (T[lang][k] !== undefined ? T[lang][k] : k);
const fmt = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => (o && o[k] !== undefined ? o[k] : m));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const L = o => (o ? (o[lang] || o.ar || o.en || '') : '');
const catById = id => CATS.find(c => c.id === id);
const availCats = () => CATS.filter(c => !c.only || c.only === lang);
const qText = q => (lang === 'en' ? (q[3] || q[1]) : (q[1] || q[3]));
const aText = q => (lang === 'en' ? (q[4] || q[2]) : (q[2] || q[4]));
const PTS = [0, 200, 400, 600];

/* ---------- sound ---------- */
let muted = LS.get('w_muted', false), actx = null;
function beep(f, d, type, v) {
  if (muted) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    const o = actx.createOscillator(), g = actx.createGain(), n = actx.currentTime;
    o.type = type || 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(v || 0.12, n); g.gain.exponentialRampToValueAtTime(0.0001, n + d);
    o.connect(g); g.connect(actx.destination); o.start(n); o.stop(n + d);
  } catch (e) {}
}
const sfx = {
  tick: () => beep(1100, 0.05, 'square', 0.04),
  buzz: () => beep(160, 0.55, 'sawtooth', 0.1),
  flip: () => beep(520, 0.08, 'triangle', 0.1),
  ok: () => { beep(660, 0.1, 'triangle'); setTimeout(() => beep(990, 0.18, 'triangle'), 90); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, 0.2, 'triangle', 0.14), i * 120))
};
const vib = ms => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} };
document.addEventListener('pointerdown', function unlock() {
  document.removeEventListener('pointerdown', unlock);
  if (muted) return;
  try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (e) {}
});
let wakeLock = null;
function keepAwake() { try { if (navigator.wakeLock && !wakeLock) navigator.wakeLock.request('screen').then(w => { wakeLock = w; w.addEventListener('release', () => { wakeLock = null; }); }).catch(() => {}); } catch (e) {} }

/* ---------- state ---------- */
let screen = 'intro';
let curGame = LS.get('w_curgame', 'teams');
let modal = null;
let G = LS.get('w_game', null);           // team game
let Q = null;                              // open question
let IM = LS.get('w_imp', null);            // imposter round (kept across reloads)
if (IM && (!Array.isArray(IM.names) || !Array.isArray(IM.imps) || !Array.isArray(IM.scores) || !IMP.some(c => c.id === IM.cat))) IM = null;
if (IM) IM.shown = false;
let teamCfg = Object.assign({ names: ['', ''], members: [[], []], timer: 60, life: true, picks: [] }, LS.get('w_teamcfg', {}));
if (!Array.isArray(teamCfg.members) || teamCfg.members.length !== 2) teamCfg.members = [[], []];
let impCfg = Object.assign({ n: 4, names: [], cats: [], mode: 'classic', hint: true, imps: 1, rounds: 3 }, LS.get('w_impcfg', {}));
let used = new Set(LS.get('w_used', []));
let usedWords = LS.get('w_usedwords', []);
const saveGame = () => LS.set('w_game', G);
const saveTeamCfg = () => LS.set('w_teamcfg', teamCfg);
const saveImpCfg = () => LS.set('w_impcfg', impCfg);
const saveUsed = () => LS.set('w_used', Array.from(used));
if (G && (!G.cats || !G.tiles || !G.teams)) G = null;
/* one shared player list for the every-player-for-themselves games */
let roster = LS.get('w_players', null);
if (!Array.isArray(roster)) roster = (impCfg.names || []).slice(0, impCfg.n).map(x => String(x || '').trim()).filter(Boolean);
const saveRoster = () => LS.set('w_players', roster);
const memberOf = (members, mi, i) => (members && members[i] && members[i].length ? members[i][(mi[i] || 0) % members[i].length] : '');

const teamName = i => (G && G.teams[i].name) || t('team' + (i + 1));
const cfgTeamName = i => teamCfg.names[i] || t('team' + (i + 1));
const allDone = () => G && G.cats.every(id => G.tiles[id].every(x => x.done));

/* ---------- navigation ---------- */
function go(s) {
  stopTimer(); stopW(); stopL(); Q = null; modal = null;
  if (WD && WD.phase === 'play') { WD.phase = 'review'; WD.cur = null; }
  if (WD && WD.phase === 'count') WD.phase = 'pass';
  if (LT && LT.phase === 'drawing') LT.phase = 'draw';
  if (LT && LT.phase === 'write') { LT.phase = 'score'; LT.rs = LT.names.map(() => 0); }
  screen = s; render(); try { window.scrollTo(0, 0); } catch (e) {}
}

/* ---------- team game ---------- */
function newTeamGame() {
  const av = availCats().map(c => c.id);
  const picks = teamCfg.picks.filter(id => av.includes(id)).slice(0, 6);
  if (picks.length < 6) return;
  const tiles = {};
  picks.forEach(id => {
    const c = catById(id), arr = [];
    for (let lvl = 1; lvl <= 3; lvl++) {
      const pool = c.q.map((q, i) => (q[0] === lvl ? i : -1)).filter(i => i >= 0);
      let fresh = pool.filter(i => !used.has(id + ':' + i));
      if (fresh.length < 2) { pool.forEach(i => used.delete(id + ':' + i)); fresh = pool.slice(); }
      const chosen = shuffle(fresh).slice(0, 2);
      while (chosen.length < 2 && pool.length) chosen.push(pool[Math.floor(Math.random() * pool.length)]);
      chosen.forEach(i => arr.push({ lvl, qi: i, done: false, w: null, pts: 0 }));
    }
    tiles[id] = arr;
  });
  saveUsed();
  const mk = i => ({ name: (teamCfg.names[i] || '').trim(), score: 0, used: { call: false, two: false, dbl: false }, members: teamCfg.members[i].slice(), mi: 0 });
  G = { teams: [mk(0), mk(1)], cats: picks, tiles, turn: 0, timer: teamCfg.timer, life: teamCfg.life !== false };
  saveGame(); keepAwake(); go('board');
}

let timerId = null;
function stopTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }
function startTimer() {
  stopTimer();
  if (!G.timer) return;
  timerId = setInterval(() => {
    if (!Q || Q.phase !== 'ask') { stopTimer(); return; }
    Q.timeLeft--;
    if (Q.timeLeft > 0 && Q.timeLeft <= 5) sfx.tick();
    if (Q.timeLeft <= 0) {
      sfx.buzz();
      if (!Q.stealing) { Q.stealing = true; Q.timeLeft = Q.stealT; render(); }
      else { Q.over = true; Q.timeLeft = 0; stopTimer(); render(); }
      return;
    }
    tickUI();
  }, 1000);
}
const RING = 276.5;
function tickUI() {
  const n = document.getElementById('tnum'), b = document.getElementById('tbar');
  if (!n || !b) { render(); return; }
  const total = Q.stealing ? Q.stealT : Q.total;
  n.textContent = Math.max(0, Q.timeLeft);
  b.style.strokeDashoffset = RING * (1 - Math.max(0, Q.timeLeft) / total);
  n.parentElement.classList.toggle('low', Q.timeLeft <= 5);
}
function openTile(cat, idx) {
  const tile = G.tiles[cat] && G.tiles[cat][idx];
  if (!tile || tile.done) return;
  used.add(cat + ':' + tile.qi); saveUsed();
  Q = { cat, idx, phase: 'ask', mult: 1, multTeam: null, callOn: false, twoOn: false, stealing: false, over: false,
        total: G.timer, timeLeft: G.timer, stealT: Math.max(10, Math.round(G.timer / 2)) };
  sfx.flip(); keepAwake(); render(); startTimer();
}
function useLife(k) {
  if (!Q || Q.phase !== 'ask' || Q.stealing) return;
  const u = G.teams[G.turn].used;
  if (u[k]) return;
  u[k] = true;
  if (k === 'call') { Q.callOn = true; if (G.timer) { Q.timeLeft += 30; Q.total += 30; } }
  if (k === 'two') Q.twoOn = true;
  if (k === 'dbl') { Q.mult = 2; Q.multTeam = G.turn; }
  saveGame(); sfx.flip(); render();
}
function award(w) {
  const tile = G.tiles[Q.cat][Q.idx];
  const pts = w >= 0 ? PTS[tile.lvl] * (w === Q.multTeam ? 2 : 1) : 0;
  if (w >= 0) { G.teams[w].score += pts; sfx.ok(); }
  tile.done = true; tile.w = w; tile.pts = pts;
  G.teams[G.turn].mi = (G.teams[G.turn].mi || 0) + 1;
  G.turn = 1 - G.turn;
  Q = null; stopTimer(); saveGame();
  if (allDone()) { screen = 'end'; sfx.win(); }
  render();
}

/* ---------- imposter ---------- */
function startImp() {
  const names = roster.slice(0, 15), n = names.length;
  if (n < 3) return;
  impCfg.n = n; saveImpCfg();
  const cats = impCfg.cats.length ? IMP.filter(c => impCfg.cats.includes(c.id)) : IMP;
  const all = [];
  (cats.length ? cats : IMP).forEach(c => c.w.forEach((w, i) => all.push({ c, i, w })));
  let fresh = all.filter(x => !usedWords.includes(x.c.id + ':' + x.i));
  if (!fresh.length) { usedWords = []; fresh = all; }
  const pick = fresh[Math.floor(Math.random() * fresh.length)];
  usedWords.push(pick.c.id + ':' + pick.i); if (usedWords.length > 120) usedWords = usedWords.slice(-120);
  LS.set('w_usedwords', usedWords);
  const flip = Math.random() < 0.5;
  const main = flip ? [pick.w[2], pick.w[3]] : [pick.w[0], pick.w[1]];
  const alt = flip ? [pick.w[0], pick.w[1]] : [pick.w[2], pick.w[3]];
  const k = n >= 6 ? Math.min(2, impCfg.imps) : 1;
  const sameNames = IM && JSON.stringify(IM.names) === JSON.stringify(names);
  IM = {
    names, cat: pick.c.id, main, alt, imps: shuffle(Array.from({ length: n }, (_, i) => i)).slice(0, k),
    mode: impCfg.mode, hint: impCfg.hint, rounds: impCfg.rounds, i: 0, shown: false, round: 1,
    starter: Math.floor(Math.random() * n), votes: [], phase: 'pass', result: null,
    scores: sameNames ? IM.scores : names.map(() => 0)
  };
  keepAwake(); go('imp');
}
const W = pair => pair[lang === 'en' ? 1 : 0];
function finishImp(caught, guessed) {
  const s = IM.scores;
  if (!caught) IM.imps.forEach(i => { s[i] += 2; });
  else if (guessed) IM.imps.forEach(i => { s[i] += 1; });
  else s.forEach((_, i) => { if (!IM.imps.includes(i)) s[i] += 1; });
  IM.result = { caught, guessed }; IM.phase = 'result';
  (caught && !guessed) ? sfx.win() : sfx.buzz();
  render();
}

/* ---------- pictures: flags + maps ---------- */
let maskN = 0;
const stripes = (dir, cols, w, h) => cols.map((c, i) => dir === 'h'
  ? `<rect y="${(h * i / cols.length).toFixed(3)}" width="${w}" height="${(h / cols.length + 0.05).toFixed(3)}" fill="${c}"/>`
  : `<rect x="${(w * i / cols.length).toFixed(3)}" width="${(w / cols.length + 0.05).toFixed(3)}" height="${h}" fill="${c}"/>`).join('');
function starPts(cx, cy, r, n, rot, ir) {
  const p = [];
  for (let i = 0; i < n * 2; i++) { const rr = i % 2 ? r * ir : r, a = (rot + i * 180 / n) * Math.PI / 180; p.push((cx + rr * Math.cos(a)).toFixed(2) + ',' + (cy + rr * Math.sin(a)).toFixed(2)); }
  return p.join(' ');
}
const star = (cx, cy, r, fill, rot = -90, n = 5, ir = 0.382) => `<polygon points="${starPts(cx, cy, r, n, rot, ir)}" fill="${fill}"/>`;
function crescent(cx, cy, r1, cx2, r2, fill) {
  const id = 'cm' + (++maskN);
  return `<mask id="${id}"><rect x="-200" y="-200" width="500" height="500" fill="#fff"/><circle cx="${cx2}" cy="${cy}" r="${r2}" fill="#000"/></mask><circle cx="${cx}" cy="${cy}" r="${r1}" fill="${fill}" mask="url(#${id})"/>`;
}
const R = (w, h, fill, x = 0, y = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
const FLAGS = {
  jp: [30, 20, () => R(30, 20, '#fff') + '<circle cx="15" cy="10" r="6" fill="#BC002D"/>'],
  fr: [30, 20, () => stripes('v', ['#0055A4', '#fff', '#EF4135'], 30, 20)],
  it: [30, 20, () => stripes('v', ['#009246', '#fff', '#CE2B37'], 30, 20)],
  ie: [30, 15, () => stripes('v', ['#169B62', '#fff', '#FF883E'], 30, 15)],
  be: [30, 26, () => stripes('v', ['#000', '#FDDA24', '#EF3340'], 30, 26)],
  ng: [30, 15, () => stripes('v', ['#008751', '#fff', '#008751'], 30, 15)],
  pe: [30, 20, () => stripes('v', ['#D91023', '#fff', '#D91023'], 30, 20)],
  ml: [30, 20, () => stripes('v', ['#14B53A', '#FCD116', '#CE1126'], 30, 20)],
  de: [30, 18, () => stripes('h', ['#000', '#DD0000', '#FFCE00'], 30, 18)],
  nl: [30, 20, () => stripes('h', ['#AE1C28', '#fff', '#21468B'], 30, 20)],
  ru: [30, 20, () => stripes('h', ['#fff', '#0039A6', '#D52B1E'], 30, 20)],
  ye: [30, 20, () => stripes('h', ['#CE1126', '#fff', '#000'], 30, 20)],
  ua: [30, 20, () => stripes('h', ['#0057B7', '#FFD700'], 30, 20)],
  pl: [32, 20, () => stripes('h', ['#fff', '#DC143C'], 32, 20)],
  id: [30, 20, () => stripes('h', ['#CE1126', '#fff'], 30, 20)],
  at: [30, 20, () => stripes('h', ['#C8102E', '#fff', '#C8102E'], 30, 20)],
  ee: [33, 21, () => stripes('h', ['#0072CE', '#000', '#fff'], 33, 21)],
  lt: [30, 18, () => stripes('h', ['#FDB913', '#006A44', '#C1272D'], 30, 18)],
  hu: [30, 15, () => stripes('h', ['#CD2A3E', '#fff', '#436F4D'], 30, 15)],
  bg: [30, 18, () => stripes('h', ['#fff', '#00966E', '#D62612'], 30, 18)],
  co: [30, 20, () => R(30, 10, '#FCD116') + R(30, 5, '#003893', 0, 10) + R(30, 5, '#CE1126', 0, 15)],
  ar: [30, 19, () => stripes('h', ['#74ACDF', '#fff', '#74ACDF'], 30, 19) + '<circle cx="15" cy="9.5" r="2.2" fill="#F6B40E" stroke="#85340A" stroke-width=".25"/>'],
  in: [30, 20, () => stripes('h', ['#FF9933', '#fff', '#138808'], 30, 20) + '<circle cx="15" cy="10" r="2.6" fill="none" stroke="#000080" stroke-width=".45"/><circle cx="15" cy="10" r=".55" fill="#000080"/>' +
      Array.from({ length: 24 }, (_, i) => { const a = i * 15 * Math.PI / 180; return `<line x1="15" y1="10" x2="${(15 + 2.5 * Math.cos(a)).toFixed(2)}" y2="${(10 + 2.5 * Math.sin(a)).toFixed(2)}" stroke="#000080" stroke-width=".15"/>`; }).join('')],
  br: [30, 21, () => R(30, 21, '#009C3B') + '<polygon points="15,2 28,10.5 15,19 2,10.5" fill="#FFDF00"/><circle cx="15" cy="10.5" r="4.4" fill="#002776"/><path d="M10.8,9.6 Q15,8.2 19.2,11.2" stroke="#fff" stroke-width=".8" fill="none"/>'],
  us: [38, 20, () => {
    let s = Array.from({ length: 13 }, (_, i) => R(38, 20 / 13 + 0.02, i % 2 ? '#fff' : '#B22234', 0, (20 * i / 13).toFixed(3))).join('') + R(15.2, 20 * 7 / 13, '#3C3B6E');
    for (let r = 0; r < 9; r++) { const n = r % 2 ? 5 : 6; for (let k = 0; k < n; k++) s += star((r % 2 ? 2 * k + 2 : 2 * k + 1) * 1.2667, (r + 1) * 1.077, 0.6, '#fff'); }
    return s;
  }],
  gb: [60, 30, () => R(60, 30, '#012169') + '<path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" stroke-width="6"/><path d="M0,0 L60,30 M60,0 L0,30" stroke="#C8102E" stroke-width="2"/>' +
      R(10, 30, '#fff', 25, 0) + R(60, 10, '#fff', 0, 10) + R(6, 30, '#C8102E', 27, 0) + R(60, 6, '#C8102E', 0, 12)],
  cn: [30, 20, () => R(30, 20, '#EE1C25') + star(5, 5, 3, '#FFDE00') + [[10, 2], [12, 4], [12, 7], [10, 9]].map(([x, y]) => star(x, y, 1, '#FFDE00', Math.atan2(5 - y, 5 - x) * 180 / Math.PI)).join('')],
  bd: [10, 6, () => R(10, 6, '#006A4E') + '<circle cx="4.5" cy="3" r="2" fill="#F42A41"/>'],
  vn: [30, 20, () => R(30, 20, '#DA251D') + star(15, 10, 6, '#FFFF00')],
  so: [30, 20, () => R(30, 20, '#4189DD') + star(15, 10, 4.5, '#fff')],
  tr: [30, 20, () => R(30, 20, '#E30A17') + crescent(10.5, 10, 5, 11.75, 4, '#fff') + star(16.6, 10, 2.5, '#fff', 180)],
  dz: [30, 20, () => R(15, 20, '#006233') + R(15, 20, '#fff', 15) + crescent(15, 10, 5, 16.25, 4, '#D21034') + star(17.4, 10, 2.2, '#D21034', 180)],
  tn: [30, 20, () => R(30, 20, '#E70013') + '<circle cx="15" cy="10" r="5" fill="#fff"/>' + crescent(14.4, 10, 3.75, 15.4, 3.05, '#E70013') + star(16.3, 10, 2.2, '#E70013', 180)],
  ly: [48, 24, () => R(48, 6, '#E70013') + R(48, 12, '#000', 0, 6) + R(48, 6, '#239E46', 0, 18) + crescent(23, 12, 3.6, 24, 3, '#fff') + star(26.6, 12, 1.9, '#fff', 180)],
  ma: [30, 20, () => {
    const v = Array.from({ length: 5 }, (_, i) => { const a = (-90 + i * 72) * Math.PI / 180; return [15 + 5 * Math.cos(a), 10 + 5 * Math.sin(a)]; });
    const o = [0, 2, 4, 1, 3].map(i => v[i].map(n => n.toFixed(2)).join(',')).join(' ');
    return R(30, 20, '#C1272D') + `<polygon points="${o}" fill="none" stroke="#006233" stroke-width=".8" stroke-linejoin="round"/>`;
  }],
  bh: [50, 30, () => R(50, 30, '#CE1126') + '<path d="M0,0 L12,0 L20,3 L12,6 L20,9 L12,12 L20,15 L12,18 L20,21 L12,24 L20,27 L12,30 L0,30 Z" fill="#fff"/>'],
  qa: [56, 22, () => {
    let d = 'M0,0 L14,0'; const st = 22 / 9;
    for (let i = 0; i < 9; i++) d += ` L20,${(st * i + st / 2).toFixed(2)} L14,${(st * (i + 1)).toFixed(2)}`;
    return R(56, 22, '#8A1538') + `<path d="${d} L0,22 Z" fill="#fff"/>`;
  }],
  ae: [40, 20, () => stripes('h', ['#00732F', '#fff', '#000'], 40, 20) + R(10, 20, '#FF0000')],
  kw: [40, 20, () => stripes('h', ['#007A3D', '#fff', '#CE1126'], 40, 20) + '<polygon points="0,0 10,6.67 10,13.33 0,20" fill="#000"/>'],
  ps: [30, 15, () => stripes('h', ['#000', '#fff', '#007A3D'], 30, 15) + '<polygon points="0,0 10,7.5 0,15" fill="#CE1126"/>'],
  jo: [30, 15, () => stripes('h', ['#000', '#fff', '#007A3D'], 30, 15) + '<polygon points="0,0 15,7.5 0,15" fill="#CE1126"/>' + star(5, 7.5, 1.4, '#fff', -90, 7, 0.5)],
  sd: [30, 15, () => stripes('h', ['#D21034', '#fff', '#000'], 30, 15) + '<polygon points="0,0 10,7.5 0,15" fill="#007229"/>'],
  om: [30, 15, () => R(30, 15, '#DB161B') + R(22.5, 5, '#fff', 7.5, 0) + R(22.5, 5, '#008000', 7.5, 10)],
  iq: [30, 20, () => stripes('h', ['#CE1126', '#fff', '#000'], 30, 20) + '<text x="15" y="11.3" text-anchor="middle" font-size="3.6" font-weight="700" fill="#007A3D" font-family="Readex Pro, Tahoma, sans-serif" direction="rtl">الله أكبر</text>'],
  se: [16, 10, () => R(16, 10, '#006AA7') + R(2, 10, '#FECC00', 5) + R(16, 2, '#FECC00', 0, 4)],
  fi: [18, 11, () => R(18, 11, '#fff') + R(3, 11, '#002F6C', 5) + R(18, 3, '#002F6C', 0, 4)],
  dk: [37, 28, () => R(37, 28, '#C8102E') + R(4, 28, '#fff', 12) + R(37, 4, '#fff', 0, 12)],
  no: [22, 16, () => R(22, 16, '#BA0C2F') + R(4, 16, '#fff', 6) + R(22, 4, '#fff', 0, 6) + R(2, 16, '#00205B', 7) + R(22, 2, '#00205B', 0, 7)],
  ch: [32, 32, () => R(32, 32, '#DA291C') + R(6, 20, '#fff', 13, 6) + R(20, 6, '#fff', 6, 13)],
  gr: [27, 18, () => Array.from({ length: 9 }, (_, i) => R(27, 2.02, i % 2 ? '#fff' : '#0D5EAF', 0, i * 2)).join('') + R(10, 10, '#0D5EAF') + R(2, 10, '#fff', 4) + R(10, 2, '#fff', 0, 4)]
};
function flagSVG(code) {
  const f = FLAGS[code];
  if (!f) return '';
  return `<svg class="flag" style="--ar:${(f[0] / f[1]).toFixed(3)}" viewBox="0 0 ${f[0]} ${f[1]}" role="img" aria-label="flag" preserveAspectRatio="xMidYMid meet">${f[2]()}</svg>`;
}
let worldCache = null;
function worldFeatures() {
  if (worldCache) return worldCache;
  try { const topo = window.Datamap.prototype.worldTopo; worldCache = window.topojson.feature(topo, topo.objects.world).features; } catch (e) { return null; }
  return worldCache;
}
function mapSVG(iso, pt) {
  const fs = worldFeatures(), f = fs && fs.find(x => x.id === iso);
  if (!f) return `<div class="nomap">${t('noMap')}</div>`;
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  const info = polys.map(p => {
    const r = p[0]; let a = 0, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < r.length; i++) {
      const [x, y] = r[i], [xn, yn] = r[(i + 1) % r.length];
      a += x * yn - xn * y; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
    }
    return { p, a: Math.abs(a) / 2, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, x0, y0, x1, y1 };
  });
  const big = info.reduce((m, i) => (i.a > m.a ? i : m));
  const keep = info.filter(i => i === big || (Math.abs(i.cx - big.cx) < 22 && Math.abs(i.cy - big.cy) < 22));
  let x0 = Math.min(...keep.map(i => i.x0)), x1 = Math.max(...keep.map(i => i.x1)), y0 = Math.min(...keep.map(i => i.y0)), y1 = Math.max(...keep.map(i => i.y1));
  if (pt) { x0 = Math.min(x0, pt[0]); x1 = Math.max(x1, pt[0]); y0 = Math.min(y0, pt[1]); y1 = Math.max(y1, pt[1]); }
  const k = Math.cos(((y0 + y1) / 2) * Math.PI / 180), W = Math.max((x1 - x0) * k, 0.01), Hh = Math.max(y1 - y0, 0.01);
  const S = 300 / Math.max(W, Hh), pad = 22, vw = W * S + pad * 2, vh = Hh * S + pad * 2;
  const P = ([x, y]) => ((x - x0) * k * S + pad).toFixed(1) + ',' + ((y1 - y) * S + pad).toFixed(1);
  const d = keep.map(i => i.p.map(r => 'M' + r.map(P).join('L') + 'Z').join('')).join('');
  let dot = '';
  if (pt) { const [px, py] = P(pt).split(','); dot = `<circle class="ping" cx="${px}" cy="${py}" r="9"/><circle class="pin" cx="${px}" cy="${py}" r="7"/>`; }
  return `<svg class="mapsvg" viewBox="0 0 ${vw.toFixed(0)} ${vh.toFixed(0)}" role="img" aria-label="map"><path d="${d}" fill-rule="evenodd" class="land"/>${dot}</svg>`;
}
function visualFor(q) {
  const ex = q[5];
  if (!ex) return '';
  if (ex.flag) return `<div class="qvis">${flagSVG(ex.flag)}</div>`;
  if (ex.shape) return `<div class="qvis">${mapSVG(ex.shape)}</div>`;
  if (ex.city) return `<div class="qvis">${mapSVG(ex.c, ex.city)}</div>`;
  return '';
}
window.addEventListener('load', () => { if (Q) render(); });
/* ---------- top 10 ---------- */
let TP = LS.get('w_top', null);
if (TP && (!TP.lists || !TP.lists.every(id => TOP.some(l => l.id === id)))) TP = null;
let topCfg = Object.assign({ lists: 5, lives: 3 }, LS.get('w_topcfg', {}));
let usedTop = LS.get('w_usedtop', []);
const saveTP = () => LS.set('w_top', TP);
const topList = () => TOP.find(l => l.id === TP.lists[TP.li]);
const itemName = it => it[lang === 'en' ? 1 : 0];
const topName = i => (TP && TP.names[i]) || t('team' + (i + 1));

function norm(s) {
  return String(s || '').toLowerCase()
    .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[ً-ٰٟـ]/g, '')
    .replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ک/g, 'ك').replace(/ی/g, 'ي')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9ء-ي\s]/g, ' ')
    .split(/\s+/)
    .map(w => (w.length > 3 && w.startsWith('ال') ? w.slice(2) : w))
    .filter(w => w && !STOP.has(w))
    .join('');
}
const STOP = new Set(['the', 'al', 'el', 'of', 'و', 'lake', 'river', 'mount', 'mt', 'island', 'ocean', 'surah', 'sura', 'planet', 'continent', 'country', 'month', 'colour', 'color', 'emirate',
  'بحيره', 'نهر', 'جبل', 'قمه', 'جزيره', 'محيط', 'سوره', 'كوكب', 'قاره', 'دوله', 'شهر', 'لون', 'عنصر', 'اماره', 'مدينه']);
function lev(a, b) {
  if (a === b) return 0;
  const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}
function matchItem(guess, items) {
  const g = norm(guess);
  if (!g) return { kind: 'empty' };
  const keys = items.map(it => it.map(norm).filter(Boolean));
  const uniq = arr => Array.from(new Set(arr));
  const exact = uniq(keys.map((ks, i) => (ks.includes(g) ? i : -1)).filter(i => i >= 0));
  if (exact.length === 1) return { i: exact[0] };
  if (exact.length > 1) return { kind: 'ambig' };
  const tol = g.length <= 4 ? 0 : g.length <= 7 ? 1 : 2;
  if (tol) {
    let bd = 99, hits = [];
    keys.forEach((ks, i) => ks.forEach(k => { const d = lev(g, k); if (d < bd) { bd = d; hits = [i]; } else if (d === bd) hits.push(i); }));
    hits = uniq(hits);
    if (bd <= tol) return hits.length === 1 ? { i: hits[0] } : { kind: 'ambig' };
  }
  if (g.length >= 4) {
    const sub = uniq(keys.map((ks, i) => (ks.some(k => k.length > g.length && k.includes(g)) ? i : -1)).filter(i => i >= 0));
    if (sub.length === 1) return { i: sub[0] };
    if (sub.length > 1) return { kind: 'ambig' };
  }
  return { kind: 'miss' };
}
function startTop() {
  const n = Math.min(topCfg.lists, TOP.length);
  let fresh = TOP.map(l => l.id).filter(id => !usedTop.includes(id));
  if (fresh.length < n) { usedTop = []; fresh = TOP.map(l => l.id); }
  const lists = shuffle(fresh).slice(0, n);
  usedTop = usedTop.concat(lists); LS.set('w_usedtop', usedTop);
  TP = { lists, li: 0, names: [(teamCfg.names[0] || '').trim(), (teamCfg.names[1] || '').trim()], scores: [0, 0], members: teamCfg.members.map(m => m.slice()), mi: [0, 0],
         maxLives: topCfg.lives, lives: [topCfg.lives, topCfg.lives], turn: 0, startTurn: 0, found: {}, over: false, msg: null, hist: [] };
  saveTP(); keepAwake(); go('top');
}
function snapTP() { TP.hist.push(JSON.stringify({ found: TP.found, lives: TP.lives, turn: TP.turn, scores: TP.scores, over: TP.over, msg: TP.msg, mi: TP.mi })); if (TP.hist.length > 30) TP.hist.shift(); }
function topAdvance() {
  const n = topList().items.length;
  if (Object.keys(TP.found).length >= n || (TP.lives[0] <= 0 && TP.lives[1] <= 0)) { TP.over = true; return; }
  const other = 1 - TP.turn;
  if (TP.lives[other] > 0) TP.turn = other;
  else if (TP.lives[TP.turn] <= 0) TP.over = true;
}
let refocus = false;
function topGuess(raw) {
  if (!TP || TP.over) return;
  const r = matchItem(raw, topList().items);
  if (r.kind === 'empty') return;
  if (r.kind === 'ambig') { TP.msg = { k: 'ambig' }; refocus = true; render(); return; }
  if (r.i !== undefined && TP.found[r.i] !== undefined) { TP.msg = { k: 'dup', i: r.i }; refocus = true; render(); return; }
  snapTP();
  const tm = TP.turn;
  if (TP.mi) TP.mi[tm]++;
  if (r.kind === 'miss') { TP.lives[tm]--; TP.msg = { k: 'miss', g: String(raw).trim().slice(0, 40), tm }; sfx.buzz(); }
  else { TP.found[r.i] = tm; TP.scores[tm] += r.i + 1; TP.msg = { k: 'hit', i: r.i, pts: r.i + 1, tm }; sfx.ok(); }
  topAdvance();
  if (TP.over) sfx.win();
  refocus = !TP.over; saveTP(); render();
}
function topPass() {
  if (!TP || TP.over) return;
  snapTP(); if (TP.mi) TP.mi[TP.turn]++; TP.lives[TP.turn]--; TP.msg = { k: 'pass', tm: TP.turn }; sfx.buzz();
  topAdvance(); saveTP(); render();
}

/* ---------- icons: one stroked set, 24px grid ---------- */
const IC = {
  home: '<path d="M3.5 11 12 4l8.5 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  chev: '<path d="M9 5l7 7-7 7"/>',
  sound: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
  mute: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
  full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 0 1 4.9.6c0 1.8-2.5 2.2-2.5 4"/><path d="M12 17.2h.01"/>',
  phone: '<path d="M6.5 3.5h2.8l1.6 4.2-2.1 1.4a10.5 10.5 0 0 0 6.1 6.1l1.4-2.1 4.2 1.6v2.8a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2z"/>',
  two: '<path d="M2.5 12.5l4 4 7.5-9"/><path d="M11.5 15l1.5 1.5 8.5-9"/>',
  x2: '<path d="M4 8l6 8M10 8l-6 8"/><path d="M13.5 10a2.8 2.8 0 0 1 5.5.5c0 2.3-5.5 3.5-5.5 5.5H19"/>',
  heart: '<path d="M12 20.5S3.5 15.4 3.5 9.3A4.6 4.6 0 0 1 12 6.8a4.6 4.6 0 0 1 8.5 2.5c0 6.1-8.5 11.2-8.5 11.2z"/>',
  dice: '<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="9" cy="9" r="1.1" fill="currentColor"/><circle cx="15" cy="15" r="1.1" fill="currentColor"/><circle cx="15" cy="9" r="1.1" fill="currentColor"/><circle cx="9" cy="15" r="1.1" fill="currentColor"/>',
  trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="M3 3l18 18"/><path d="M10.6 5.6A9.6 9.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a16 16 0 0 1-2.7 3.4M6.4 6.9C3.9 8.6 2.5 12 2.5 12S6 18.5 12 18.5a9 9 0 0 0 4-.9"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  refresh: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.5 4v5h-5"/>',
  users: '<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 19.5a6.5 6.5 0 0 1 13 0"/><path d="M15.5 5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 5.5"/>',
  grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
  chat: '<path d="M4 5.5h16v10H9l-5 4z"/>',
  flag: '<path d="M5.5 21V4M5.5 4.5h11l-2 4 2 4h-11"/>',
  play: '<path d="M7 4.5v15l12.5-7.5z"/>',
  clock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9.5 2.5h5"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  mask: '<path d="M3 8.5c3-1.5 6-1.5 9 0 3-1.5 6-1.5 9 0-.3 5-2.8 8-5.8 8-1.6 0-2.6-1.4-3.2-2.7-.6 1.3-1.6 2.7-3.2 2.7-3 0-5.5-3-5.8-8z"/><path d="M7 11.5h2M15 11.5h2"/>',
  swap: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
  vote: '<path d="M4 13.5h16V20H4z"/><path d="M7.5 13.5V4.5h9v9"/><path d="M10 9l1.5 1.5L14.5 7.5"/>',
  trophy: '<path d="M7.5 4h9v5a4.5 4.5 0 0 1-9 0z"/><path d="M7.5 6H4.5a3 3 0 0 0 3 4M16.5 6h3a3 3 0 0 1-3 4M12 13.5V17M8 20h8M9.5 17h5"/>',
  chat2: '<path d="M4 5.5h16v10H9l-5 4z"/><path d="M8.5 10.5h7"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
  userplus: '<circle cx="10" cy="8" r="4"/><path d="M3 20.5a7 7 0 0 1 13.5-2.6M19 14v6M16 17h6"/>',
  versus: '<circle cx="7" cy="8" r="3"/><circle cx="17" cy="8" r="3"/><path d="M2.5 19.5a4.5 4.5 0 0 1 9 0M12.5 19.5a4.5 4.5 0 0 1 9 0"/>',
  paper: '<path d="M6 3.5h8.5L19 8v12.5H6z"/><path d="M14 3.5V8h5M9 12.5h7M9 16h5"/>',
  shuffle: '<path d="M3.5 7h3c4.5 0 6.5 10 11 10H20"/><path d="M3.5 17h3c1.8 0 3-1.5 4-3.3M13.5 10.3c1-1.8 2.2-3.3 4-3.3H20"/><path d="M18 4.5 20.5 7 18 9.5M18 14.5l2.5 2.5-2.5 2.5"/>',
  act: '<circle cx="12" cy="4.8" r="2.3"/><path d="M12 8v7l-3.5 6M12 15l3.5 6M5.5 9.5 12 10l6-3.5"/>',
  bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  back: '<path d="M15 5l-7 7 7 7"/>'
};
const ico = (n, c) => `<svg class="ic${c ? ' ' + c : ''}" viewBox="0 0 24 24" aria-hidden="true">${IC[n] || ''}</svg>`;
const mark = c => `<svg class="mark${c ? ' ' + c : ''}" viewBox="0 0 24 24" aria-hidden="true"><path fill="#e0412f" d="M12 2.5c.6 3.4 5.5 5.6 5.5 11a5.5 5.5 0 0 1-11 0c0-2.7 1.6-4.6 2.7-6.2.1 2.4 1.1 3.6 2.2 3.9-.6-3-.4-5.9.6-8.7z"/><path fill="#f5a524" d="M12.2 10.6c.4 2 3 3.1 3 6a3.2 3.2 0 0 1-6.4 0c0-1.5.8-2.6 1.5-3.4.2 1.1.7 1.7 1.3 1.9-.2-1.5 0-3 .6-4.5z"/></svg>`;
const HEAT = ['', '#f7c95a', '#f08a2c', '#e0412f'];
const artTeams = () => `<svg viewBox="0 0 76 76" aria-hidden="true">${[0, 1, 2].map(c => [0, 1].map(r => {
  const x = 9 + c * 20, y = 17 + r * 22, done = c === 0 && r === 1;
  return done ? `<rect x="${x}" y="${y}" width="17" height="18" rx="4" fill="#1b1412" stroke="#33c3b0" stroke-width="1.5"/><path d="M${x + 5} ${y + 9.5}l2.6 2.6 4.6-5" stroke="#33c3b0" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
    : `<rect x="${x}" y="${y}" width="17" height="18" rx="4" fill="${HEAT[c + 1]}"/><rect x="${x}" y="${y + 14}" width="17" height="4" rx="2" fill="#000" opacity=".18"/>`;
}).join('')).join('')}</svg>`;
const artTop = () => `<svg viewBox="0 0 76 76" aria-hidden="true">${[0, 1, 2, 3, 4].map(i => {
  const y = 13 + i * 11, w = 16 + i * 8, hot = i === 4;
  return `<circle cx="13" cy="${y + 3.5}" r="3.5" fill="${hot ? '#f5a524' : 'rgba(251,239,220,.35)'}"/><rect x="21" y="${y}" width="${w}" height="7" rx="3.5" fill="${hot ? '#f5a524' : i === 0 ? '#33c3b0' : 'rgba(251,239,220,.2)'}"/>`;
}).join('')}</svg>`;
const artImp = () => `<svg viewBox="0 0 76 76" aria-hidden="true">${[13, 29.5, 46, 62.5].map((x, i) => {
  const bad = i === 2, c = bad ? '#e0412f' : '#f8d27a';
  return `<circle cx="${x}" cy="${bad ? 31 : 33}" r="6.5" fill="${c}"/><path d="M${x - 8.5} ${bad ? 54 : 56}a8.5 8.5 0 0 1 17 0z" fill="${c}"/>${bad ? `<rect x="${x - 6}" y="29" width="12" height="3.6" rx="1.8" fill="#140f0d"/>` : ''}`;
}).join('')}</svg>`;
const trophy = () => `<svg class="trophy" viewBox="0 0 120 120" aria-hidden="true">
  <path d="M38 24H25a13 13 0 0 0 14 18M82 24h13a13 13 0 0 1-14 18" fill="none" stroke="#c97f0c" stroke-width="6" stroke-linecap="round"/>
  <path d="M36 18h48v22a24 24 0 0 1-48 0z" fill="#f5a524"/><path d="M60 18h24v22a24 24 0 0 1-24 24z" fill="#d98b12"/>
  <path d="M45 26c0 9 2 16 7 21" stroke="#fff3d6" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".75"/>
  <rect x="54" y="63" width="12" height="15" fill="#c97f0c"/><rect x="41" y="78" width="38" height="11" rx="3" fill="#f8d27a"/><rect x="34" y="89" width="52" height="11" rx="3" fill="#f5a524"/>
  <path d="M60 28l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" fill="#fff3d6"/></svg>`;

const GROUPS = [
  ['pics', ['flags', 'shapes', 'citymap', 'emoji']],
  ['geo', ['geo', 'capitals', 'landmarks', 'guesscountry', 'currencies', 'rulers']],
  ['know', ['general', 'science', 'body', 'animals', 'guessanimal', 'space', 'numbers', 'inventions', 'history']],
  ['sport', ['football', 'worldcup', 'players', 'clubs', 'sports']],
  ['fun', ['movies', 'disney', 'cartoons', 'games', 'tech', 'brands', 'cars', 'food', 'nostalgia']],
  ['culture', ['islamic', 'ramadan', 'seerah', 'gulf', 'bahrain', 'arabic', 'proverbs', 'english']],
  ['puzzle', ['riddles', 'whoami', 'truefalse']]
];
const SCREEN_GAME = { teamSetup: 'teams', board: 'teams', end: 'teams', topSetup: 'top', top: 'top', topEnd: 'top', impSetup: 'imp', imp: 'imp',
  buzzSetup: 'buzz', buzz: 'buzz', letSetup: 'let', let: 'let', likeSetup: 'like', like: 'like' };
const modeOf = s => (s === 'game' || s === 'wordSetup' ? curGame : s === 'word' ? (WD ? WD.style : curGame) : SCREEN_GAME[s] || '');
const SETUP_SCREENS = ['teamSetup', 'topSetup', 'impSetup', 'wordSetup', 'buzzSetup', 'letSetup', 'likeSetup'];
const teamGameLive = () => G && !G.ended && !allDone();

/* ---------- views ---------- */
function topbar() {
  const mode = modeOf(screen), fsOK = !!document.fullscreenEnabled, hub = screen === 'hub';
  const inSetup = screen === 'game' || SETUP_SCREENS.includes(screen);
  const nav = hub ? '' : inSetup
    ? `<button class="ib" data-a="back" aria-label="${t('back')}" title="${t('back')}">${ico('back', 'flip')}</button>`
    : `<button class="ib" data-a="hub" aria-label="${t('allGames')}" title="${t('allGames')}">${ico('grid')}</button>`;
  return `<header class="top">
    <div class="top-s">${nav}<button class="brand${hub ? ' keep' : ''}" data-a="hub" aria-label="${t('allGames')}">${mark()}<span>ولّعها</span></button></div>
    <div class="top-s">
      ${mode && screen !== 'game' ? `<button class="ib" data-a="how" data-mode="${mode}" aria-label="${t('howTo')}" title="${t('howTo')}">${ico('help')}</button>` : ''}
      <button class="ib" data-a="sound" aria-label="${t('sound')}" aria-pressed="${!muted}" title="${t('sound')}">${ico(muted ? 'mute' : 'sound')}</button>
      ${fsOK ? `<button class="ib hide-sm" data-a="fs" aria-label="${t('fullscreen')}" title="${t('fullscreen')}">${ico('full')}</button>` : ''}
      <button class="pill" data-a="lang" lang="${lang === 'ar' ? 'en' : 'ar'}" aria-label="${lang === 'ar' ? 'English' : 'عربي'}">${lang === 'ar' ? 'EN' : 'عربي'}</button>
    </div>
  </header>`;
}

const seg = (label, opts) => `<div class="seg" role="group" aria-label="${label}">${opts.join('')}</div>`;
const stepper = (a, v, min, max) => `<div class="stepper">
  <button class="ib" data-a="${a}" data-v="-1" aria-label="−1" ${v <= min ? 'disabled' : ''}>${ico('minus')}</button>
  <b aria-live="polite">${v}</b>
  <button class="ib" data-a="${a}" data-v="1" aria-label="+1" ${v >= max ? 'disabled' : ''}>${ico('plus')}</button></div>`;
const dock = inner => `<div class="dock"><div class="dock-in">${inner}</div></div>`;

/* ================= catalogue, intro, hub, details ================= */
const PACKS = window.WORD_PACKS || [], GI = window.GAMES_INFO || [], ACTW = window.ACT_WORDS || [], LIKEP = window.LIKE_PROMPTS || [], LCATS = window.LET_CATS || [], LLET = window.LET_LETTERS || { ar: [], en: [] };
const gInfo = g => g[lang] || g.ar;
const gById = id => GI.find(g => g.id === id) || GI[0];
const SETUP = { teams: 'teamSetup', top: 'topSetup', imp: 'impSetup', act: 'wordSetup', desc: 'wordSetup', buzz: 'buzzSetup', let: 'letSetup', like: 'likeSetup' };
const HOWK = { teams: 'howTeams', top: 'howTop', imp: 'howImp', act: 'howAct', desc: 'howDesc', buzz: 'howBuzz', let: 'howLet', like: 'howLike' };
let introFull = !LS.get('w_intro', false);
let hubFilter = 'all';
let introTimer = null;
let refocusId = '';

/* ---- new game state, kept across reloads ---- */
let wordCfg = Object.assign({ time: 60, turns: 3, skip: true, cats: [] }, LS.get('w_wordcfg', {}));
let buzzCfg = Object.assign({ n: 15, lvl: 0 }, LS.get('w_buzzcfg', {}));
let letCfg = Object.assign({ cats: LCATS.filter(c => c.def).map(c => c.id), time: 90, rounds: 5 }, LS.get('w_letcfg', {}));
let likeCfg = Object.assign({ n: 15 }, LS.get('w_likecfg', {}));
let WD = LS.get('w_word', null), BZ = LS.get('w_buzz', null), LT = LS.get('w_let', null), LK = LS.get('w_like', null);
if (WD && (!Array.isArray(WD.pool) || !Array.isArray(WD.scores))) WD = null;
if (WD && WD.phase === 'play') WD.phase = 'review';
if (BZ && (!Array.isArray(BZ.qs) || !BZ.qs.every(([c, i]) => catById(c) && catById(c).q[i]))) BZ = null;
if (LT && (!Array.isArray(LT.names) || !Array.isArray(LT.scores))) LT = null;
if (LT && LT.phase === 'write') LT.phase = 'score';
if (LK && (!Array.isArray(LK.names) || !Array.isArray(LK.prompts))) LK = null;
let usedWW = LS.get('w_usedww', []), usedLike = LS.get('w_usedlike', []);
let myWords = LS.get('w_mywords', []), myPrompts = LS.get('w_myprompts', []);
if (!Array.isArray(myWords)) myWords = [];
if (!Array.isArray(myPrompts)) myPrompts = [];
if (WD && WD.phase === 'count') WD.phase = 'pass';

function liveOf(id) {
  if (id === 'teams') return teamGameLive() ? 'board' : '';
  if (id === 'top') return TP && !TP.done ? 'top' : '';
  if (id === 'imp') return IM && IM.phase !== 'result' ? 'imp' : '';
  if (id === 'act' || id === 'desc') return WD && !WD.done && WD.style === id ? 'word' : '';
  if (id === 'buzz') return BZ && !BZ.done ? 'buzz' : '';
  if (id === 'let') return LT && !LT.done ? 'let' : '';
  if (id === 'like') return LK && !LK.done ? 'like' : '';
  return '';
}
function liveSub(id) {
  if (id === 'teams') { const total = G.cats.length * 6, left = G.cats.reduce((s, c) => s + G.tiles[c].filter(x => !x.done).length, 0); return fmt(t('resTeams'), { n: left, m: total }); }
  if (id === 'top') return fmt(t('resTop'), { n: TP.li + 1, m: TP.lists.length });
  if (id === 'imp') return fmt(t('resImp'), { n: IM.names.length });
  if (id === 'act' || id === 'desc') return fmt(t('turnX'), { n: WD.turnNo, m: WD.turns });
  if (id === 'buzz') return fmt(t('qX'), { n: BZ.i + 1, m: BZ.qs.length });
  if (id === 'let') return fmt(t('roundOf'), { n: LT.round, m: LT.rounds });
  if (id === 'like') return fmt(t('promptX'), { n: LK.i + 1, m: LK.prompts.length });
  return '';
}
const resumeBanner = g => `<button class="resume" data-a="go" data-to="${liveOf(g.id)}">
  <span class="rs-ic">${ico('play', 'flip pl')}</span>
  <span class="rs-t"><small>${t('inProgress')}</small><b>${gInfo(g).name}</b><span>${liveSub(g.id)}</span></span>
  <span class="rs-go">${t('cont')}${ico('chev', 'flip')}</span></button>`;

const artAct = () => `<svg viewBox="0 0 76 76" aria-hidden="true"><g stroke="#f8d27a" stroke-width="6" stroke-linecap="round" fill="none"><path d="M38 31v17M38 48l-9 14M38 48l9 14M38 35 25 24M38 35l13-13"/></g><circle cx="38" cy="19" r="7.5" fill="#f8d27a"/><path d="M15 13a11 11 0 0 0 0 15M61 11a11 11 0 0 1 0 15" stroke="#f5a524" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
const artDesc = () => `<svg viewBox="0 0 76 76" aria-hidden="true"><path d="M12 14h44a6 6 0 0 1 6 6v22a6 6 0 0 1-6 6H32L20 58V48h-8a6 6 0 0 1-6-6V20a6 6 0 0 1 6-6z" fill="#f5a524"/><path d="M17 26h34M17 35h22" stroke="#2a1605" stroke-width="4" stroke-linecap="round"/><circle cx="58" cy="57" r="11" fill="#1b1412" stroke="#33c3b0" stroke-width="3"/><path d="M58 51v6l4 3" stroke="#33c3b0" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
const artBuzz = () => `<svg viewBox="0 0 76 76" aria-hidden="true">${[[21, '#ff6b4a', '#c2452c'], [55, '#33c3b0', '#1f8a7c']].map(([x, c, d]) => `<ellipse cx="${x}" cy="55" rx="15" ry="6" fill="#2d231f"/><rect x="${x - 15}" y="46" width="30" height="9" fill="#2d231f"/><ellipse cx="${x}" cy="46" rx="15" ry="6" fill="#3a2e29"/><path d="M${x - 11} 46a11 11 0 0 1 22 0z" fill="${c}"/><ellipse cx="${x}" cy="46" rx="11" ry="3.5" fill="${d}"/><path d="M${x - 6} 39a7 7 0 0 1 5-4" stroke="#fff" stroke-width="2" fill="none" opacity=".6" stroke-linecap="round"/>`).join('')}<path d="M38 12v9M29 15l3.5 6M47 15l-3.5 6" stroke="#f5a524" stroke-width="3" stroke-linecap="round"/></svg>`;
const artLet = () => `<svg viewBox="0 0 76 76" aria-hidden="true"><rect x="18" y="11" width="42" height="54" rx="6" fill="#fbefdc" transform="rotate(-8 39 38)"/><rect x="20" y="11" width="40" height="54" rx="6" fill="#f5a524"/><text x="40" y="50" text-anchor="middle" font-family="Lalezar, Readex Pro, sans-serif" font-size="34" fill="#2a1605">${lang === 'ar' ? 'ح' : 'A'}</text></svg>`;
const artLike = () => `<svg viewBox="0 0 76 76" aria-hidden="true"><circle cx="38" cy="37" r="8" fill="#f5a524"/><path d="M26 62a12 12 0 0 1 24 0z" fill="#f5a524"/><path d="M30.5 22l3.5 3 4-6 4 6 3.5-3-1.5 7h-12z" fill="#f8d27a"/>${[[10, 18, 26, 31], [66, 18, 50, 31], [9, 52, 24, 50], [67, 52, 52, 50]].map(([x1, y1, x2, y2]) => `<circle cx="${x1}" cy="${y1}" r="4.5" fill="rgba(251,239,220,.4)"/><path d="M${x1 + (x2 > x1 ? 6 : -6)} ${y1 + (y2 - y1) * 0.3}L${x2} ${y2}" stroke="rgba(251,239,220,.5)" stroke-width="2.5" stroke-linecap="round"/>`).join('')}</svg>`;
const ART = { teams: artTeams, top: artTop, imp: artImp, act: artAct, desc: artDesc, buzz: artBuzz, let: artLet, like: artLike };

function viewIntro() {
  const n = GI.length;
  return `<main class="intro ${introFull ? 'full' : 'mini'}" ${introFull ? '' : 'data-a="introDone"'}>
    ${introFull ? `<button class="pill in-lang" data-a="lang" lang="${lang === 'ar' ? 'en' : 'ar'}">${lang === 'ar' ? 'EN' : 'عربي'}</button>` : ''}
    <div class="in-top"><div class="in-mark">${mark('big')}</div>
      <h1 class="logo">ولّعها</h1>
      <p class="en" lang="en" dir="ltr">Walli'ha · Light it up</p>
      <div class="sadu in-sadu" aria-hidden="true"></div></div>
    ${introFull ? `<p class="tagline">${t('introTitle')}</p>
      <ul class="feats">${[['phone', 'f1', 'f1d'], ['users', 'f2', 'f2d'], ['grid', 'f3', 'f3d']].map(([i, a, b], k) => `<li style="animation-delay:${0.5 + k * 0.12}s"><span class="fi">${ico(i)}</span><span><b>${fmt(t(a), { n })}</b><small>${t(b)}</small></span></li>`).join('')}</ul>
      <button class="btn lg block in-go" data-a="introDone">${t('introGo')}${ico('chev', 'flip')}</button>` : `<p class="tagline">${fmt(t('f3'), { n })}</p>`}
  </main>`;
}

function viewHub() {
  const list = GI.filter(g => hubFilter === 'all' || g.kind === hubFilter);
  const live = GI.filter(g => liveOf(g.id));
  const q = availCats().reduce((s, c) => s + c.q.length, 0), w = IMP.reduce((s, c) => s + c.w.length, 0);
  return `<main class="wrap">
    <section class="hub-h">
      <div><h1 class="title">${fmt(t('hubTitle'), { n: GI.length })}</h1><p class="sub">${t('hubSub')}</p></div>
      ${seg(t('f_all'), ['all', 'teams', 'players'].map(k => `<button class="${hubFilter === k ? 'on' : ''}" data-a="hubF" data-v="${k}" aria-pressed="${hubFilter === k}">${k === 'all' ? '' : ico(k === 'teams' ? 'users' : 'user')}${t('f_' + k)}</button>`))}
    </section>
    ${live.map(resumeBanner).join('')}
    <section class="games">${list.map(g => {
      const i = gInfo(g);
      return `<button class="gcard" data-a="game" data-id="${g.id}">
        <span class="g-art">${ART[g.id]()}</span>
        <span class="g-txt"><span class="g-h">${i.name}${g.isNew ? `<span class="newt">${t('newTag')}</span>` : ''}</span><span class="g-d">${i.short}</span>
          <span class="meta"><span>${ico('users')}${fmt(t('playersRange'), { a: g.min, b: g.max })}</span><span>${ico('clock')}${fmt(t('minsRange'), { a: g.mins[0], b: g.mins[1] })}</span><span>${ico(g.kind === 'teams' ? 'versus' : 'user')}${t('f_' + g.kind)}</span></span></span>
        <span class="mode-go" aria-hidden="true">${ico('play', 'pl')}</span></button>`;
    }).join('')}</section>
    <footer class="foot">${fmt(t('stats'), { c: availCats().length, q, w, l: TOP.length })} • ${ACTW.length + LIKEP.length + PACKS.reduce((n, p) => n + p.w.length, 0)} ${t('morePrompts')}</footer>
  </main>`;
}

function viewGame() {
  const g = gById(curGame), i = gInfo(g), live = liveOf(g.id);
  const facts = [['users', t('d_players'), fmt(t('playersRange'), { a: g.min, b: g.max })], ['clock', t('d_time'), fmt(t('minsRange'), { a: g.mins[0], b: g.mins[1] })],
    [g.kind === 'teams' ? 'versus' : 'user', t('d_kind'), t('k_' + g.kind)], [g.need === 'paper' ? 'paper' : 'phone', t('d_need'), t('need_' + g.need)]];
  return `<main class="wrap narrow">
    <section class="g-hero"><div class="g-hero-art">${ART[g.id]()}</div>
      <div class="g-hero-t">${g.isNew ? `<span class="newt">${t('newTag')}</span>` : ''}<h1 class="title">${i.name}</h1><p class="sub">${i.short}</p></div></section>
    <dl class="facts">${facts.map(([ic, k, v]) => `<div><dt>${ico(ic)}${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    <section class="card"><h2 class="ch">${t('d_about')}</h2><p class="body">${i.about}</p></section>
    <section class="card"><h2 class="ch">${t('d_how')}</h2><ol class="steps">${t(HOWK[g.id]).map(x => `<li><span>${x}</span></li>`).join('')}</ol></section>
    <section class="card"><h2 class="ch">${t('d_tips')}</h2><ul class="tipl">${i.tips.map(x => `<li>${ico('spark')}<span>${x}</span></li>`).join('')}</ul></section>
    ${dock(`${live ? `<button class="btn sec lg block" data-a="go" data-to="${live}">${ico('play', 'flip pl')}${t('cont')}</button>` : ''}
      <button class="btn lg block" data-a="setup" data-id="${g.id}">${t('setUp')}${ico('chev', 'flip')}</button>`)}
  </main>`;
}

/* ================= team + player rosters ================= */
function teamBlock(minPer) {
  const P = (window.TEAM_PRESETS || {})[lang] || [];
  const total = teamCfg.members[0].length + teamCfg.members[1].length;
  return `<section class="card"><div class="sh"><h2 class="ch">${t('teamsH')}</h2>
      ${total >= 2 ? `<button class="btn sec sm" data-a="memShuffle">${ico('shuffle')}${t('shuffleTeams')}</button>` : ''}</div>
    <div class="tcols">${[0, 1].map(i => {
      const mem = teamCfg.members[i], short = mem.length < minPer;
      return `<div class="tcol t${i + 1}">
        <label class="tin t${i + 1}"><span>${t('team' + (i + 1))}</span>
          <input class="fld" id="tn${i}" data-tn="${i}" value="${esc(teamCfg.names[i])}" placeholder="${t('teamPh' + (i + 1))}" maxlength="22" autocomplete="off"></label>
        <div class="presets" role="group" aria-label="${t('presets')}">${P.filter(p => p !== teamCfg.names[1 - i]).slice(0, 6).map(p => `<button class="mini ${teamCfg.names[i] === p ? 'on' : ''}" data-a="preset" data-t="${i}" data-v="${esc(p)}">${esc(p)}</button>`).join('')}</div>
        <div class="memh"><span>${t('members')} <small class="${short && minPer ? 'warn' : ''}">${minPer ? fmt(t('minN'), { n: minPer }) : t('optional')}</small></span><b class="cnt">${mem.length}</b></div>
        ${mem.length ? `<ul class="mems">${mem.map((m, k) => `<li class="mem">${esc(m)}<button data-a="memDel" data-t="${i}" data-k="${k}" aria-label="${t('remove')} ${esc(m)}">${ico('close')}</button></li>`).join('')}</ul>` : ''}
        ${mem.length < 10 ? `<form class="addf" data-addt="${i}" autocomplete="off"><input class="fld" id="mi${i}" placeholder="${t('namePh')}" aria-label="${t('addPlayer')}" maxlength="18" enterkeyhint="done"><button class="ib addb" type="submit" aria-label="${t('add')}">${ico('plus')}</button></form>` : ''}
      </div>`;
    }).join('')}</div></section>`;
}
const teamsReady = minPer => teamCfg.members[0].length >= minPer && teamCfg.members[1].length >= minPer;

function rosterBlock(min, max) {
  const n = roster.length;
  return `<section class="card"><div class="sh"><h2 class="ch">${t('members')}</h2><b class="cnt-pill">${fmt(t('playersCount'), { n })}</b></div>
    ${n ? `<ul class="mems">${roster.map((m, k) => `<li class="mem">${esc(m)}<button data-a="rosDel" data-k="${k}" aria-label="${t('remove')} ${esc(m)}">${ico('close')}</button></li>`).join('')}</ul>` : `<p class="hint">${ico('userplus')}${t('emptyRoster')}</p>`}
    ${n < max ? `<form class="addf" data-addr="1" autocomplete="off"><input class="fld" id="ri" placeholder="${t('namePh')}" aria-label="${t('addPlayer')}" maxlength="18" enterkeyhint="done"><button class="btn sm" type="submit">${ico('plus')}${t('add')}</button></form>` : ''}
    <p class="hint ${n < min ? 'warn' : ''}">${ico(n < min ? 'help' : 'users')}${n < min ? fmt(t('needPlayers'), { n: min }) : fmt(t('maxPlayers'), { n: max })}</p>
  </section>`;
}
function addName(list, raw, cap, others) {
  const v = String(raw || '').trim().replace(/\s+/g, ' ').slice(0, 18);
  if (!v || list.length >= cap) return false;
  if (list.concat(others || []).some(x => x.toLowerCase() === v.toLowerCase())) return 'dup';
  list.push(v); return true;
}

function rankView(rows, valFmt, again, extra) {
  const sorted = rows.slice().sort((a, b) => b.v - a.v), tie = sorted.length > 1 && sorted[1].v === sorted[0].v;
  return `<main class="wrap narrow end">
    ${tie ? `<div class="bigic">${ico('users')}</div>` : trophy()}
    <h1 class="title">${tie ? t('tieAll') : fmt(t('champion'), { name: esc(sorted[0].n) })}</h1>
    <section class="card res"><h2 class="ch">${t('board')}</h2>
      <ol class="blist rank">${sorted.map((r, k) => `<li class="${k === 0 && !tie ? 'win' : ''}"><span class="rk-n"><span class="num">${k + 1}</span><span>${esc(r.n)}${r.sub ? `<small>${r.sub}</small>` : ''}</span></span><b>${valFmt(r.v)}</b></li>`).join('')}</ol>${extra || ''}</section>
    <div class="sadu" aria-hidden="true"></div>
    <div class="acts"><button class="btn lg" data-a="${again}">${ico('refresh')}${t('playAgain')}</button><button class="btn sec lg" data-a="hub">${ico('grid')}${t('allGames')}</button></div>
  </main>${tie ? '' : confetti()}`;
}
const ring = (id, left, total, cls) => `<div class="timer ${cls || ''} ${left <= 5 ? 'low' : ''}" id="${id}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" class="trk"/><circle cx="50" cy="50" r="44" class="tb" style="stroke-dasharray:${RING};stroke-dashoffset:${RING * (1 - Math.max(0, left) / total)}"/></svg><span role="timer">${Math.max(0, left)}</span></div>`;
function tickRing(id, left, total) {
  const el = document.getElementById(id); if (!el) return;
  el.querySelector('span').textContent = Math.max(0, left);
  el.querySelector('.tb').style.strokeDashoffset = RING * (1 - Math.max(0, left) / total);
  el.classList.toggle('low', left <= 5);
}
const finishLink = g => `<button class="lnk" data-a="askFinish" data-g="${g}">${ico('flag')}${t('endEarly')}</button>`;

/* ================= Act it out / Describe it ================= */
const wordCats = () => IMP.map(c => ({ id: c.id, icon: c.icon, n: L(c) }))
  .concat(PACKS.map(p => ({ id: p.id, icon: p.icon, n: L(p) })), [{ id: 'actions', icon: '🎭', n: t('actionsCat') }])
  .concat(myWords.length ? [{ id: 'mine', icon: '⭐', n: t('mineCat') + ' (' + myWords.length + ')' }] : []);
function wordPool(cats) {
  const all = [];
  IMP.forEach(c => { if (cats.length && !cats.includes(c.id)) return; c.w.forEach(w => { all.push([w[0], w[1]]); if (w[2]) all.push([w[2], w[3]]); }); });
  if (!cats.length || cats.includes('actions')) ACTW.forEach(w => all.push(w));
  PACKS.forEach(p => { if (!cats.length || cats.includes(p.id)) p.w.forEach(w => all.push(w)); });
  if (!cats.length || cats.includes('mine')) myWords.forEach(w => all.push([w, w]));
  const seen = new Set(), uniq = all.filter(w => (seen.has(w[1]) ? false : seen.add(w[1])));
  const fresh = shuffle(uniq.filter(w => !usedWW.includes(w[1]))), old = shuffle(uniq.filter(w => usedWW.includes(w[1])));
  return fresh.concat(old);
}
let wTimer = null;
const stopW = () => { if (wTimer) { clearInterval(wTimer); wTimer = null; } };
const saveWD = () => LS.set('w_word', WD);
const wName = i => (WD && WD.names[i]) || t('team' + (i + 1));
function startWord() {
  if (!teamsReady(2)) return;
  WD = { style: curGame === 'desc' ? 'desc' : 'act', names: teamCfg.names.map(x => (x || '').trim()), members: teamCfg.members.map(m => m.slice()), mi: [0, 0],
    scores: [0, 0], turn: 0, turnNo: 1, turns: wordCfg.turns * 2, time: wordCfg.time, skip: wordCfg.skip, pool: wordPool(wordCfg.cats), pi: 0, phase: 'pass', cur: null, log: [], timeLeft: 0, done: false };
  keepAwake(); go('word');
}
function nextWord() {
  if (WD.pi >= WD.pool.length) { WD.pool = shuffle(WD.pool); WD.pi = 0; }
  const w = WD.pool[WD.pi++];
  usedWW.push(w[1]); if (usedWW.length > 400) usedWW = usedWW.slice(-400); LS.set('w_usedww', usedWW);
  return w;
}
function wordCount() {
  WD.phase = 'count'; WD.cd = 3; sfx.tick(); render(); stopW();
  wTimer = setInterval(() => {
    if (!WD || WD.phase !== 'count') { stopW(); return; }
    WD.cd--;
    if (WD.cd <= 0) { stopW(); vib(40); wordGo(); return; }
    sfx.tick(); const el = document.getElementById('wcd'); if (el) { el.textContent = WD.cd; el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap'); }
  }, 800);
}
function wordGo() {
  WD.phase = 'play'; WD.log = []; WD.cur = nextWord(); WD.timeLeft = WD.time; sfx.flip(); render();
  stopW();
  wTimer = setInterval(() => {
    if (!WD || WD.phase !== 'play') { stopW(); return; }
    WD.timeLeft--;
    if (WD.timeLeft > 0 && WD.timeLeft <= 5) sfx.tick();
    if (WD.timeLeft <= 0) { stopW(); sfx.buzz(); vib([120, 60, 120]); WD.phase = 'review'; WD.cur = null; render(); return; }
    tickRing('wring', WD.timeLeft, WD.time);
  }, 1000);
}
function wordMark(ok) {
  if (!WD || WD.phase !== 'play' || !WD.cur) return;
  WD.log.push({ w: WD.cur, ok }); ok ? sfx.ok() : sfx.flip(); if (ok) vib(25);
  WD.cur = nextWord();
  const el = document.getElementById('wword');
  if (el) { el.textContent = WD.cur[lang === 'en' ? 1 : 0]; el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap'); const c = document.getElementById('wcount'); if (c) c.textContent = WD.log.filter(x => x.ok).length; }
  else render();
}
function customBlock(kind) {
  const isW = kind === 'words', list = isW ? myWords : myPrompts, cap = isW ? 60 : 40;
  return `<section class="card"><div class="sh"><h2 class="ch">${t(isW ? 'myWordsH' : 'myPromptsH')}</h2>${list.length ? `<b class="cnt-pill">${list.length}</b>` : ''}</div>
    <p class="hint">${ico('edit')}${t(isW ? 'myWordsHint' : 'myPromptsHint')}</p>
    ${list.length ? `<ul class="mems">${list.map((m, k) => `<li class="mem">${esc(m)}<button data-a="cusDel" data-c="${kind}" data-k="${k}" aria-label="${t('remove')} ${esc(m)}">${ico('close')}</button></li>`).join('')}</ul>` : ''}
    ${list.length < cap ? `<form class="addf" data-addc="${kind}" autocomplete="off"><input class="fld" id="cw-${kind}" placeholder="${t(isW ? 'wordPh' : 'promptPh')}" aria-label="${t(isW ? 'myWordsH' : 'myPromptsH')}" maxlength="${isW ? 30 : 70}" enterkeyhint="done"><button class="ib addb" type="submit" aria-label="${t('add')}">${ico('plus')}</button></form>` : ''}
  </section>`;
}
function viewWordSetup() {
  const g = gById(curGame === 'desc' ? 'desc' : 'act'), ready = teamsReady(2), cats = wordCats();
  return `<main class="wrap narrow">
    <div class="ph"><h1 class="title">${gInfo(g).name}</h1><p class="sub">${gInfo(g).short}</p></div>
    ${teamBlock(2)}
    <section class="card"><h2 class="ch">${t('settingsH')}</h2>
      <div class="row"><span class="lbl">${ico('clock')}${t('roundTime')}</span>${seg(t('roundTime'), [45, 60, 90].map(v => `<button class="${wordCfg.time === v ? 'on' : ''}" data-a="wCfg" data-k="time" data-v="${v}" aria-pressed="${wordCfg.time === v}">${v}${t('s')}</button>`))}</div>
      <div class="row"><span class="lbl">${ico('refresh')}${t('turnsN')}</span>${seg(t('turnsN'), [2, 3, 4, 5].map(v => `<button class="${wordCfg.turns === v ? 'on' : ''}" data-a="wCfg" data-k="turns" data-v="${v}" aria-pressed="${wordCfg.turns === v}">${v}</button>`))}</div>
      <div class="row"><span class="lbl">${ico('chev', 'flip')}${t('skips')}</span><button class="switch ${wordCfg.skip ? 'on' : ''}" data-a="wSkipT" role="switch" aria-checked="${!!wordCfg.skip}" aria-label="${t('skips')}"><i></i></button></div>
    </section>
    <section class="card"><h2 class="ch">${t('wordCats2')}</h2>
      <div class="chips"><button class="chip ${wordCfg.cats.length ? '' : 'on'}" data-a="wAll" aria-pressed="${!wordCfg.cats.length}">${ico('spark')}${t('all')}</button>${cats.map(c => { const on = wordCfg.cats.includes(c.id); return `<button class="chip ${on ? 'on' : ''}" data-a="wCat" data-id="${c.id}" aria-pressed="${on}">${c.icon} ${esc(c.n)}</button>`; }).join('')}</div>
    </section>
    ${customBlock('words')}
    ${dock(`${ready ? '' : `<p class="hint warn center-t">${fmt(t('teamMin'), { n: 2 })}</p>`}<button class="btn lg block" data-a="wStart" ${ready ? '' : 'disabled'}>${ico('play', 'flip pl')}${t('start')}</button>`)}
  </main>`;
}
function viewWord() {
  if (!WD) return viewWordSetup();
  const tm = WD.turn, actor = memberOf(WD.members, WD.mi, tm), rule = WD.style === 'desc' ? t('descRule') : t('actRule');
  const sb = `<div class="sb">${scoreboard('word')}<div class="prog"><span>${fmt(t('turnX'), { n: WD.turnNo, m: WD.turns })}</span><span class="bar"><i style="width:${((WD.turnNo - 1) / WD.turns * 100).toFixed(1)}%"></i></span></div></div>`;
  if (WD.phase === 'pass') {
    return `<main class="wrap narrow center">${sb}
      <p class="sub" style="margin-top:12px">${t('passPhone')}</p>
      <h1 class="huge t${tm + 1}c">${esc(actor || wName(tm))}</h1>
      ${actor ? `<p class="sub">${fmt(t('ofTeam'), { team: `<b class="t${tm + 1}c">${esc(wName(tm))}</b>` })}</p>` : ''}
      <div class="rule">${ico(WD.style === 'desc' ? 'chat' : 'act')}<span>${rule}</span></div>
      ${dock(`<button class="btn lg block t${tm + 1}" data-a="wGo">${ico('play', 'flip pl')}${t('readyGo')}</button>`)}
    </main>`;
  }
  if (WD.phase === 'count') {
    return `<main class="wrap narrow center wplay"><p class="sub" style="margin-top:20px">${t('getReady')}</p>
      <div class="cdown t${tm + 1}c" id="wcd" aria-live="assertive">${WD.cd}</div>
      <div class="rule">${ico(WD.style === 'desc' ? 'chat' : 'act')}<span>${rule}</span></div></main>`;
  }
  if (WD.phase === 'play') {
    const ok = WD.log.filter(x => x.ok).length;
    return `<main class="wrap narrow center wplay">
      <div class="wtop t${tm + 1}"><span class="wteam">${esc(wName(tm))}</span>${ring('wring', WD.timeLeft, WD.time, 'big')}<span class="wscore"><b id="wcount">${ok}</b> ${ico('check')}</span></div>
      <div class="wcard t${tm + 1}"><small>${rule}</small><div class="wword" id="wword">${esc(WD.cur ? WD.cur[lang === 'en' ? 1 : 0] : '')}</div></div>
      ${dock(`<div class="award">${WD.skip ? `<button class="btn sec lg" data-a="wSkip">${ico('chev', 'flip')}${t('skipW')}</button>` : ''}<button class="btn lg ${WD.skip ? '' : 'nob'} wok" data-a="wOk">${ico('check')}${t('got')}</button></div>`)}
    </main>`;
  }
  // review
  const ok = WD.log.filter(x => x.ok).length, last = WD.turnNo >= WD.turns;
  return `<main class="wrap narrow center">${sb}
    <div class="bigic ${ok ? 'ok' : ''}">${ico(ok ? 'check' : 'clock')}</div>
    <h1 class="title">${t('turnOver')}</h1>
    <p class="sub">${fmt(t('turnPts'), { team: `<b class="t${tm + 1}c">${esc(wName(tm))}</b>`, n: ok })}</p>
    ${WD.log.length ? `<p class="hint">${ico('edit')}${t('fixHint')}</p>
      <ul class="wlog">${WD.log.map((x, k) => `<li><button class="${x.ok ? 'ok' : ''}" data-a="wToggle" data-k="${k}" aria-pressed="${x.ok}">${ico(x.ok ? 'check' : 'close')}<span>${esc(x.w[lang === 'en' ? 1 : 0])}</span></button></li>`).join('')}</ul>` : `<p class="hint">${t('noWords')}</p>`}
    ${dock(`<button class="btn lg block" data-a="wSave">${last ? ico('trophy') + t('seeResult') : t('saveTurn') + ico('chev', 'flip')}</button>`)}
  </main>`;
}

/* ================= Buzzer Battle ================= */
const saveBZ = () => LS.set('w_buzz', BZ);
const bName = i => (BZ && BZ.names[i]) || t('team' + (i + 1));
function startBuzz() {
  const all = [];
  availCats().forEach(c => c.q.forEach((q, i) => { if ((!buzzCfg.lvl || q[0] === buzzCfg.lvl) && qText(q) !== undefined) all.push([c.id, i]); }));
  let fresh = all.filter(([c, i]) => !used.has(c + ':' + i));
  if (fresh.length < buzzCfg.n) fresh = all;
  const qs = shuffle(fresh).slice(0, buzzCfg.n);
  qs.forEach(([c, i]) => used.add(c + ':' + i)); saveUsed();
  BZ = { names: teamCfg.names.map(x => (x || '').trim()), members: teamCfg.members.map(m => m.slice()), scores: [0, 0], qs, i: 0, phase: 'live', who: -1, locked: [false, false], done: false };
  keepAwake(); go('buzz');
}
function buzzPress(team) {
  if (!BZ || BZ.phase !== 'live' || BZ.locked[team]) return;
  BZ.who = team; BZ.phase = 'buzzed';
  beep(team ? 740 : 520, 0.25, 'square', 0.12);
  try { if (navigator.vibrate) navigator.vibrate(80); } catch (e) {}
  render();
}
function viewBuzzSetup() {
  const g = gById('buzz');
  return `<main class="wrap narrow">
    <div class="ph"><h1 class="title">${gInfo(g).name}</h1><p class="sub">${gInfo(g).short}</p></div>
    ${teamBlock(0)}
    <section class="card"><h2 class="ch">${t('settingsH')}</h2>
      <div class="row"><span class="lbl">${ico('list')}${t('qCount')}</span>${seg(t('qCount'), [10, 15, 20, 30].map(v => `<button class="${buzzCfg.n === v ? 'on' : ''}" data-a="bzCfg" data-k="n" data-v="${v}" aria-pressed="${buzzCfg.n === v}">${v}</button>`))}</div>
      <div class="row"><span class="lbl">${ico('spark')}${t('level')}</span>${seg(t('level'), [0, 1, 2, 3].map(v => `<button class="${buzzCfg.lvl === v ? 'on' : ''}" data-a="bzCfg" data-k="lvl" data-v="${v}" aria-pressed="${buzzCfg.lvl === v}">${v ? t('heat' + v) : t('mixed')}</button>`))}</div>
      <p class="hint">${ico('help')}${t('buzzHint')}</p>
    </section>
    ${dock(`<button class="btn lg block" data-a="bzStart">${ico('play', 'flip pl')}${t('start')}</button>`)}
  </main>`;
}
function viewBuzz() {
  if (!BZ) return viewBuzzSetup();
  const [cid, qi] = BZ.qs[BZ.i], c = catById(cid), q = c.q[qi], last = BZ.i >= BZ.qs.length - 1;
  const pad = i => {
    const st = BZ.phase === 'buzzed' ? (BZ.who === i ? 'won' : 'lost') : BZ.locked[i] || BZ.phase === 'answer' ? 'off' : '';
    return `<div class="pad t${i + 1} ${i === 1 ? 'flipd' : ''} ${st}">
      <div class="pad-i"><span class="pad-n">${esc(bName(i))}</span><b class="pad-s">${BZ.scores[i]}</b></div>
      <button class="bz" data-buzz="${i}" ${st ? 'disabled' : ''} aria-label="${t('buzzIt')} — ${esc(bName(i))}"><span>${BZ.phase === 'buzzed' && BZ.who === i ? ico('bell') : t('buzzIt')}</span></button></div>`;
  };
  let status = '', host = '';
  if (BZ.phase === 'live') {
    const other = BZ.locked[0] ? 1 : BZ.locked[1] ? 0 : -1;
    status = other >= 0 ? `<p class="bz-st t${other + 1}c">${fmt(t('otherChance'), { team: esc(bName(other)) })}</p>` : '';
    host = `<button class="btn sec" data-a="bzReveal">${ico('eye')}${t('nobodyBuzz')}</button>`;
  } else if (BZ.phase === 'buzzed') {
    status = `<p class="bz-st t${BZ.who + 1}c">${ico('bell')}${fmt(t('buzzed'), { team: esc(bName(BZ.who)) })}</p>`;
    host = `<button class="btn t1 bzw" data-a="bzWrong">${ico('close')}${t('wrong')}</button><button class="btn bzr" data-a="bzRight">${ico('check')}${t('right')}</button>`;
  } else {
    status = `<div class="ans sm"><span>${t('answer')}</span><b>${esc(aText(q))}</b></div>`;
    host = `<button class="btn" data-a="bzNext">${last ? ico('trophy') + t('seeResult') : t('nextQ') + ico('chev', 'flip')}</button>`;
  }
  return `<main class="buzzpg">
    ${pad(1)}
    <section class="bz-mid">
      <div class="qchips"><span class="qc">${fmt(t('qX'), { n: BZ.i + 1, m: BZ.qs.length })}</span><span class="qc">${c.icon} ${esc(L(c))}</span><span class="qc pts l${q[0]}">${t('heat' + q[0])}</span></div>
      ${c.prompt ? `<p class="qprompt">${esc(L(c.prompt))}</p>` : ''}
      ${qText(q) ? `<h1 class="bz-q ${c.big ? 'big' : ''}">${esc(qText(q))}</h1>` : ''}
      ${visualFor(q)}
      ${status}
      <div class="bz-host">${host}</div>
      <div class="bz-tools">
        <button class="ib" data-a="hub" aria-label="${t('allGames')}" title="${t('allGames')}">${ico('grid')}</button>
        <button class="ib" data-a="how" data-mode="buzz" aria-label="${t('howTo')}" title="${t('howTo')}">${ico('help')}</button>
        <button class="ib" data-a="sound" aria-label="${t('sound')}" aria-pressed="${!muted}" title="${t('sound')}">${ico(muted ? 'mute' : 'sound')}</button>
        ${finishLink('buzz')}
      </div>
    </section>
    ${pad(0)}
  </main>`;
}

/* ================= Letters ================= */
let lTimer = null, lShuf = null;
const stopL = () => { if (lTimer) { clearInterval(lTimer); lTimer = null; } if (lShuf) { clearInterval(lShuf); lShuf = null; } };
const saveLT = () => LS.set('w_let', LT);
function startLet() {
  if (roster.length < 2) return;
  const names = roster.slice(0, 12);
  LT = { names, scores: names.map(() => 0), round: 1, rounds: letCfg.rounds, cats: letCfg.cats.slice(), time: letCfg.time, usedL: [], letter: '', phase: 'draw', timeLeft: 0, rs: names.map(() => 0), done: false };
  keepAwake(); go('let');
}
function letDraw() {
  if (!LT || LT.phase !== 'draw') return;
  const set = LLET[lang] || LLET.ar, pool = set.filter(x => !LT.usedL.includes(x)), pick = (pool.length ? pool : set)[Math.floor(Math.random() * (pool.length || set.length))];
  let k = 0; stopL(); LT.phase = 'drawing'; render();
  lShuf = setInterval(() => {
    const el = document.getElementById('lbig'); if (el) el.textContent = set[Math.floor(Math.random() * set.length)];
    if (++k % 2) sfx.tick();
    if (k >= 12) { stopL(); LT.letter = pick; LT.usedL.push(pick); LT.phase = 'ready'; sfx.ok(); render(); }
  }, 75);
}
function letStart() {
  if (!LT) return;
  LT.phase = 'write'; LT.timeLeft = LT.time; render();
  if (!LT.time) return;
  stopL();
  lTimer = setInterval(() => {
    if (!LT || LT.phase !== 'write') { stopL(); return; }
    LT.timeLeft--;
    if (LT.timeLeft > 0 && LT.timeLeft <= 5) sfx.tick();
    if (LT.timeLeft <= 0) { letStop(); return; }
    tickRing('lring', LT.timeLeft, LT.time);
  }, 1000);
}
function letStop() { stopL(); sfx.buzz(); LT.phase = 'score'; LT.rs = LT.names.map(() => 0); render(); }
function viewLetSetup() {
  const g = gById('let'), ok = roster.length >= 2;
  return `<main class="wrap narrow">
    <div class="ph"><h1 class="title">${gInfo(g).name}</h1><p class="sub">${gInfo(g).short}</p></div>
    ${rosterBlock(2, 12)}
    <section class="card"><h2 class="ch">${t('letCats')}</h2>
      <div class="chips">${LCATS.map(c => { const on = letCfg.cats.includes(c.id); return `<button class="chip ${on ? 'on' : ''}" data-a="ltCat" data-id="${c.id}" aria-pressed="${on}">${esc(L(c))}</button>`; }).join('')}</div></section>
    <section class="card"><h2 class="ch">${t('settingsH')}</h2>
      <div class="row"><span class="lbl">${ico('clock')}${t('letTime')}</span>${seg(t('letTime'), [0, 60, 90, 120].map(v => `<button class="${letCfg.time === v ? 'on' : ''}" data-a="ltCfg" data-k="time" data-v="${v}" aria-pressed="${letCfg.time === v}">${v ? v + t('s') : t('noTime')}</button>`))}</div>
      <div class="row"><span class="lbl">${ico('refresh')}${t('roundsN')}</span>${seg(t('roundsN'), [3, 5, 8].map(v => `<button class="${letCfg.rounds === v ? 'on' : ''}" data-a="ltCfg" data-k="rounds" data-v="${v}" aria-pressed="${letCfg.rounds === v}">${v}</button>`))}</div>
      <p class="hint">${ico('paper')}${t('need_paper')}</p></section>
    ${dock(`<button class="btn lg block" data-a="ltStart" ${ok && letCfg.cats.length ? '' : 'disabled'}>${ico('play', 'flip pl')}${t('start')}</button>`)}
  </main>`;
}
function viewLet() {
  if (!LT) return viewLetSetup();
  const cats = `<div class="lcats">${LT.cats.map(id => { const c = LCATS.find(x => x.id === id); return c ? `<span>${esc(L(c))}</span>` : ''; }).join('')}</div>`;
  const head = `<div class="prog"><span>${fmt(t('roundOf'), { n: LT.round, m: LT.rounds })}</span><span class="bar"><i style="width:${((LT.round - 1) / LT.rounds * 100).toFixed(1)}%"></i></span></div>`;
  if (LT.phase === 'draw' || LT.phase === 'drawing' || LT.phase === 'ready') {
    const ready = LT.phase === 'ready';
    return `<main class="wrap narrow center">${head}
      <div class="ltile ${ready ? 'in' : ''}"><small>${t('letterIs')}</small><b id="lbig">${ready ? esc(LT.letter) : '?'}</b></div>
      ${cats}
      ${dock(ready ? `<button class="btn lg block" data-a="ltGo">${ico('clock')}${LT.time ? t('startTime') : t('writeNow')}</button>`
        : `<button class="btn lg block" data-a="ltDraw" ${LT.phase === 'drawing' ? 'disabled' : ''}>${ico('dice')}${t('drawLetter')}</button>`)}
      ${finishLink('let')}
    </main>`;
  }
  if (LT.phase === 'write') {
    return `<main class="wrap narrow center">${head}
      <div class="lwrite"><div class="ltile in sm"><b>${esc(LT.letter)}</b></div>${LT.time ? ring('lring', LT.timeLeft, LT.time, 'big') : ''}</div>
      <p class="title" style="font-size:30px">${t('writeNow')}</p>
      ${cats}
      ${dock(`<button class="btn lg block t1 stopb" data-a="ltStop">${ico('flag')}${t('stop')}</button>`)}
    </main>`;
  }
  const max = LT.cats.length * 10, last = LT.round >= LT.rounds;
  return `<main class="wrap narrow">${head}
    <div class="ph"><h1 class="title">${t('scoreRound')} <span class="ltag">${esc(LT.letter)}</span></h1><p class="sub">${t('scoreHint')}</p></div>
    <ul class="lscore">${LT.names.map((nm, i) => `<li><span class="ls-n">${esc(nm)}<small>${fmt(t('totalN'), { n: LT.scores[i] })}</small></span>
      <span class="ls-c"><button class="ib" data-a="ltPts" data-p="${i}" data-v="-5" ${LT.rs[i] <= 0 ? 'disabled' : ''} aria-label="−5">${ico('minus')}</button><b>${LT.rs[i]}</b>
      <button class="ib" data-a="ltPts" data-p="${i}" data-v="5" ${LT.rs[i] >= max ? 'disabled' : ''} aria-label="+5"><bdi dir="ltr">+5</bdi></button><button class="ib" data-a="ltPts" data-p="${i}" data-v="10" ${LT.rs[i] + 10 > max ? 'disabled' : ''} aria-label="+10"><bdi dir="ltr">+10</bdi></button></span></li>`).join('')}</ul>
    ${dock(`<button class="btn lg block" data-a="ltSave">${last ? ico('trophy') + t('seeResult') : t('saveRound') + ico('chev', 'flip')}</button>`)}
  </main>`;
}

/* ================= Most Likely To ================= */
const saveLK = () => LS.set('w_like', LK);
function startLike() {
  if (roster.length < 3) return;
  const names = roster.slice(0, 15);
  const mine = shuffle(myPrompts.map(x => [x, x])), base = LIKEP.filter(x => !myPrompts.includes(x[0]));
  const fresh = shuffle(base.filter(x => !usedLike.includes(x[1]))), old = shuffle(base.filter(x => usedLike.includes(x[1])));
  const prompts = mine.concat(fresh, old).slice(0, likeCfg.n);
  usedLike = usedLike.concat(prompts.map(x => x[1])).slice(-120); LS.set('w_usedlike', usedLike);
  LK = { names, titles: names.map(() => []), prompts, i: 0, hist: [], done: false };
  keepAwake(); go('like');
}
const likeText = p => (Array.isArray(p) ? p[lang === 'en' ? 1 : 0] : LIKEP[p] ? LIKEP[p][lang === 'en' ? 1 : 0] : '');
function viewLikeSetup() {
  const g = gById('like'), ok = roster.length >= 3;
  return `<main class="wrap narrow">
    <div class="ph"><h1 class="title">${gInfo(g).name}</h1><p class="sub">${gInfo(g).short}</p></div>
    ${rosterBlock(3, 15)}
    <section class="card"><h2 class="ch">${t('settingsH')}</h2>
      <div class="row"><span class="lbl">${ico('list')}${t('qCount')}</span>${seg(t('qCount'), [10, 15, 25].map(v => `<button class="${likeCfg.n === v ? 'on' : ''}" data-a="lkCfg" data-v="${v}" aria-pressed="${likeCfg.n === v}">${v}</button>`))}</div></section>
    ${customBlock('prompts')}
    ${dock(`<button class="btn lg block" data-a="lkStart" ${ok ? '' : 'disabled'}>${ico('play', 'flip pl')}${t('start')}</button>`)}
  </main>`;
}
function viewLike() {
  if (!LK) return viewLikeSetup();
  const p = LK.prompts[LK.i];
  return `<main class="wrap narrow center">
    <div class="prog"><span>${fmt(t('promptX'), { n: LK.i + 1, m: LK.prompts.length })}</span><span class="bar"><i style="width:${(LK.i / LK.prompts.length * 100).toFixed(1)}%"></i></span></div>
    <div class="lkcard"><small>${t('mostLikely')}</small><h1 class="lkq">${esc(likeText(p))}${lang === 'ar' ? '؟' : '?'}</h1></div>
    <p class="note">${ico('users')}${t('pointNow')}</p>
    <h2 class="ch">${t('whoMost')}</h2>
    <div class="votes">${LK.names.map((n, i) => `<button class="vote" data-a="lkPick" data-p="${i}">${esc(n)}${LK.titles[i].length ? `<small>${fmt(t('titlesN'), { n: LK.titles[i].length })}</small>` : ''}</button>`).join('')}</div>
    <div class="acts"><button class="btn sec" data-a="lkTie">${t('tieSkip')}</button>${LK.hist.length ? `<button class="btn sec" data-a="lkUndo">${ico('undo')}${t('undo')}</button>` : ''}</div>
    ${finishLink('like')}
  </main>`;
}


function viewTeamSetup() {
  const av = availCats();
  teamCfg.picks = teamCfg.picks.filter(id => av.some(c => c.id === id)).slice(0, 6);
  const picks = teamCfg.picks, full = picks.length >= 6, cur = picks.length % 2;
  const seen = new Set();
  const groups = GROUPS.map(([k, ids]) => ({ k, cats: ids.map(catById).filter(c => c && av.includes(c) && !seen.has(c.id) && seen.add(c.id)) })).filter(g => g.cats.length);
  const rest = av.filter(c => !seen.has(c.id));
  if (rest.length) groups.push({ k: 'other', cats: rest });
  const pickBtn = c => {
    const i = picks.indexOf(c.id), on = i >= 0;
    return `<button class="pick ${on ? 'on t' + (i % 2 + 1) : ''}" data-a="pick" data-id="${c.id}" ${!on && full ? 'disabled' : ''} aria-pressed="${on}">
      <span class="pi" aria-hidden="true">${c.icon}</span><span class="pn">${esc(L(c))}</span>${on ? `<span class="bd">${i + 1}</span>` : ''}</button>`;
  };
  return `<main class="wrap narrow">
    <div class="ph"><h1 class="title">${t('teams')}</h1><p class="sub">${t('sub_teams')}</p></div>
    ${teamBlock(0)}
    <section class="card"><h2 class="ch">${t('settingsH')}</h2>
      <div class="row"><span class="lbl">${ico('clock')}${t('timer')}</span>
        ${seg(t('timer'), [0, 30, 45, 60, 90].map(v => `<button class="${teamCfg.timer === v ? 'on' : ''}" data-a="timer" data-v="${v}" aria-pressed="${teamCfg.timer === v}">${v ? v + t('s') : t('off')}</button>`))}</div>
      <div class="row"><span class="lbl">${ico('spark')}${t('lifelines')}<small>${t('life_call')} · ${t('life_two')} · ${t('life_dbl')}</small></span>
        <button class="switch ${teamCfg.life !== false ? 'on' : ''}" data-a="lifeT" role="switch" aria-checked="${teamCfg.life !== false}" aria-label="${t('lifelines')}"><i></i></button></div>
    </section>
    <section class="cats-sec">
      <div class="sh"><div><h2 class="ch">${t('chooseCats')}</h2>
        <p class="turnline t${cur + 1}">${full ? t('ready') : `${t('picking')}: <b>${esc(cfgTeamName(cur))}</b>`}</p></div>
        <div class="acts"><button class="btn sec sm" data-a="randPicks" ${full ? 'disabled' : ''}>${ico('dice')}${t('random')}</button>
        <button class="btn sec sm" data-a="clearPicks" ${picks.length ? '' : 'disabled'}>${ico('trash')}${t('clear')}</button></div></div>
      ${groups.map(g => `<h3 class="gh">${t('grp_' + g.k)}</h3><div class="picks">${g.cats.map(pickBtn).join('')}</div>`).join('')}
    </section>
    ${dock(`<div class="slots" aria-label="${t('slotsHint')}">${[0, 1].map(tm => `<div class="slotg t${tm + 1}"><span class="sg-n" data-tnl="${tm}">${esc(cfgTeamName(tm))}</span><div class="sg-s">${[0, 1, 2].map(k => {
        const c = catById(picks[tm + k * 2]);
        return c ? `<button class="slot f" data-a="pick" data-id="${c.id}" title="${esc(L(c))}" aria-label="${esc(L(c))} — ${t('clear')}">${c.icon}</button>` : '<span class="slot"></span>';
      }).join('')}</div></div>`).join('')}</div>
      <button class="btn lg block" data-a="startTeams" ${full ? '' : 'disabled'}>${ico('play', 'flip pl')}${t('start')}${full ? '' : ` <span class="cnt">${picks.length}/6</span>`}</button>`)}
  </main>`;
}

function sbData(kind) {
  if (kind === 'teams') return { name: teamName, sc: i => G.teams[i].score, turn: G.turn };
  if (kind === 'top') return { name: topName, sc: i => TP.scores[i], turn: TP.over ? -1 : TP.turn };
  return { name: wName, sc: i => WD.scores[i], turn: WD.turn };
}
function scoreboard(kind) {
  const isT = kind === 'teams', D = sbData(kind), turn = D.turn;
  const card = i => {
    const nm = esc(D.name(i)), sc = D.sc(i);
    let st = '';
    if (isT && G.life) {
      const u = G.teams[i].used;
      st = `<span class="st">${[['call', 'phone'], ['two', 'two'], ['dbl', 'x2']].map(([k, ic]) => `<span class="lf ${u[k] ? 'used' : ''}" role="img" aria-label="${t('life_' + k)}${u[k] ? ' — ' + t('used') : ''}" title="${t('life_' + k)}${u[k] ? ' — ' + t('used') : ''}">${ico(ic)}</span>`).join('')}</span>`;
    }
    if (kind === 'top') {
      const lv = Math.max(0, TP.lives[i]);
      st = `<span class="st" role="img" aria-label="${lv} / ${TP.maxLives}">${Array.from({ length: TP.maxLives }, (_, k) => `<span class="hrt ${k < lv ? '' : 'lost'}">${ico('heart')}</span>`).join('')}</span>`;
    }
    return `<div class="team t${i + 1} ${turn === i ? 'on' : ''}">
      <div class="tm-top"><span class="tm-n">${nm}</span>${turn === i ? `<span class="tag">${t('yourTurn')}</span>` : ''}</div>
      <button class="tm-sc" data-a="adjOpen" data-k="${kind}" data-t="${i}" aria-label="${t('editScore')} — ${nm}: ${sc}" title="${t('editScore')}"><b>${sc}</b>${ico('edit')}</button>
      ${st}</div>`;
  };
  return `<div class="tgrid">${card(0)}${card(1)}</div>`;
}

function viewBoard() {
  if (!G) return viewHub();
  const total = G.cats.length * 6, done = G.cats.reduce((s, id) => s + G.tiles[id].filter(x => x.done).length, 0);
  return `<main class="wrap">
    <div class="sb">${scoreboard('teams')}
      <div class="prog"><span>${fmt(t('qDone'), { d: done, m: total })}</span><span class="bar"><i style="width:${(done / total * 100).toFixed(1)}%"></i></span></div></div>
    <section class="board">${G.cats.map(id => {
      const c = catById(id); if (!c) return '';
      return `<article class="cat"><header class="cat-h"><span class="ci" aria-hidden="true">${c.icon}</span><h2 class="cn">${esc(L(c))}</h2></header>
        <div class="tiles">${G.tiles[id].map((x, i) => x.done
          ? `<div class="tile done ${x.w >= 0 ? 'w' + (x.w + 1) : ''}">${x.w >= 0 ? '<bdi dir="ltr">+' + x.pts + '</bdi>' : ico('close')}</div>`
          : `<button class="tile l${x.lvl}" data-a="tile" data-cat="${id}" data-i="${i}" aria-label="${esc(L(c))} ${PTS[x.lvl]} — ${t('heat' + x.lvl)}">${PTS[x.lvl]}</button>`).join('')}</div></article>`;
    }).join('')}</section>
    <div class="board-foot"><button class="btn sec sm" data-a="endAsk">${ico('flag')}${t('endGame')}</button></div>
  </main>`;
}

function viewQuestion() {
  const tile = G.tiles[Q.cat][Q.idx], c = catById(Q.cat), q = c.q[tile.qi], pts = PTS[tile.lvl];
  const asking = Q.phase === 'ask', active = Q.stealing ? 1 - G.turn : G.turn, total = Q.stealing ? Q.stealT : Q.total;
  const u = G.teams[G.turn].used, showLives = G.life && asking && !Q.stealing;
  let turn = '';
  if (asking) {
    const label = Q.over ? t('timeUp') : Q.stealing ? fmt(t('steal'), { team: esc(teamName(1 - G.turn)) }) : fmt(t('turnOf'), { team: esc(teamName(G.turn)) });
    const sub = Q.over ? t('overSub') : Q.stealing ? t('stealSub') : '';
    const ring = G.timer ? `<div class="timer ${Q.timeLeft <= 5 ? 'low' : ''}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" class="trk"/><circle id="tbar" cx="50" cy="50" r="44" class="tb" style="stroke-dasharray:${RING};stroke-dashoffset:${RING * (1 - Math.max(0, Q.timeLeft) / total)}"/></svg><span id="tnum" role="timer">${Math.max(0, Q.timeLeft)}</span></div>` : '';
    const who = Q.over ? '' : memberOf(G.teams.map(x => x.members), G.teams.map(x => x.mi), active);
    const sub2 = sub || (who ? fmt(t('upNow'), { name: esc(who) }) : '');
    turn = `<div class="turn t${(Q.over ? G.turn : active) + 1}">${ring}<div class="turn-t"><b>${label}</b>${sub2 ? `<span>${sub2}</span>` : ''}</div></div>`;
  }
  const mods = showLives ? '' : [
    Q.multTeam !== null ? `<span class="qc dbl">${ico('x2')}${fmt(t('dblFor'), { team: esc(teamName(Q.multTeam)) })}</span>` : '',
    Q.twoOn ? `<span class="qc">${ico('two')}${t('on_two')}</span>` : '',
    Q.callOn ? `<span class="qc">${ico('phone')}${G.timer ? t('on_call') : t('life_call')}</span>` : ''
  ].join('');
  const lls = showLives ? `<div class="lls">${[['call', 'phone', G.timer ? 'callSub' : ''], ['two', 'two', 'twoSub'], ['dbl', 'x2', 'dblSub']].map(([k, ic, sb]) => {
    const on = k === 'dbl' ? Q.mult === 2 : Q[k + 'On'];
    return `<button class="ll ${on ? 'on' : ''}" data-a="life" data-k="${k}" ${u[k] ? 'disabled' : ''} aria-pressed="${!!on}">${ico(ic)}<span>${t('life_' + k)}</span><small>${on ? t('active') : u[k] ? t('used') : sb ? t(sb) : ''}</small></button>`;
  }).join('')}</div>` : '';
  const aw = i => `<button class="btn lg t${i + 1} aw" data-a="award" data-w="${i}"><span>${esc(teamName(i))}</span><small dir="ltr">+${pts * (Q.multTeam === i ? 2 : 1)}</small></button>`;
  return `<div class="qv" role="dialog" aria-modal="true" aria-label="${esc(L(c))} ${pts}"><div class="qv-in">
    <div class="qtop">
      <div class="qchips"><span class="qc">${c.icon} ${esc(L(c))}</span><span class="qc pts l${tile.lvl}">${pts}</span>${mods}</div>
      <button class="ib" data-a="qclose" aria-label="${t('backBoard')}" title="${t('backBoard')}">${ico('close')}</button>
    </div>
    ${turn}
    <div class="qbody">
      ${c.prompt ? `<p class="qprompt">${esc(L(c.prompt))}</p>` : ''}
      ${qText(q) ? `<h2 class="qtext ${c.big ? 'big' : ''}">${esc(qText(q))}</h2>` : ''}
      ${visualFor(q)}
      ${asking ? '' : `<div class="ans" aria-live="polite"><span>${t('answer')}</span><b>${esc(aText(q))}</b></div>`}
    </div>
    <div class="qact">${asking
      ? `${lls}<button class="btn lg block" data-a="reveal">${ico('eye')}${t('reveal')}</button>`
      : `<p class="who">${t('whoGot')}</p><div class="award">${aw(0)}<button class="btn sec lg nob" data-a="award" data-w="-1">${t('nobody')}</button>${aw(1)}</div>`}
    </div>
  </div></div>`;
}

function endView(nameFn, scores, again) {
  const [a, b] = scores, w = a === b ? -1 : (a > b ? 0 : 1), mx = Math.max(a, b, 1);
  return `<main class="wrap narrow end">
    ${w < 0 ? `<div class="bigic">${ico('users')}</div>` : trophy()}
    <h1 class="title">${w < 0 ? t('tie') : fmt(t('winner'), { team: esc(nameFn(w)) })}</h1>
    ${w >= 0 ? `<p class="sub">${fmt(t('byPts'), { n: Math.abs(a - b) })}</p>` : ''}
    <div class="final">${[0, 1].map(i => `<div class="fs t${i + 1} ${w === i ? 'win' : ''}"><span class="fs-n">${esc(nameFn(i))}</span><b>${scores[i]}</b><span class="fs-bar"><i style="width:${(Math.max(0, scores[i]) / mx * 100).toFixed(1)}%"></i></span></div>`).join('')}</div>
    <div class="sadu" aria-hidden="true"></div>
    <div class="acts"><button class="btn lg" data-a="${again}">${ico('refresh')}${t('rematch')}</button><button class="btn sec lg" data-a="hub">${ico('grid')}${t('allGames')}</button></div>
  </main>${w >= 0 ? confetti() : ''}`;
}
const viewEnd = () => (G ? endView(teamName, [G.teams[0].score, G.teams[1].score], 'rematch') : viewHub());
const viewTopEnd = () => (TP ? endView(topName, TP.scores, 'tpAgain') : viewHub());

function viewImpSetup() {
  const n = roster.length, mode = impCfg.mode;
  if (n < 6) impCfg.imps = 1;
  return `<main class="wrap narrow">
    <div class="ph"><h1 class="title">${t('imp')}</h1><p class="sub">${t('sub_imp')}</p></div>
    ${rosterBlock(3, 15)}
    <section class="card"><h2 class="ch">${t('wordCats')}</h2><p class="hint">${t('wordsHint')}</p>
      <div class="chips"><button class="chip ${impCfg.cats.length ? '' : 'on'}" data-a="impAll" aria-pressed="${!impCfg.cats.length}">${ico('spark')}${t('all')}</button>${IMP.map(c => {
        const on = impCfg.cats.includes(c.id);
        return `<button class="chip ${on ? 'on' : ''}" data-a="impCat" data-id="${c.id}" aria-pressed="${on}">${c.icon} ${esc(L(c))}</button>`;
      }).join('')}</div>
    </section>
    <section class="card"><h2 class="ch">${t('mode')}</h2>
      <div class="mpick">
        <button class="mp ${mode === 'classic' ? 'on' : ''}" data-a="impMode" data-v="classic" aria-pressed="${mode === 'classic'}"><b>${ico('mask')}${t('classic')}</b><span>${t('classicD')}</span></button>
        <button class="mp ${mode === 'under' ? 'on' : ''}" data-a="impMode" data-v="under" aria-pressed="${mode === 'under'}"><b>${ico('swap')}${t('under')}</b><span>${t('underD')}</span></button>
      </div>
      ${mode === 'classic' ? `<div class="row"><span class="lbl">${t('hint')}</span><button class="switch ${impCfg.hint ? 'on' : ''}" data-a="impHint" role="switch" aria-checked="${!!impCfg.hint}" aria-label="${t('hint')}"><i></i></button></div>` : ''}
      <div class="row"><span class="lbl">${t('impCount')}${n < 6 ? `<small>${t('twoNeeds')}</small>` : ''}</span>
        ${seg(t('impCount'), [1, 2].map(v => `<button class="${impCfg.imps === v ? 'on' : ''}" data-a="impImps" data-v="${v}" ${v === 2 && n < 6 ? 'disabled' : ''} aria-pressed="${impCfg.imps === v}">${v}</button>`))}</div>
      <div class="row"><span class="lbl">${t('rounds')}</span>${stepper('impR', impCfg.rounds, 1, 5)}</div>
    </section>
    ${dock(`<button class="btn lg block" data-a="impStart" ${n >= 3 ? '' : 'disabled'}>${ico('play', 'flip pl')}${t('start')}</button>`)}
  </main>`;
}

function viewImp() {
  if (!IM) return viewImpSetup();
  const n = IM.names.length, catObj = IMP.find(c => c.id === IM.cat), catLabel = esc(L(catObj));
  if (IM.phase === 'pass') {
    const name = esc(IM.names[IM.i]);
    const dots = `<div class="dots" aria-label="${IM.i + 1} / ${n}">${IM.names.map((_, i) => `<i class="${i < IM.i ? 'd' : i === IM.i ? 'c' : ''}"></i>`).join('')}</div>`;
    if (!IM.shown) {
      return `<main class="wrap narrow center">${dots}
        <p class="sub" style="margin-top:20px">${t('passTo')}</p>
        <h1 class="huge">${name}</h1>
        <p class="note">${ico('eyeoff')}${t('noPeek')}</p>
        ${dock(`<button class="btn lg block" data-a="impShow">${ico('eye')}${fmt(t('iAm'), { name })}</button>`)}
      </main>`;
    }
    const isImp = IM.imps.includes(IM.i);
    const card = (IM.mode === 'classic' && isImp)
      ? `<div class="secret imp"><div class="s-ico">${ico('mask')}</div><div class="s-word">${t('youImp')}</div>
          ${IM.hint ? `<div class="s-cat">${t('category')}: <b>${catLabel}</b></div>` : ''}<p>${t('impTip')}</p></div>`
      : `<div class="secret"><div class="s-cat">${t('category')}: <b>${catLabel}</b></div><div class="s-cat">${t('yourWord')}</div>
          <div class="s-word">${esc(W(isImp ? IM.alt : IM.main))}</div></div>`;
    return `<main class="wrap narrow center">${dots}<h1 class="title" style="font-size:30px">${name}</h1>${card}
      ${dock(`<button class="btn lg block" data-a="impNext">${ico('eyeoff')}${IM.i < n - 1 ? t('hidePass') : t('allSeen')}</button>`)}</main>`;
  }
  if (IM.phase === 'rounds') {
    const start = (IM.starter + IM.round - 1) % n, order = Array.from({ length: n }, (_, k) => (start + k) % n), last = IM.round >= IM.rounds;
    return `<main class="wrap narrow center">
      <div class="dots" aria-hidden="true">${Array.from({ length: IM.rounds }, (_, i) => `<i class="${i < IM.round - 1 ? 'd' : i === IM.round - 1 ? 'c' : ''}"></i>`).join('')}</div>
      <h1 class="rbadge">${fmt(t('roundX'), { n: IM.round, m: IM.rounds })}</h1>
      <p class="sub">${t('roundTip')}</p>
      <ol class="order">${order.map((p, k) => `<li class="${k === 0 ? 'first' : ''}"><span class="num">${k + 1}</span>${esc(IM.names[p])}${k === 0 ? `<small>${t('firstSays')}</small>` : ''}</li>`).join('')}</ol>
      ${dock(`<button class="btn lg block" data-a="impRound">${last ? ico('vote') + t('toVote') : t('nextRound') + ico('chev', 'flip')}</button>
        ${last ? '' : `<button class="btn sec block" data-a="impSkip">${t('skipVote')}</button>`}`)}
    </main>`;
  }
  if (IM.phase === 'vote') {
    const k = IM.imps.length;
    return `<main class="wrap narrow center">
      <h1 class="title">${t('voteTitle')}</h1>
      <p class="sub">${t('voteTip')}${k > 1 ? ' — ' + fmt(t('pickK'), { k }) : ''}</p>
      <div class="votes">${IM.names.map((nm, i) => `<button class="vote ${IM.votes.includes(i) ? 'on' : ''}" data-a="impVote" data-i="${i}" aria-pressed="${IM.votes.includes(i)}">${esc(nm)}</button>`).join('')}</div>
      ${dock(`<button class="btn lg block" data-a="impConfirm" ${IM.votes.length === k ? '' : 'disabled'}>${ico('eye')}${t('confirmVote')}</button>`)}
    </main>`;
  }
  const impNames = IM.imps.map(i => esc(IM.names[i])).join(' + ');
  const who = `<p class="sub">${IM.imps.length > 1 ? t('impsWere') : t('impWas')}: <b style="color:var(--ink)">${impNames}</b></p>`;
  if (IM.phase === 'guess') {
    return `<main class="wrap narrow center">
      <div class="bigic ok">${ico('check')}</div>
      <h1 class="title">${t('caught')}</h1>${who}
      <div class="card" style="width:100%"><p class="m-p">${t('lastChance')}</p></div>
      ${dock(`<div class="award"><button class="btn lg t2" data-a="impGuess" data-v="1">${ico('check')}${t('guessed')}</button><button class="btn lg t1" data-a="impGuess" data-v="0">${ico('close')}${t('missed')}</button></div>`)}
    </main>${confetti()}`;
  }
  const r = IM.result, title = !r.caught ? t('escaped') : r.guessed ? t('stoleIt') : t('caught');
  const ranked = IM.names.map((nm, i) => ({ nm, i, s: IM.scores[i] })).sort((a, b) => b.s - a.s);
  return `<main class="wrap narrow center">
    <div class="bigic ${!r.caught ? 'red' : r.guessed ? '' : 'ok'}">${ico(!r.caught ? 'mask' : r.guessed ? 'spark' : 'check')}</div>
    <h1 class="title">${title}</h1>${who}
    <section class="card res">
      <div class="words"><div><small>${t('theWord')}</small><b>${esc(W(IM.main))}</b></div>${IM.mode === 'under' ? `<div><small>${t('impWord')}</small><b>${esc(W(IM.alt))}</b></div>` : ''}</div>
      <h2 class="ch">${t('scores')}</h2>
      <ol class="blist">${ranked.map(x => `<li class="${IM.imps.includes(x.i) ? 'imp' : ''}"><span>${esc(x.nm)}${IM.imps.includes(x.i) ? ico('mask') + `<span class="sr">${t('impIs')}</span>` : ''}</span><b>${x.s}</b></li>`).join('')}</ol>
    </section>
    <div class="acts">
      <button class="btn lg" data-a="impStart">${ico('refresh')}${t('nextWord')}</button>
      <button class="btn sec lg" data-a="impEdit">${ico('users')}${t('editPlayers')}</button>
    </div>
    <button class="lnk" data-a="impResetScores">${ico('trash')}${t('resetScores')}</button>
  </main>${r.caught && !r.guessed ? confetti() : ''}`;
}

function viewModal() {
  if (!modal) return '';
  const shell = (title, body) => `<div class="mbg" data-a="closeModal"><div class="modal" data-a="noop" role="dialog" aria-modal="true" aria-labelledby="mt">
    <div class="m-h"><h2 id="mt" class="m-t">${title}</h2><button class="ib" data-a="closeModal" aria-label="${t('close')}">${ico('close')}</button></div>${body}</div></div>`;
  if (modal.kind === 'how') {
    const g = gById(modal.mode);
    return shell(gInfo(g).name,
      `<ol class="steps">${t(HOWK[g.id]).map(x => `<li><span>${x}</span></li>`).join('')}</ol>
       <button class="btn lg block" data-a="closeModal">${t('gotIt')}</button>`);
  }
  if (modal.kind === 'adj') {
    const k = modal.k, i = modal.t, step = k === 'teams' ? 100 : 1;
    if (k === 'teams' ? !G : k === 'top' ? !TP : !WD) return '';
    const D = sbData(k), sc = D.sc(i);
    return shell(fmt(t('adjTitle'), { team: esc(D.name(i)) }),
      `<div class="adj"><button class="btn sec lg" data-a="adj" data-v="${-step}"><bdi dir="ltr">−${step}</bdi></button><b class="adj-n" aria-live="polite">${sc}</b><button class="btn sec lg" data-a="adj" data-v="${step}"><bdi dir="ltr">+${step}</bdi></button></div>
       <p class="hint">${ico('help')}${t('adjHint')}</p>
       <button class="btn lg block" data-a="closeModal">${t('done')}</button>`);
  }
  return `<div class="mbg" data-a="closeModal"><div class="modal" data-a="noop" role="alertdialog" aria-modal="true">
    <p class="m-p">${modal.text}</p>
    <div class="award"><button class="btn lg" data-a="${modal.yes}">${t('yes')}</button><button class="btn sec lg" data-a="closeModal">${t('no')}</button></div></div></div>`;
}

function viewTopSetup() {
  return `<main class="wrap narrow">
    <div class="ph"><h1 class="title">${t('top')}</h1><p class="sub">${t('sub_top')}</p></div>
    ${teamBlock(0)}
    <section class="card"><h2 class="ch">${t('settingsH')}</h2>
      <div class="row"><span class="lbl">${ico('list')}${t('listsN')}</span>
        ${seg(t('listsN'), [3, 5, 8].map(v => `<button class="${topCfg.lists === v ? 'on' : ''}" data-a="tpCfg" data-k="lists" data-v="${v}" aria-pressed="${topCfg.lists === v}">${v}</button>`))}</div>
      <div class="row"><span class="lbl">${ico('heart')}${t('livesN')}</span>
        ${seg(t('livesN'), [2, 3, 5].map(v => `<button class="${topCfg.lives === v ? 'on' : ''}" data-a="tpCfg" data-k="lives" data-v="${v}" aria-pressed="${topCfg.lives === v}">${v}</button>`))}</div>
      <p class="hint">${ico('help')}${t('pointsHint')}</p>
    </section>
    ${dock(`<button class="btn lg block" data-a="tpStart">${ico('play', 'flip pl')}${t('start')}</button>`)}
  </main>`;
}

function viewTop() {
  if (!TP) return viewTopSetup();
  const L0 = topList(), items = L0.items, nm = i => esc(topName(i)), m = TP.msg, lastList = TP.li >= TP.lists.length - 1;
  let msg = '';
  if (TP.over) msg = `<p class="msg hit">${ico('check')}${t('listOver')}</p>`;
  else if (m) {
    if (m.k === 'hit') msg = `<p class="msg hit">${ico('check')}${fmt(t('hit'), { name: esc(itemName(items[m.i])), pts: m.pts })}</p>`;
    else if (m.k === 'miss') msg = `<p class="msg miss">${ico('close')}${fmt(t('miss'), { g: esc(m.g) })}</p>`;
    else if (m.k === 'pass') msg = `<p class="msg miss">${ico('heart')}${t('dontKnow')}</p>`;
    else if (m.k === 'dup') msg = `<p class="msg">${ico('undo')}${fmt(t('dup'), { name: esc(itemName(items[m.i])) })}</p>`;
    else if (m.k === 'ambig') msg = `<p class="msg">${ico('help')}${t('ambig')}</p>`;
  }
  const rows = Math.ceil(items.length / 2);
  const list = items.map((it, i) => {
    const f = TP.found[i], isNew = m && m.k === 'hit' && m.i === i && !m.shown;
    const cls = (f !== undefined ? 'f' + (f + 1) : TP.over ? 'rev' : 'hid') + (isNew ? ' new' : '');
    const label = f !== undefined || TP.over ? esc(itemName(it)) : `<span class="phd" style="--w:${38 + ((i * 37) % 45)}%" aria-label="?"></span>`;
    return `<li class="ti ${cls}"><span class="rk">${i + 1}</span><span class="nm">${label}</span>${f !== undefined ? `<span class="pt"><bdi dir="ltr">+${i + 1}</bdi></span>` : ''}</li>`;
  }).join('');
  return `<main class="wrap">
    <div class="sb">${scoreboard('top')}
      <div class="prog"><span>${fmt(t('listProg'), { n: TP.li + 1, m: TP.lists.length })}</span><span class="bar"><i style="width:${((TP.li + (TP.over ? 1 : 0)) / TP.lists.length * 100).toFixed(1)}%"></i></span></div></div>
    <div class="tp-grid">
      <section class="card tp-q">
        <div class="tp-h"><span class="tp-ic" aria-hidden="true">${L0.icon}</span><h1 class="tp-title">${esc(L(L0))}</h1>${L0.note ? `<p class="tp-note">${esc(L(L0.note))}</p>` : ''}</div>
        <div aria-live="polite">${msg}</div>
        ${TP.over
          ? `<button class="btn lg block" data-a="tpNext">${lastList ? ico('trophy') + t('finalRes') : t('nextList') + ico('chev', 'flip')}</button>`
          : `<p class="turnsay t${TP.turn + 1}">${fmt(t('saysTurn'), { team: nm(TP.turn) })}${memberOf(TP.members, TP.mi, TP.turn) ? `<small>${fmt(t('upNow'), { name: esc(memberOf(TP.members, TP.mi, TP.turn)) })}</small>` : ''}</p>
             <form class="guess" id="tpForm" autocomplete="off">
               <input class="fld" id="tpIn" type="text" placeholder="${t('guessPh')}" aria-label="${t('guessPh')}" enterkeyhint="send" maxlength="60" autocomplete="off" autocapitalize="off" spellcheck="false" style="--tc:var(--t${TP.turn + 1})">
               <button class="btn lg t${TP.turn + 1}" type="submit">${ico('check')}${t('submit')}</button>
               <button class="btn sec lg" type="button" data-a="tpPass">${t('dontKnow')}</button>
             </form>`}
        ${TP.hist.length || !TP.over ? `<div class="tp-tools">
          ${TP.hist.length ? `<button class="btn sec sm" data-a="tpUndo">${ico('undo')}${t('undo')}</button>` : ''}
          ${TP.over ? '' : `<button class="btn sec sm" data-a="tpReveal">${ico('eye')}${t('revealList')}</button>`}</div>` : ''}
        ${!Object.keys(TP.found).length && !TP.over ? `<p class="hint">${ico('help')}${t('pointsHint')}</p>` : ''}
      </section>
      <ol class="tlist" style="grid-template-rows:repeat(${rows},auto)">${list}</ol>
    </div>
  </main>${TP.over && !TP.confettiDone ? confetti() : ''}`;
}

function confetti() {
  const cols = ['#e0412f', '#f5a524', '#fbefdc', '#33c3b0', '#ff6b4a', '#f8d27a'];
  return `<div class="confetti" aria-hidden="true">${Array.from({ length: 70 }, () =>
    `<i style="left:${(Math.random() * 100).toFixed(1)}%;background:${cols[Math.floor(Math.random() * cols.length)]};animation-delay:${(Math.random() * 0.9).toFixed(2)}s;animation-duration:${(2.4 + Math.random() * 2).toFixed(2)}s"></i>`).join('')}</div>`;
}

function render() {
  const root = document.documentElement;
  root.lang = lang; root.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.title = lang === 'ar' ? 'ولّعها' : "Walli'ha";
  if (introTimer && screen !== 'intro') { clearTimeout(introTimer); introTimer = null; }
  let body;
  switch (screen) {
    case 'intro': body = viewIntro(); break;
    case 'game': body = viewGame(); break;
    case 'teamSetup': body = viewTeamSetup(); break;
    case 'board': body = viewBoard(); break;
    case 'end': body = viewEnd(); break;
    case 'impSetup': body = viewImpSetup(); break;
    case 'imp': body = viewImp(); break;
    case 'topSetup': body = viewTopSetup(); break;
    case 'top': body = viewTop(); break;
    case 'topEnd': body = viewTopEnd(); break;
    case 'wordSetup': body = viewWordSetup(); break;
    case 'word': body = WD && WD.done ? endView(wName, WD.scores, 'wAgain') : viewWord(); break;
    case 'buzzSetup': body = viewBuzzSetup(); break;
    case 'buzz': body = BZ && BZ.done ? endView(bName, BZ.scores, 'bzAgain') : viewBuzz(); break;
    case 'letSetup': body = viewLetSetup(); break;
    case 'let': body = LT && LT.done ? rankView(LT.names.map((n, i) => ({ n, v: LT.scores[i] })), v => v, 'ltAgain') : viewLet(); break;
    case 'likeSetup': body = viewLikeSetup(); break;
    case 'like': body = LK && LK.done ? rankView(LK.names.map((n, i) => ({ n, v: LK.titles[i].length, sub: LK.titles[i].slice(0, 2).map(likeText).map(esc).join(' • ') })), v => fmt(t('titlesN'), { n: v }), 'lkAgain') : viewLike(); break;
    default: screen = 'hub'; body = viewHub();
  }
  const bare = screen === 'intro' || screen === 'buzz' && BZ && !BZ.done;
  $app.innerHTML = (bare ? '' : topbar()) + body + (Q && G && screen === 'board' ? viewQuestion() : '') + viewModal();
  document.body.style.overflow = (Q || modal) ? 'hidden' : '';
  document.body.classList.toggle('is-buzz', screen === 'buzz' && !!BZ && !BZ.done);
  if (screen === 'top' && TP && TP.over) TP.confettiDone = true;
  if (screen === 'top' && TP && TP.msg) TP.msg.shown = true;
  [['w_imp', IM], ['w_word', WD], ['w_buzz', BZ], ['w_let', LT], ['w_like', LK]].forEach(([k, v]) => (v ? LS.set(k, v) : LS.del(k)));
  if (refocus) { refocus = false; const inp = document.getElementById('tpIn'); if (inp) try { inp.focus({ preventScroll: true }); } catch (e) {} }
  if (refocusId) { const inp = document.getElementById(refocusId); refocusId = ''; if (inp) try { inp.focus({ preventScroll: true }); } catch (e) {} }
  if (screen === 'intro' && !introFull && !introTimer) introTimer = setTimeout(() => { introTimer = null; if (screen === 'intro') actions.introDone(); }, 1700);
}

/* ---------- actions ---------- */
const confirmThen = (text, yes) => { modal = { kind: 'confirm', text, yes }; render(); };
const setCur = id => { curGame = id; LS.set('w_curgame', id); };
const FINISH = {
  buzz: () => { BZ.done = true; },
  let: () => { stopL(); LT.done = true; },
  like: () => { LK.done = true; }
};
const actions = {
  noop() {},
  home() { go('hub'); },
  hub() { go('hub'); },
  introDone() { LS.set('w_intro', true); introFull = false; go('hub'); },
  hubF(d) { hubFilter = d.v; render(); },
  game(d) { setCur(d.id); go('game'); },
  setup(d) { setCur(d.id); go(SETUP[d.id] || 'hub'); },
  back() { go(screen === 'game' ? 'hub' : 'game'); },
  go(d) {
    const need = { board: G, top: TP, imp: IM, word: WD, buzz: BZ, let: LT, like: LK };
    if (d.to in need && !need[d.to]) return;
    if (d.to === 'word' && WD) setCur(WD.style);
    else if (SCREEN_GAME[d.to]) setCur(SCREEN_GAME[d.to]);
    go(d.to);
  },
  lang() { lang = lang === 'ar' ? 'en' : 'ar'; LS.set('w_lang', lang); render(); },
  sound() { muted = !muted; LS.set('w_muted', muted); render(); if (!muted) sfx.flip(); },
  fs() { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); } catch (e) {} },
  how(d) { modal = { kind: 'how', mode: d.mode }; render(); },
  closeModal() { modal = null; render(); },
  // teams + rosters
  preset(d) { const i = +d.t; teamCfg.names[i] = teamCfg.names[i] === d.v ? '' : d.v; saveTeamCfg(); render(); },
  memDel(d) { teamCfg.members[+d.t].splice(+d.k, 1); saveTeamCfg(); render(); },
  memShuffle() {
    const all = shuffle(teamCfg.members[0].concat(teamCfg.members[1])), h = Math.ceil(all.length / 2);
    teamCfg.members = [all.slice(0, h), all.slice(h)]; saveTeamCfg(); sfx.flip(); render();
  },
  cusDel(d) { const L0 = d.c === 'words' ? myWords : myPrompts; L0.splice(+d.k, 1); LS.set(d.c === 'words' ? 'w_mywords' : 'w_myprompts', L0); if (d.c === 'words' && !myWords.length) wordCfg.cats = wordCfg.cats.filter(x => x !== 'mine'); render(); },
  rosDel(d) { roster.splice(+d.k, 1); saveRoster(); render(); },
  // team setup
  timer(d) { teamCfg.timer = +d.v; saveTeamCfg(); render(); },
  lifeT() { teamCfg.life = teamCfg.life === false; saveTeamCfg(); render(); },
  pick(d) {
    const i = teamCfg.picks.indexOf(d.id);
    if (i >= 0) teamCfg.picks.splice(i, 1); else if (teamCfg.picks.length < 6) teamCfg.picks.push(d.id);
    saveTeamCfg(); sfx.tick(); render();
  },
  randPicks() {
    const rest = shuffle(availCats().map(c => c.id).filter(id => !teamCfg.picks.includes(id)));
    while (teamCfg.picks.length < 6 && rest.length) teamCfg.picks.push(rest.pop());
    saveTeamCfg(); sfx.flip(); render();
  },
  clearPicks() { teamCfg.picks = []; saveTeamCfg(); render(); },
  startTeams() { if (teamGameLive()) confirmThen(t('replaceQ'), 'startTeamsNow'); else newTeamGame(); },
  startTeamsNow() { modal = null; newTeamGame(); },
  // board
  tile(d) { openTile(d.cat, +d.i); },
  life(d) { useLife(d.k); },
  reveal() { if (!Q) return; Q.phase = 'answer'; stopTimer(); sfx.flip(); render(); },
  award(d) { if (Q && Q.phase === 'answer') award(+d.w); },
  qclose() { stopTimer(); Q = null; render(); },
  adjOpen(d) { modal = { kind: 'adj', k: ['top', 'word'].includes(d.k) ? d.k : 'teams', t: +d.t }; render(); },
  adj(d) {
    if (!modal || modal.kind !== 'adj') return;
    if (modal.k === 'teams' && G) { G.teams[modal.t].score += +d.v; saveGame(); }
    if (modal.k === 'top' && TP) { TP.scores[modal.t] += +d.v; saveTP(); }
    if (modal.k === 'word' && WD) WD.scores[modal.t] += +d.v;
    render();
  },
  endAsk() { confirmThen(t('endConfirm'), 'endNow'); },
  endNow() { modal = null; if (G) { G.ended = true; saveGame(); } screen = 'end'; sfx.win(); render(); },
  rematch() { G = null; LS.del('w_game'); teamCfg.picks = []; saveTeamCfg(); go('teamSetup'); },
  // imposter setup
  impAll() { impCfg.cats = []; saveImpCfg(); render(); },
  impCat(d) {
    const i = impCfg.cats.indexOf(d.id);
    if (i >= 0) impCfg.cats.splice(i, 1); else impCfg.cats.push(d.id);
    if (impCfg.cats.length === IMP.length) impCfg.cats = [];
    saveImpCfg(); render();
  },
  impMode(d) { impCfg.mode = d.v === 'under' ? 'under' : 'classic'; saveImpCfg(); render(); },
  impHint() { impCfg.hint = !impCfg.hint; saveImpCfg(); render(); },
  impImps(d) { impCfg.imps = +d.v === 2 && roster.length >= 6 ? 2 : 1; saveImpCfg(); render(); },
  impR(d) { impCfg.rounds = Math.max(1, Math.min(5, impCfg.rounds + +d.v)); saveImpCfg(); render(); },
  impStart() { startImp(); },
  impEdit() { IM = null; go('impSetup'); },
  // imposter play
  impShow() { IM.shown = true; sfx.flip(); render(); },
  impNext() { IM.shown = false; IM.i++; if (IM.i >= IM.names.length) IM.phase = 'rounds'; render(); try { window.scrollTo(0, 0); } catch (e) {} },
  impRound() { if (IM.round < IM.rounds) IM.round++; else IM.phase = 'vote'; sfx.flip(); render(); },
  impSkip() { IM.phase = 'vote'; render(); },
  impVote(d) {
    const i = +d.i, k = IM.imps.length, at = IM.votes.indexOf(i);
    if (at >= 0) IM.votes.splice(at, 1);
    else if (k === 1) IM.votes = [i];
    else if (IM.votes.length < k) IM.votes.push(i);
    render();
  },
  impConfirm() {
    if (IM.votes.length !== IM.imps.length) return;
    const caught = IM.imps.every(i => IM.votes.includes(i));
    if (caught && IM.mode === 'classic') { IM.phase = 'guess'; sfx.ok(); render(); }
    else finishImp(caught, false);
  },
  impGuess(d) { finishImp(true, d.v === '1'); },
  impResetScores() { IM.scores = IM.names.map(() => 0); render(); },
  // top 10
  tpCfg(d) { topCfg[d.k] = +d.v; LS.set('w_topcfg', topCfg); render(); },
  tpStart() { if (TP && !TP.done) confirmThen(t('replaceQ'), 'tpStartNow'); else startTop(); },
  tpStartNow() { modal = null; startTop(); },
  tpPass() { topPass(); },
  tpReveal() { if (!TP || TP.over) return; snapTP(); TP.over = true; TP.msg = null; saveTP(); render(); },
  tpUndo() {
    if (!TP || !TP.hist.length) return;
    Object.assign(TP, JSON.parse(TP.hist.pop()));
    TP.confettiDone = false; saveTP(); refocus = !TP.over; render();
  },
  tpNext() {
    if (!TP || !TP.over) return;
    if (TP.li >= TP.lists.length - 1) { TP.done = true; saveTP(); screen = 'topEnd'; sfx.win(); render(); return; }
    TP.li++; TP.found = {}; TP.lives = [TP.maxLives, TP.maxLives]; TP.startTurn = 1 - TP.startTurn; TP.turn = TP.startTurn;
    TP.over = false; TP.msg = null; TP.hist = []; TP.confettiDone = false; saveTP(); go('top');
  },
  tpAgain() { TP = null; LS.del('w_top'); go('topSetup'); },
  // act it out / describe it
  wCfg(d) { wordCfg[d.k] = +d.v; LS.set('w_wordcfg', wordCfg); render(); },
  wSkipT() { wordCfg.skip = !wordCfg.skip; LS.set('w_wordcfg', wordCfg); render(); },
  wAll() { wordCfg.cats = []; LS.set('w_wordcfg', wordCfg); render(); },
  wCat(d) {
    const i = wordCfg.cats.indexOf(d.id);
    if (i >= 0) wordCfg.cats.splice(i, 1); else wordCfg.cats.push(d.id);
    if (wordCfg.cats.length === wordCats().length) wordCfg.cats = [];
    LS.set('w_wordcfg', wordCfg); render();
  },
  wStart() { if (WD && !WD.done) confirmThen(t('replaceQ'), 'wStartNow'); else startWord(); },
  wStartNow() { modal = null; startWord(); },
  wGo() { if (WD && WD.phase === 'pass') wordCount(); },
  wOk() { wordMark(true); },
  wSkip() { if (WD && WD.skip) wordMark(false); },
  wToggle(d) { const x = WD && WD.log[+d.k]; if (x) { x.ok = !x.ok; render(); } },
  wSave() {
    if (!WD || WD.phase !== 'review') return;
    const tm = WD.turn;
    WD.scores[tm] += WD.log.filter(x => x.ok).length;
    WD.mi[tm] = (WD.mi[tm] || 0) + 1; WD.log = [];
    if (WD.turnNo >= WD.turns) { WD.done = true; sfx.win(); render(); try { window.scrollTo(0, 0); } catch (e) {} return; }
    WD.turnNo++; WD.turn = 1 - tm; WD.phase = 'pass'; sfx.flip(); render(); try { window.scrollTo(0, 0); } catch (e) {}
  },
  wAgain() { const st = WD ? WD.style : curGame; WD = null; setCur(st); go('wordSetup'); },
  // buzzer battle
  bzCfg(d) { buzzCfg[d.k] = +d.v; LS.set('w_buzzcfg', buzzCfg); render(); },
  bzStart() { if (BZ && !BZ.done) confirmThen(t('replaceQ'), 'bzStartNow'); else startBuzz(); },
  bzStartNow() { modal = null; startBuzz(); },
  bzRight() { if (!BZ || BZ.phase !== 'buzzed') return; BZ.scores[BZ.who]++; BZ.phase = 'answer'; sfx.ok(); render(); },
  bzWrong() {
    if (!BZ || BZ.phase !== 'buzzed') return;
    BZ.locked[BZ.who] = true; sfx.buzz();
    BZ.phase = BZ.locked[0] && BZ.locked[1] ? 'answer' : 'live'; BZ.who = -1; render();
  },
  bzReveal() { if (!BZ || BZ.phase !== 'live') return; BZ.phase = 'answer'; sfx.flip(); render(); },
  bzNext() {
    if (!BZ || BZ.phase !== 'answer') return;
    if (BZ.i >= BZ.qs.length - 1) { BZ.done = true; sfx.win(); render(); return; }
    BZ.i++; BZ.phase = 'live'; BZ.who = -1; BZ.locked = [false, false]; sfx.flip(); render();
  },
  bzAgain() { BZ = null; go('buzzSetup'); },
  // letters
  ltCat(d) {
    const i = letCfg.cats.indexOf(d.id);
    if (i >= 0) letCfg.cats.splice(i, 1); else letCfg.cats.push(d.id);
    LS.set('w_letcfg', letCfg); render();
  },
  ltCfg(d) { letCfg[d.k] = +d.v; LS.set('w_letcfg', letCfg); render(); },
  ltStart() { if (LT && !LT.done) confirmThen(t('replaceQ'), 'ltStartNow'); else startLet(); },
  ltStartNow() { modal = null; startLet(); },
  ltDraw() { letDraw(); },
  ltGo() { if (LT && LT.phase === 'ready') letStart(); },
  ltStop() { if (LT && LT.phase === 'write') letStop(); },
  ltPts(d) {
    if (!LT || LT.phase !== 'score') return;
    const i = +d.p, max = LT.cats.length * 10;
    LT.rs[i] = Math.max(0, Math.min(max, LT.rs[i] + +d.v)); sfx.tick(); render();
  },
  ltSave() {
    if (!LT || LT.phase !== 'score') return;
    LT.rs.forEach((v, i) => { LT.scores[i] += v; });
    if (LT.round >= LT.rounds) { LT.done = true; sfx.win(); render(); try { window.scrollTo(0, 0); } catch (e) {} return; }
    LT.round++; LT.phase = 'draw'; LT.letter = ''; LT.rs = LT.names.map(() => 0); render(); try { window.scrollTo(0, 0); } catch (e) {}
  },
  ltAgain() { LT = null; go('letSetup'); },
  // most likely to
  lkCfg(d) { likeCfg.n = +d.v; LS.set('w_likecfg', likeCfg); render(); },
  lkStart() { if (LK && !LK.done) confirmThen(t('replaceQ'), 'lkStartNow'); else startLike(); },
  lkStartNow() { modal = null; startLike(); },
  lkPick(d) { if (!LK) return; LK.titles[+d.p].push(LK.prompts[LK.i]); LK.hist.push(+d.p); sfx.ok(); lkAdvance(); },
  lkTie() { if (!LK) return; LK.hist.push(-1); sfx.flip(); lkAdvance(); },
  lkUndo() {
    if (!LK || !LK.hist.length) return;
    const p = LK.hist.pop(); LK.i--; if (p >= 0) LK.titles[p].pop(); render();
  },
  lkAgain() { LK = null; go('likeSetup'); },
  // finish early
  askFinish(d) { modal = { kind: 'confirm', text: t('endConfirm2'), yes: 'finishNow' }; FINISH.cur = d.g; render(); },
  finishNow() {
    modal = null; const f = FINISH[FINISH.cur];
    if (f && ({ buzz: BZ, let: LT, like: LK })[FINISH.cur]) { f(); sfx.win(); }
    render(); try { window.scrollTo(0, 0); } catch (e) {}
  }
};
function lkAdvance() {
  if (LK.i >= LK.prompts.length - 1) { LK.done = true; sfx.win(); }
  else LK.i++;
  render(); try { window.scrollTo(0, 0); } catch (e) {}
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]');
  if (!el || el.disabled) return;
  const f = actions[el.dataset.a];
  if (f) f(el.dataset, e);
});
document.addEventListener('pointerdown', e => {
  const el = e.target.closest('[data-buzz]');
  if (!el || el.disabled) return;
  e.preventDefault(); buzzPress(+el.dataset.buzz);
});
document.addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('[data-buzz]') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); buzzPress(+e.target.dataset.buzz); }
}, true);
document.addEventListener('input', e => {
  const el = e.target;
  if (el.dataset.tn !== undefined) {
    const i = +el.dataset.tn;
    teamCfg.names[i] = el.value; saveTeamCfg();
    document.querySelectorAll(`[data-tnl="${i}"]`).forEach(n => { n.textContent = cfgTeamName(i); });
    const line = document.querySelector('.turnline b');
    if (line && teamCfg.picks.length < 6 && teamCfg.picks.length % 2 === i) line.textContent = cfgTeamName(i);
    document.querySelectorAll(`[data-a="preset"][data-t="${i}"]`).forEach(b => b.classList.toggle('on', b.dataset.v === el.value));
  }
});
document.addEventListener('submit', e => {
  const f = e.target;
  if (!f) return;
  if (f.id === 'tpForm') {
    e.preventDefault();
    const inp = document.getElementById('tpIn');
    if (inp && inp.value.trim()) topGuess(inp.value);
    return;
  }
  if (f.dataset.addt !== undefined) {
    e.preventDefault();
    const i = +f.dataset.addt, inp = f.querySelector('input');
    const r = addName(teamCfg.members[i], inp.value, 10, teamCfg.members[1 - i]);
    if (r === true) { saveTeamCfg(); sfx.tick(); refocusId = 'mi' + i; render(); }
    else if (r === 'dup') { inp.select(); inp.classList.remove('shake'); void inp.offsetWidth; inp.classList.add('shake'); }
    return;
  }
  if (f.dataset.addc !== undefined) {
    e.preventDefault();
    const kind = f.dataset.addc, inp = f.querySelector('input'), L0 = kind === 'words' ? myWords : myPrompts;
    const v = String(inp.value || '').trim().replace(/\s+/g, ' ').replace(/[؟?]+$/, '').slice(0, kind === 'words' ? 30 : 70);
    if (v && !L0.some(x => x.toLowerCase() === v.toLowerCase()) && L0.length < (kind === 'words' ? 60 : 40)) {
      L0.push(v); LS.set(kind === 'words' ? 'w_mywords' : 'w_myprompts', L0); sfx.tick(); refocusId = 'cw-' + kind; render();
    } else if (v) { inp.select(); inp.classList.remove('shake'); void inp.offsetWidth; inp.classList.add('shake'); }
    return;
  }
  if (f.dataset.addr !== undefined) {
    e.preventDefault();
    const inp = f.querySelector('input'), cap = screen === 'letSetup' ? 12 : 15;
    const r = addName(roster, inp.value, cap);
    if (r === true) { saveRoster(); sfx.tick(); refocusId = 'ri'; render(); }
    else if (r === 'dup') { inp.select(); inp.classList.remove('shake'); void inp.offsetWidth; inp.classList.add('shake'); }
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (modal) actions.closeModal(); else if (Q) actions.qclose(); }
  if (Q && !modal && Q.phase === 'ask' && (e.key === ' ' || e.key === 'Enter') && !e.target.closest('button,input')) { e.preventDefault(); actions.reveal(); }
});
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && ['board', 'imp', 'top', 'word', 'buzz', 'let', 'like'].includes(screen)) keepAwake(); });

render();
})();
