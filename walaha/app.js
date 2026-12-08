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
let wakeLock = null;
function keepAwake() { try { if (navigator.wakeLock && !wakeLock) navigator.wakeLock.request('screen').then(w => { wakeLock = w; w.addEventListener('release', () => { wakeLock = null; }); }).catch(() => {}); } catch (e) {} }

/* ---------- state ---------- */
let screen = 'home';
let modal = null;
let G = LS.get('w_game', null);           // team game
let Q = null;                              // open question
let IM = LS.get('w_imp', null);            // imposter round (kept across reloads)
if (IM && (!Array.isArray(IM.names) || !Array.isArray(IM.imps) || !Array.isArray(IM.scores) || !IMP.some(c => c.id === IM.cat))) IM = null;
if (IM) IM.shown = false;
let teamCfg = Object.assign({ names: ['', ''], timer: 60, life: true, picks: [] }, LS.get('w_teamcfg', {}));
let impCfg = Object.assign({ n: 4, names: [], cats: [], mode: 'classic', hint: true, imps: 1, rounds: 3 }, LS.get('w_impcfg', {}));
let used = new Set(LS.get('w_used', []));
let usedWords = LS.get('w_usedwords', []);
const saveGame = () => LS.set('w_game', G);
const saveTeamCfg = () => LS.set('w_teamcfg', teamCfg);
const saveImpCfg = () => LS.set('w_impcfg', impCfg);
const saveUsed = () => LS.set('w_used', Array.from(used));
if (G && (!G.cats || !G.tiles || !G.teams)) G = null;

const teamName = i => (G && G.teams[i].name) || t('team' + (i + 1));
const cfgTeamName = i => teamCfg.names[i] || t('team' + (i + 1));
const allDone = () => G && G.cats.every(id => G.tiles[id].every(x => x.done));

/* ---------- navigation ---------- */
function go(s) { stopTimer(); Q = null; modal = null; screen = s; render(); try { window.scrollTo(0, 0); } catch (e) {} }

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
  const mk = i => ({ name: (teamCfg.names[i] || '').trim(), score: 0, used: { call: false, two: false, dbl: false } });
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
  G.turn = 1 - G.turn;
  Q = null; stopTimer(); saveGame();
  if (allDone()) { screen = 'end'; sfx.win(); }
  render();
}

/* ---------- imposter ---------- */
function startImp() {
  const n = impCfg.n;
  const names = Array.from({ length: n }, (_, i) => (impCfg.names[i] || '').trim() || fmt(t('playerN'), { n: i + 1 }));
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
  TP = { lists, li: 0, names: [(teamCfg.names[0] || '').trim(), (teamCfg.names[1] || '').trim()], scores: [0, 0],
         maxLives: topCfg.lives, lives: [topCfg.lives, topCfg.lives], turn: 0, startTurn: 0, found: {}, over: false, msg: null, hist: [] };
  saveTP(); keepAwake(); go('top');
}
function snapTP() { TP.hist.push(JSON.stringify({ found: TP.found, lives: TP.lives, turn: TP.turn, scores: TP.scores, over: TP.over, msg: TP.msg })); if (TP.hist.length > 30) TP.hist.shift(); }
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
  if (r.kind === 'miss') { TP.lives[tm]--; TP.msg = { k: 'miss', g: String(raw).trim().slice(0, 40), tm }; sfx.buzz(); }
  else { TP.found[r.i] = tm; TP.scores[tm] += r.i + 1; TP.msg = { k: 'hit', i: r.i, pts: r.i + 1, tm }; sfx.ok(); }
  topAdvance();
  if (TP.over) sfx.win();
  refocus = !TP.over; saveTP(); render();
}
function topPass() {
  if (!TP || TP.over) return;
  snapTP(); TP.lives[TP.turn]--; TP.msg = { k: 'pass', tm: TP.turn }; sfx.buzz();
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
  chat2: '<path d="M4 5.5h16v10H9l-5 4z"/><path d="M8.5 10.5h7"/>'
};
const ico = (n, c) => `<svg class="ic${c ? ' ' + c : ''}" viewBox="0 0 24 24" aria-hidden="true">${IC[n] || ''}</svg>`;
const mark = () => `<svg class="mark" viewBox="0 0 24 24" aria-hidden="true"><path fill="#e0412f" d="M12 2.5c.6 3.4 5.5 5.6 5.5 11a5.5 5.5 0 0 1-11 0c0-2.7 1.6-4.6 2.7-6.2.1 2.4 1.1 3.6 2.2 3.9-.6-3-.4-5.9.6-8.7z"/><path fill="#f5a524" d="M12.2 10.6c.4 2 3 3.1 3 6a3.2 3.2 0 0 1-6.4 0c0-1.5.8-2.6 1.5-3.4.2 1.1.7 1.7 1.3 1.9-.2-1.5 0-3 .6-4.5z"/></svg>`;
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
const modeOf = s => ({ teamSetup: 'teams', board: 'teams', end: 'teams', topSetup: 'top', top: 'top', topEnd: 'top', impSetup: 'imp', imp: 'imp' }[s] || '');
const teamGameLive = () => G && !G.ended && !allDone();

