/* ولّعها — game catalogue + content for the newer games
 * ------------------------------------------------------------
 * GAMES_INFO: what each game is, shown on its details page.
 *   kind: 'teams' (two teams) or 'players' (everyone for themselves)
 *   min / max: number of people · mins: [shortest, longest] game in minutes (about)
 *   need: 'phone' | 'paper' (pen and paper for each player as well)
 * ACT_WORDS: extra charades-friendly words (actions) [arabic, english]
 * LIKE_PROMPTS: "Who's most likely to…" prompts [arabic, english]
 * LET_CATS: categories for the letters game · LET_LETTERS: letters drawn each round
 * TEAM_PRESETS: ready-made team names
 */
window.GAMES_INFO = [
{ id:'teams', kind:'teams', min:2, max:20, mins:[25,45], need:'phone', isNew:false,
  ar:{ name:'تحدّي الفرق', short:'لوحة من ٣٦ سؤال، ٦ فئات تختارونها، والنقاط حسب الصعوبة.',
    about:'فريقين يتنافسون على لوحة أسئلة. كل فريق يختار ٣ فئات من أكثر من ٤٠ فئة: معلومات، أعلام، خرائط، رياضة، أفلام، إسلاميات وغيرها. كل سؤال نقاطه حسب صعوبته، وعندكم وسائل مساعدة مرة وحدة باللعبة.',
    tips:['خلّوا واحد يمسك الجوال ويقرأ الأسئلة بصوت عالي.','الأسئلة اللي فيها صور (أعلام وخرائط) حلوة على شاشة كبيرة.'] },
  en:{ name:'Team Showdown', short:'A 36-question board, 6 categories you pick, points by difficulty.',
    about:'Two teams battle over a board of questions. Each team picks 3 categories from more than 40: general knowledge, flags, maps, sports, movies, faith and more. Every question is worth points by difficulty, and each team has lifelines to use once per game.',
    tips:['Let one person hold the phone and read the questions out loud.','Picture questions (flags and maps) look great on a big screen.'] } },
{ id:'top', kind:'teams', min:2, max:20, mins:[15,30], need:'phone', isNew:false,
  ar:{ name:'توب 10', short:'خمّنوا القوائم المرتّبة. الجواب النادر نقاطه أعلى.',
    about:'الجهاز يعرض قائمة مرتّبة مخفية، مثل «أكبر ١٠ دول مساحة». الفرق تتناوب على التخمين، وكل جواب صح ياخذ نقاط ترتيبه: الجواب اللي الكل يعرفه بنقطة، والنادر لين ١٠ نقاط. الغلط ينقص قلب.',
    tips:['اللعبة تتحمّل الأخطاء الإملائية البسيطة، وتقبل العربي والإنجليزي.','فكّروا بالأجوبة البعيدة… هي اللي تفوّز.'] },
  en:{ name:'Top 10', short:'Guess the ranked lists. Rarer answers score more.',
    about:'The game hides a ranked list, like "the 10 largest countries by area". Teams take turns guessing, and every right answer scores its rank: the one everyone knows is worth 1 point, the rare one up to 10. A wrong guess costs a heart.',
    tips:['Small typos are fine, and Arabic or English both work.','Go for the less obvious answers: that is where the points are.'] } },
{ id:'imp', kind:'players', min:3, max:15, mins:[5,15], need:'phone', isNew:false,
  ar:{ name:'مين الدخيل؟', short:'الكل يعرف الكلمة السرية إلا واحد… اكشفوه قبل لا يفلت.',
    about:'الجوال يتمرّر على الكل، وكل واحد يشوف كلمته بالسر. الكل عندهم نفس الكلمة إلا الدخيل. بالترتيب، كل واحد يقول كلمة لها علاقة، وبعدين تصوّتون على الدخيل.',
    tips:['لا تكون كلمتك واضحة مرة، ولا بعيدة مرة.','بوضع «متخفّي» الدخيل ما يدري إنه الدخيل!'] },
  en:{ name:'Who\'s the Imposter?', short:'Everyone knows the secret word except one. Catch them before they slip away.',
    about:'The phone goes around and everyone sees their word in secret. All players share the same word except the imposter. In turn, each player says one related word, then everyone votes on who the imposter is.',
    tips:['Don\'t make your word too obvious, or too vague.','In Undercover mode the imposter doesn\'t even know they are the imposter!'] } },
{ id:'act', kind:'teams', min:4, max:20, mins:[15,30], need:'phone', isNew:true,
  ar:{ name:'مثّلها', short:'مثّلوا الكلمة بدون ولا كلمة، وفريقكم يخمّن قبل لا يخلص الوقت.',
    about:'لعبة التمثيل الصامت. واحد من الفريق ياخذ الجوال ويمثّل الكلمات اللي تطلع له بدون كلام ولا أصوات ولا إشارة للحروف، وفريقه يحاول يخمّن أكبر عدد قبل ما يخلص الوقت. الدور يتبادل بين الفريقين وبين اللاعبين.',
    tips:['ابدأ بالحركة الكبيرة، وبعدين التفاصيل.','لو الكلمة صعبة، تخطّوها وكمّلوا.'] },
  en:{ name:'Act It Out', short:'Act out the word without a sound while your team races the clock.',
    about:'Silent charades. One player takes the phone and acts out each word that appears, with no talking, no sounds and no spelling with fingers, while their team shouts guesses before the time runs out. Turns swap between teams and rotate through the players.',
    tips:['Start with the big movement, then add details.','Stuck on a hard one? Skip it and keep going.'] } },
{ id:'desc', kind:'teams', min:4, max:20, mins:[15,30], need:'phone', isNew:true,
  ar:{ name:'وصّفها بدقيقة', short:'وصّفوا الكلمة بدون ما تقولونها. كم كلمة تقدرون بدقيقة؟',
    about:'واحد من الفريق يوصف الكلمة اللي على الشاشة بالكلام، بس ممنوع يقول الكلمة نفسها أو جزء منها أو يترجمها. فريقه يخمّن، وكل كلمة صح نقطة. أكبر عدد بالوقت يفوز.',
    tips:['استخدموا «عكسها» و«مثل» و«مكانها».','الفريق الثاني يراقب: لو قال الكلمة، اضغطوا تخطّي.'] },
  en:{ name:'Describe It', short:'Describe the word without saying it. How many can you get in a minute?',
    about:'One player describes the word on screen out loud, without saying the word itself, part of it, or a translation. Their team guesses, and every correct word is a point. The most words in the time wins.',
    tips:['Use "the opposite of", "like a" and "where you find it".','The other team watches: if the word slips out, tap skip.'] } },
{ id:'buzz', kind:'teams', min:2, max:20, mins:[10,20], need:'phone', isNew:true,
  ar:{ name:'الجرس', short:'سؤال على الطاولة وجرسين. اللي يضغط أول يجاوب!',
    about:'حطّوا الجوال على الطاولة بين الفريقين. كل فريق له زر جرس من جهته. يطلع سؤال، واللي يضغط جرسه أول يجاوب. صح؟ نقطة. غلط؟ الفريق الثاني ياخذ فرصة.',
    tips:['المقدّم يقرأ السؤال ويحكم على الجواب.','الجرس من جهة الفريق الثاني مقلوب عشان يقرونه من مكانهم.'] },
  en:{ name:'Buzzer Battle', short:'One question on the table, two buzzers. First to buzz answers!',
    about:'Put the phone flat on the table between the teams. Each team has a buzzer on its side. A question appears, and whoever buzzes first answers. Right? A point. Wrong? The other team gets a chance.',
    tips:['A host reads the question and judges the answer.','The far team\'s buzzer is upside down so they can read it from their seat.'] } },
{ id:'let', kind:'players', min:2, max:12, mins:[15,30], need:'paper', isNew:true,
  ar:{ name:'إنسان حيوان جماد', short:'حرف واحد، فئات كثيرة، ووقت قليل. اكتبوا قبل «وقف!».',
    about:'اللعبة الكلاسيكية بالورقة والقلم. الجوال يختار حرف، وكل واحد يكتب كلمة تبدأ بهالحرف لكل فئة: اسم، حيوان، نبات، جماد، بلاد وغيرها. أول واحد يخلص يقول «وقف!»، أو يخلص الوقت.',
    tips:['النقاط: ١٠ للجواب اللي ما أحد كتبه، ٥ للجواب المكرر، وصفر للفاضي.','تقدرون تختارون الفئات اللي تبونها.'] },
  en:{ name:'Letters', short:'One letter, lots of categories, little time. Write before "Stop!".',
    about:'The classic pen-and-paper game. The phone draws a letter and everyone writes one word starting with it for each category: name, animal, plant, object, country and more. The first to finish shouts "Stop!", or the time runs out.',
    tips:['Scoring: 10 for an answer nobody else wrote, 5 for a shared one, 0 for blank.','Choose the categories you like.'] } },
{ id:'like', kind:'players', min:3, max:15, mins:[10,20], need:'phone', isNew:true,
  ar:{ name:'مين الأكثر؟', short:'«مين أكثر واحد…؟» عدّوا ٣-٢-١ وكل واحد يأشّر على شخص.',
    about:'يطلع سؤال مثل «مين أكثر واحد يتأخر على المواعيد؟». تعدّون ٣-٢-١ وكل واحد يأشّر على الشخص اللي يناسبه. اللي عليه أكثر أصابع ياخذ اللقب. بالنهاية نشوف مين جمع ألقاب أكثر.',
    tips:['لعبة ضحك مو منافسة… خذوها بروح حلوة.','لو تعادل، اختاروا «تعادل» وكمّلوا.'] },
  en:{ name:'Most Likely To', short:'"Who\'s most likely to…?" Count 3-2-1 and everyone points.',
    about:'A prompt appears, like "Who\'s most likely to be late?". Count 3-2-1 and everyone points at the person who fits best. Whoever gets the most fingers wins that title. At the end, see who collected the most titles.',
    tips:['It is for laughs, not a fight. Keep it friendly.','If it\'s a tie, tap "Tie" and move on.'] } }
];