/* ---------- views ---------- */
function topbar() {
  const mode = modeOf(screen), fsOK = !!document.fullscreenEnabled;
  return `<header class="top">
    <div class="top-s">${screen !== 'home' ? `<button class="ib" data-a="home" aria-label="${t('home')}" title="${t('home')}">${ico('home')}</button><span class="brand">${mark()}<span>ولّعها</span></span>` : ''}</div>
    <div class="top-s">
      ${mode ? `<button class="ib" data-a="how" data-mode="${mode}" aria-label="${t('howTo')}" title="${t('howTo')}">${ico('help')}</button>` : ''}
      <button class="ib" data-a="sound" aria-label="${t('sound')}" aria-pressed="${!muted}" title="${t('sound')}">${ico(muted ? 'mute' : 'sound')}</button>
      ${fsOK ? `<button class="ib hide-sm" data-a="fs" aria-label="${t('fullscreen')}" title="${t('fullscreen')}">${ico('full')}</button>` : ''}
      <button class="pill" data-a="lang" lang="${lang === 'ar' ? 'en' : 'ar'}" aria-label="${lang === 'ar' ? 'English' : 'عربي'}">${lang === 'ar' ? 'EN' : 'عربي'}</button>
    </div>
  </header>`;
}

function viewHome() {
  const w = IMP.reduce((s, c) => s + c.w.length, 0);
  const q = availCats().reduce((s, c) => s + c.q.length, 0);
  const res = [];
  if (teamGameLive()) {
    const total = G.cats.length * 6, left = G.cats.reduce((s, id) => s + G.tiles[id].filter(x => !x.done).length, 0);
    res.push({ to: 'board', name: t('teams'), sub: fmt(t('resTeams'), { n: left, m: total }) });
  }
  if (TP && !TP.done) res.push({ to: 'top', name: t('top'), sub: fmt(t('resTop'), { n: TP.li + 1, m: TP.lists.length }) });
  if (IM && IM.phase !== 'result') res.push({ to: 'imp', name: t('imp'), sub: fmt(t('resImp'), { n: IM.names.length }) });
  const modes = [
    { k: 'teams', to: 'teamSetup', art: artTeams(), h: t('teams'), d: t('teamsShort'), meta: [['users', t('m_twoTeams')], ['grid', fmt(t('m_cats'), { n: availCats().length })]] },
    { k: 'top', to: 'topSetup', art: artTop(), h: t('top'), d: t('topShort'), meta: [['users', t('m_twoTeams')], ['list', fmt(t('m_lists'), { n: TOP.length })]] },
    { k: 'imp', to: 'impSetup', art: artImp(), h: t('imp'), d: t('impShort'), meta: [['users', t('m_players')], ['chat', fmt(t('m_words'), { n: w })]] }
  ];
  return `<main class="wrap">
    <section class="hero">
      <h1 class="logo">ولّعها</h1>
      <p class="en" lang="en" dir="ltr">Walli'ha · Light it up</p>
      <p class="tagline">${t('tagline')}</p>
      <div class="sadu" aria-hidden="true"></div>
    </section>
    ${res.map(r => `<button class="resume" data-a="go" data-to="${r.to}">
      <span class="rs-ic">${ico('play', 'flip pl')}</span>
      <span class="rs-t"><small>${t('inProgress')}</small><b>${r.name}</b><span>${r.sub}</span></span>
      <span class="rs-go">${t('cont')}${ico('chev', 'flip')}</span></button>`).join('')}
    <section class="modes" aria-label="${t('pickGame')}">${modes.map(m => `
      <article class="mode">
        <button class="mode-main" data-a="go" data-to="${m.to}">
          <span class="mode-art">${m.art}</span>
          <span class="mode-txt"><span class="mode-h">${m.h}</span><span class="mode-d">${m.d}</span></span>
          <span class="mode-go" aria-hidden="true">${ico('play', 'pl')}</span>
        </button>
        <div class="mode-foot">
          <span class="meta">${m.meta.map(([i, s]) => `<span>${ico(i)}${s}</span>`).join('')}</span>
          <button class="lnk" data-a="how" data-mode="${m.k}">${ico('help')}${t('howTo')}</button>
        </div>
      </article>`).join('')}
    </section>
    <footer class="foot">${fmt(t('stats'), { c: availCats().length, q, w, l: TOP.length })}</footer>
  </main>`;
}