window.TEAM_PRESETS = {
  ar:['الصقور','النمور','الذيب','البرق','النجوم','الفهود','العاصفة','الشهب','الأبطال','الأساطير'],
  en:['Falcons','Tigers','Wolves','Lightning','Stars','Cheetahs','Storm','Comets','Heroes','Legends']
};

window.ACT_WORDS = [
 ['يسبح','Swimming'],['يقود سيارة','Driving a car'],['يطبخ','Cooking'],['ينام','Sleeping'],['يلعب كورة','Playing football'],
 ['يصوّر سيلفي','Taking a selfie'],['يغسل الصحون','Washing dishes'],['يركب دراجة','Riding a bike'],['يصيد سمك','Fishing'],['يرقص','Dancing'],
 ['يطير طيارة ورق','Flying a kite'],['يكوي ملابس','Ironing clothes'],['يتزلج','Skiing'],['يحلق','Shaving'],['يعزف جيتار','Playing guitar'],
 ['يقص شعر','Cutting hair'],['يرسم','Painting'],['يقرأ جريدة','Reading a newspaper'],['يلعب بلايستيشن','Playing video games'],['يركب خيل','Riding a horse'],
 ['يتسلّق جبل','Climbing a mountain'],['يخبز','Baking'],['يغني','Singing'],['يتمرّن بالنادي','Working out'],['يصب قهوة','Pouring coffee'],
 ['يزرع','Planting'],['يلعب تنس','Playing tennis'],['يرمي صنارة','Casting a fishing line'],['يكتب مسج','Texting'],['يفتح هدية','Opening a gift'],
 ['يبني خيمة','Pitching a tent'],['يجدّف','Rowing a boat'],['يلعب بولينق','Bowling'],['يمشي على حبل','Walking a tightrope'],['ينظّف البيت','Cleaning the house'],
 ['يشوي لحم','Grilling'],['يصلّح سيارة','Fixing a car'],['يطفي حريق','Putting out a fire'],['يركض ماراثون','Running a marathon'],['يغطس','Diving'],
 ['يحلب بقرة','Milking a cow'],['يتكلم بالتلفون','Talking on the phone'],['يلبس شماغ','Putting on a ghutra'],['يركب طيارة','Flying a plane'],['يعطس','Sneezing'],
 ['يحمل شنطة ثقيلة','Carrying a heavy bag'],['يلعب شطرنج','Playing chess'],['يدرّب كلب','Training a dog']
];

window.LIKE_PROMPTS = [
 ['يتأخر على المواعيد','be late to everything'],['ينام بالسيارة أول ما تمشي','fall asleep in the car'],['ينسى جواله بمكان','leave their phone somewhere'],
 ['يصير مشهور','become famous'],['يضحك بوقت غلط','laugh at the wrong moment'],['يطلب أكل أكثر من اللازم','order way too much food'],
 ['يضيع بمكان يعرفه','get lost somewhere they know'],['يرد على المسج بعد يومين','reply to a message two days later'],['يصير مليونير','become a millionaire'],
 ['يبكي بفيلم كرتون','cry at a cartoon'],['يقول «خمس دقايق وأوصل» وهو بالبيت','say "five minutes away" while still at home'],['يسافر بدون تخطيط','travel without a plan'],
 ['يصوّر الأكل قبل لا ياكل','photograph food before eating it'],['ينسى عيد ميلاد أحد','forget someone\'s birthday'],['يكسب بالمسابقات','win a quiz show'],
 ['يقعد على جواله وقت الجمعة','be on their phone during a gathering'],['يبدأ رجيم ويوقفه بنفس اليوم','start a diet and quit the same day'],['يشتري شي ما يحتاجه','buy something they don\'t need'],
 ['يصير رئيس شركة','run a company one day'],['يخاف من حشرة صغيرة','be scared of a tiny bug'],['يعرف كل السوالف قبل الكل','know all the news before everyone'],
 ['يصحى قبل الفجر بدون منبّه','wake up before dawn without an alarm'],['يطبخ أحسن أكلة','cook the best meal'],['يغني بصوت عالي بالسيارة','sing loudly in the car'],
 ['يخسر بالألعاب ويزعل','get upset after losing a game'],['يضيّع مفاتيحه','lose their keys'],['يحجز رحلة بآخر لحظة','book a trip at the last minute'],
 ['يكون أول واحد يوصل','be the first to arrive'],['يقنعك بأي شي','talk you into anything'],['يصير مذيع','become a TV host'],
 ['ينسى ليش دخل الغرفة','forget why they walked into a room'],['يشتري قهوة كل يوم','buy coffee every single day'],['يتابع مسلسل كامل بليلة','binge a whole series in one night'],
 ['يطلع بفكرة مجنونة','come up with a crazy idea'],['يساعد أي أحد يطلب','help anyone who asks'],['يتكلم بدون ما يوقف','talk without stopping'],
 ['يعيش بجزيرة لحاله','live alone on an island'],['يحب الحلويات أكثر','have the biggest sweet tooth'],['يفوز بلعبة حظ','win a game of luck'],
 ['يكتب كتاب','write a book'],['يضحّك الكل','make everyone laugh'],['ينسى اسم أحد بعد ما تعرّف عليه','forget a name right after hearing it'],
 ['يصير رياضي محترف','become a pro athlete'],['يزعل من نكتة','get offended by a joke'],['يلبس نفس الملابس كل يوم','wear the same outfit every day'],
 ['يتحمّس لأي خطة','get excited about any plan'],['يعرف يصلّح أي شي','be able to fix anything'],['ياكل آخر قطعة','eat the last piece'],
 ['يصير مسافر حول العالم','travel the whole world'],['يحفظ أرقام الكل','remember everyone\'s phone number']
];

window.LET_CATS = [
 { id:'name', ar:'اسم', en:'Name', def:true }, { id:'animal', ar:'حيوان', en:'Animal', def:true }, { id:'plant', ar:'نبات', en:'Plant', def:true },
 { id:'thing', ar:'جماد', en:'Object', def:true }, { id:'country', ar:'بلاد', en:'Country', def:true }, { id:'food', ar:'أكلة', en:'Food' },
 { id:'job', ar:'مهنة', en:'Job' }, { id:'city', ar:'مدينة', en:'City' }, { id:'brand', ar:'ماركة', en:'Brand' },
 { id:'color', ar:'لون', en:'Colour' }, { id:'famous', ar:'شخص مشهور', en:'Famous person' }, { id:'body', ar:'جزء من الجسم', en:'Body part' }
];
window.LET_LETTERS = {
  ar:['ا','ب','ت','ج','ح','خ','د','ر','ز','س','ش','ص','ط','ع','ف','ق','ك','ل','م','ن','ه','و','ي'],
  en:['A','B','C','D','E','F','G','H','I','J','K','L','M','N','O','P','R','S','T','U','V','W','Y']
};