const teamInputs = () => `<div class="tins">${[0, 1].map(i => `
  <label class="tin t${i + 1}"><span>${t('team' + (i + 1))}</span>
  <input class="fld" id="tn${i}" data-tn="${i}" value="${esc(teamCfg.names[i])}" placeholder="${t('teamPh' + (i + 1))}" maxlength="22" autocomplete="off"></label>`).join('')}</div>`;
const seg = (label, opts) => `<div class="seg" role="group" aria-label="${label}">${opts.join('')}</div>`;
const stepper = (a, v, min, max) => `<div class="stepper">
  <button class="ib" data-a="${a}" data-v="-1" aria-label="−1" ${v <= min ? 'disabled' : ''}>${ico('minus')}</button>
  <b aria-live="polite">${v}</b>
  <button class="ib" data-a="${a}" data-v="1" aria-label="+1" ${v >= max ? 'disabled' : ''}>${ico('plus')}</button></div>`;
const dock = inner => `<div class="dock"><div class="dock-in">${inner}</div></div>`;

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
    <section class="card"><h2 class="ch">${t('teamsH')}</h2>${teamInputs()}</section>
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

function scoreboard(kind) {
  const isT = kind === 'teams', turn = isT ? G.turn : (TP.over ? -1 : TP.turn);
  const card = i => {
    const nm = esc(isT ? teamName(i) : topName(i)), sc = isT ? G.teams[i].score : TP.scores[i];
    let st = '';
    if (isT && G.life) {
      const u = G.teams[i].used;
      st = `<span class="st">${[['call', 'phone'], ['two', 'two'], ['dbl', 'x2']].map(([k, ic]) => `<span class="lf ${u[k] ? 'used' : ''}" role="img" aria-label="${t('life_' + k)}${u[k] ? ' — ' + t('used') : ''}" title="${t('life_' + k)}${u[k] ? ' — ' + t('used') : ''}">${ico(ic)}</span>`).join('')}</span>`;
    }
    if (!isT) {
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
  if (!G) return viewHome();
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
    turn = `<div class="turn t${(Q.over ? G.turn : active) + 1}">${ring}<div class="turn-t"><b>${label}</b>${sub ? `<span>${sub}</span>` : ''}</div></div>`;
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
    <div class="acts"><button class="btn lg" data-a="${again}">${ico('refresh')}${t('rematch')}</button><button class="btn sec lg" data-a="home">${ico('home')}${t('home')}</button></div>
  </main>${w >= 0 ? confetti() : ''}`;
}
const viewEnd = () => (G ? endView(teamName, [G.teams[0].score, G.teams[1].score], 'rematch') : viewHome());
const viewTopEnd = () => (TP ? endView(topName, TP.scores, 'tpAgain') : viewHome());

function viewImpSetup() {
  const n = impCfg.n, mode = impCfg.mode;
  if (n < 6) impCfg.imps = 1;
  return `<main class="wrap narrow">
    <div class="ph"><h1 class="title">${t('imp')}</h1><p class="sub">${t('sub_imp')}</p></div>
    <section class="card">
      <div class="row"><h2 class="ch">${t('players')}</h2>${stepper('impN', n, 3, 15)}</div>
      <div class="names">${Array.from({ length: n }, (_, i) => `<input class="fld" id="pn${i}" data-pn="${i}" value="${esc(impCfg.names[i] || '')}" placeholder="${fmt(t('playerN'), { n: i + 1 })}" maxlength="18" autocomplete="off" aria-label="${fmt(t('playerN'), { n: i + 1 })}">`).join('')}</div>
    </section>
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
    ${dock(`<button class="btn lg block" data-a="impStart">${ico('play', 'flip pl')}${t('start')}</button>`)}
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
      <button class="btn sec lg" data-a="go" data-to="impSetup">${ico('users')}${t('editPlayers')}</button>
    </div>
    <button class="lnk" data-a="impResetScores">${ico('trash')}${t('resetScores')}</button>
  </main>${r.caught && !r.guessed ? confetti() : ''}`;
}

function viewModal() {
  if (!modal) return '';
  const shell = (title, body) => `<div class="mbg" data-a="closeModal"><div class="modal" data-a="noop" role="dialog" aria-modal="true" aria-labelledby="mt">
    <div class="m-h"><h2 id="mt" class="m-t">${title}</h2><button class="ib" data-a="closeModal" aria-label="${t('close')}">${ico('close')}</button></div>${body}</div></div>`;
  if (modal.kind === 'how') {
    const key = { teams: 'Teams', imp: 'Imp', top: 'Top' }[modal.mode] || 'Teams';
    return shell(t({ teams: 'teams', imp: 'imp', top: 'top' }[modal.mode] || 'teams'),
      `<ol class="steps">${t('how' + key).map(x => `<li><span>${x}</span></li>`).join('')}</ol>
       <button class="btn lg block" data-a="closeModal">${t('gotIt')}</button>`);
  }
  if (modal.kind === 'adj') {
    const isT = modal.k === 'teams', i = modal.t, step = isT ? 100 : 1;
    if (isT ? !G : !TP) return '';
    const sc = isT ? G.teams[i].score : TP.scores[i];
    return shell(fmt(t('adjTitle'), { team: esc(isT ? teamName(i) : topName(i)) }),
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
    <section class="card"><h2 class="ch">${t('teamsH')}</h2>${teamInputs()}</section>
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
          : `<p class="turnsay t${TP.turn + 1}">${fmt(t('saysTurn'), { team: nm(TP.turn) })}</p>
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
  let body;
  switch (screen) {
    case 'teamSetup': body = viewTeamSetup(); break;
    case 'board': body = viewBoard(); break;
    case 'end': body = viewEnd(); break;
    case 'impSetup': body = viewImpSetup(); break;
    case 'imp': body = viewImp(); break;
    case 'topSetup': body = viewTopSetup(); break;
    case 'top': body = viewTop(); break;
    case 'topEnd': body = viewTopEnd(); break;
    default: body = viewHome();
  }
  $app.innerHTML = topbar() + body + (Q && G && screen === 'board' ? viewQuestion() : '') + viewModal();
  document.body.style.overflow = (Q || modal) ? 'hidden' : '';
  if (screen === 'top' && TP && TP.over) TP.confettiDone = true;
  if (screen === 'top' && TP && TP.msg) TP.msg.shown = true;
  if (IM) LS.set('w_imp', IM); else LS.del('w_imp');
  if (refocus) { refocus = false; const inp = document.getElementById('tpIn'); if (inp) try { inp.focus({ preventScroll: true }); } catch (e) {} }
}

/* ---------- actions ---------- */
const confirmThen = (text, yes) => { modal = { kind: 'confirm', text, yes }; render(); };
const actions = {
  noop() {},
  home() { go('home'); },
  go(d) { if (d.to === 'board' && !G) return; if (d.to === 'top' && !TP) return; if (d.to === 'imp' && !IM) return; go(d.to); },
  lang() { lang = lang === 'ar' ? 'en' : 'ar'; LS.set('w_lang', lang); render(); },
  sound() { muted = !muted; LS.set('w_muted', muted); render(); if (!muted) sfx.flip(); },
  fs() { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); } catch (e) {} },
  how(d) { modal = { kind: 'how', mode: d.mode }; render(); },
  closeModal() { modal = null; render(); },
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
  adjOpen(d) { modal = { kind: 'adj', k: d.k === 'top' ? 'top' : 'teams', t: +d.t }; render(); },
  adj(d) {
    if (!modal || modal.kind !== 'adj') return;
    if (modal.k === 'teams' && G) { G.teams[modal.t].score += +d.v; saveGame(); }
    if (modal.k === 'top' && TP) { TP.scores[modal.t] += +d.v; saveTP(); }
    render();
  },
  endAsk() { confirmThen(t('endConfirm'), 'endNow'); },
  endNow() { modal = null; if (G) { G.ended = true; saveGame(); } screen = 'end'; sfx.win(); render(); },
  rematch() { G = null; LS.del('w_game'); teamCfg.picks = []; saveTeamCfg(); go('teamSetup'); },
  // imposter setup
  impN(d) { impCfg.n = Math.max(3, Math.min(15, impCfg.n + +d.v)); if (impCfg.n < 6) impCfg.imps = 1; saveImpCfg(); render(); },
  impAll() { impCfg.cats = []; saveImpCfg(); render(); },
  impCat(d) {
    const i = impCfg.cats.indexOf(d.id);
    if (i >= 0) impCfg.cats.splice(i, 1); else impCfg.cats.push(d.id);
    if (impCfg.cats.length === IMP.length) impCfg.cats = [];
    saveImpCfg(); render();
  },
  impMode(d) { impCfg.mode = d.v === 'under' ? 'under' : 'classic'; saveImpCfg(); render(); },
  impHint() { impCfg.hint = !impCfg.hint; saveImpCfg(); render(); },
  impImps(d) { impCfg.imps = +d.v === 2 && impCfg.n >= 6 ? 2 : 1; saveImpCfg(); render(); },
  impR(d) { impCfg.rounds = Math.max(1, Math.min(5, impCfg.rounds + +d.v)); saveImpCfg(); render(); },
  impStart() { startImp(); },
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
  tpAgain() { TP = null; LS.del('w_top'); go('topSetup'); }
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]');
  if (!el || el.disabled) return;
  const f = actions[el.dataset.a];
  if (f) f(el.dataset, e);
});
document.addEventListener('input', e => {
  const el = e.target;
  if (el.dataset.tn !== undefined) {
    const i = +el.dataset.tn;
    teamCfg.names[i] = el.value; saveTeamCfg();
    document.querySelectorAll(`[data-tnl="${i}"]`).forEach(n => { n.textContent = cfgTeamName(i); });
    const line = document.querySelector('.turnline b');
    if (line && teamCfg.picks.length < 6 && teamCfg.picks.length % 2 === i) line.textContent = cfgTeamName(i);
  }
  if (el.dataset.pn !== undefined) { impCfg.names[+el.dataset.pn] = el.value; saveImpCfg(); }
});
document.addEventListener('submit', e => {
  if (e.target && e.target.id === 'tpForm') {
    e.preventDefault();
    const inp = document.getElementById('tpIn');
    if (inp && inp.value.trim()) topGuess(inp.value);
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (modal) actions.closeModal(); else if (Q) actions.qclose(); }
  if (Q && !modal && Q.phase === 'ask' && (e.key === ' ' || e.key === 'Enter') && !e.target.closest('button,input')) { e.preventDefault(); actions.reveal(); }
});
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && (screen === 'board' || screen === 'imp' || screen === 'top')) keepAwake(); });

render();
})();
