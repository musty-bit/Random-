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

/* ---------- more content (added for replay value) ---------- */
window.ACT_WORDS.push(
 ['يفرّش أسنانه','Brushing teeth'],['يلبس ساعة','Putting on a watch'],['ينفخ بالون','Blowing up a balloon'],['يمشي بالمطر','Walking in the rain'],['يتثاوب','Yawning'],
 ['يلعب بولينج','Bowling a strike'],['يقطع بصل ويبكي','Chopping onions and crying'],['يلعب سلة','Playing basketball'],['يصيد بالصقر','Hunting with a falcon'],['يحلب ناقة','Milking a camel'],
 ['يركب جمل','Riding a camel'],['يشرب شاي حار','Drinking hot tea'],['يأكل آيسكريم','Eating ice cream'],['يأكل شي حار','Eating something spicy'],['يفتح علبة صعبة','Opening a tight jar'],
 ['يمشي على شاطئ حار','Walking on hot sand'],['يبني رجل ثلج','Building a snowman'],['يدفع سيارة خربانة','Pushing a broken-down car'],['يلعب كرة طائرة','Playing volleyball'],['يسوق بالزحمة','Driving in traffic'],
 ['يصفّ سيارة بصعوبة','Parallel parking badly'],['ينتظر المصعد','Waiting for the lift'],['يلحق باص','Running for the bus'],['يركب أفعوانية','Riding a rollercoaster'],['يطير بالمظلة','Skydiving'],
 ['يتصوّر صورة جماعية','Posing for a group photo'],['يرد على مكالمة مهمة','Taking an important call'],['يدوّر على مفاتيحه','Looking for keys'],['يقرأ خريطة','Reading a map'],['يعدّ فلوس','Counting money'],
 ['يتسوّق بالسوبرماركت','Grocery shopping'],['يدفع عربة تسوق','Pushing a shopping cart'],['يقيس ملابس','Trying on clothes'],['ينام بالمحاضرة','Falling asleep in class'],['يرفع يده يجاوب','Raising a hand to answer'],
 ['يكتب على السبورة','Writing on the board'],['يصحح امتحان','Marking an exam'],['يحلّ واجب','Doing homework'],['يمسح الأرض','Mopping the floor'],['يرتّب السرير','Making the bed'],
 ['يطوي ملابس','Folding laundry'],['يغسل السيارة','Washing the car'],['يسقي الزرع','Watering plants'],['يقص العشب','Mowing the lawn'],['يصلّح حنفية','Fixing a tap'],
 ['يدق مسمار','Hammering a nail'],['يصبغ جدار','Painting a wall'],['يركّب لمبة','Changing a light bulb'],['يقرأ الكف','Reading palms'],['يسوي يوقا','Doing yoga'],
 ['يتأمل','Meditating'],['يرفع أثقال','Lifting weights'],['ينط حبل','Skipping rope'],['يسوي ضغط','Doing push-ups'],['يلعب ملاكمة','Boxing'],
 ['يلعب كاراتيه','Doing karate'],['يلعب غولف','Playing golf'],['يركب أمواج','Surfing'],['يلعب هوكي على الجليد','Playing ice hockey'],['يتزحلق على الجليد','Ice skating'],
 ['يتسلّق شجرة','Climbing a tree'],['يقطف تمر','Picking dates'],['يشوي مارشملو','Roasting marshmallows'],['يولّع نار بالبر','Lighting a campfire'],['ينصب شبكة','Setting up a net'],
 ['يصوّر فيديو تيك توك','Filming a TikTok'],['يبث مباشر','Going live'],['يرسل فويس طويل','Sending a long voice note'],['يشحن جواله','Charging a phone'],['يدوّر على الواي فاي','Looking for Wi-Fi'],
 ['يلعب ببجي','Playing a battle game'],['يحجز تذكرة','Booking a ticket'],['يمر من تفتيش المطار','Going through airport security'],['يسحب شنطة سفر','Pulling a suitcase'],['ضايع بالمطار','Lost in an airport'],
 ['ينتظر الأكل بالمطعم','Waiting for food at a restaurant'],['يطلب من الجرسون','Ordering from a waiter'],['يقسّم الفاتورة','Splitting the bill'],['يتذوّق أكل','Taste-testing food'],['يقلب بيض','Flipping an egg'],
 ['يعجن عجين','Kneading dough'],['يسوي شاورما','Making shawarma'],['يقلّي بطاطس','Frying chips'],['يفتح بطيخة','Cutting a watermelon'],['يقشّر موز','Peeling a banana'],
 ['يعزف بيانو','Playing piano'],['يطبّل','Playing drums'],['يقود أوركسترا','Conducting an orchestra'],['يغني أوبرا','Singing opera'],['يرقص عرضة','Doing the ardha dance'],
 ['يمثّل روبوت','Acting like a robot'],['يمشي مثل البطريق','Walking like a penguin'],['يقلّد قرد','Acting like a monkey'],['يزأر مثل الأسد','Roaring like a lion'],['يطير مثل الطير','Flying like a bird'],
 ['يتحوّل لسوبرهيرو','Turning into a superhero'],['ساحر يطلع أرنب','A magician pulling out a rabbit'],['مهرج بالسيرك','A circus clown'],['شرطي ينظّم السير','A police officer directing traffic'],['حكم كورة يطلع كرت','A referee showing a card'],
 ['طبيب أسنان','A dentist at work'],['حلاق','A barber at work'],['طيار يعلن','A pilot making an announcement'],['معلم زعلان','An angry teacher'],['مصوّر عرس','A wedding photographer'],
 ['رائد فضاء يمشي على القمر','An astronaut on the moon'],['غواص يدوّر لؤلؤ','A pearl diver'],['نوخذة يقود سفينة','A captain steering a ship'],['صياد يسحب شبكة','A fisherman pulling a net'],['مزارع يحرث','A farmer ploughing']
);

window.WORD_PACKS = [
 { id:'p_home', icon:'🏠', ar:'أشياء حولنا', en:'Everyday things', w:[
  ['مكيف','Air conditioner'],['ثلاجة','Fridge'],['ريموت','Remote control'],['مخدة','Pillow'],['مرآة','Mirror'],['شاحن','Charger'],['مظلة','Umbrella'],['نظارة','Glasses'],
  ['محفظة','Wallet'],['مفتاح','Key'],['شمعة','Candle'],['ساعة','Clock'],['كرسي','Chair'],['سجادة','Rug'],['ستارة','Curtain'],['مكنسة','Broom'],
  ['غسالة','Washing machine'],['ميكرويف','Microwave'],['فرشاة أسنان','Toothbrush'],['منشفة','Towel'],['صابون','Soap'],['كاميرا','Camera'],['سمّاعة','Headphones'],['شنطة','Bag'],
  ['قلم','Pen'],['دفتر','Notebook'],['مقص','Scissors'],['ولاعة','Lighter'],['بطانية','Blanket'],['مروحة','Fan'],['جرس الباب','Doorbell'],['مصباح','Lamp'] ] },
 { id:'p_gulf', icon:'🌴', ar:'من الخليج', en:'Gulf favourites', w:[
  ['دلّة','Coffee pot'],['فنجان','Coffee cup'],['مجلس','Majlis'],['بخور','Incense'],['مبخرة','Incense burner'],['عقال','Agal'],['بشت','Bisht'],['عباية','Abaya'],
  ['كرك','Karak tea'],['لقيمات','Luqaimat'],['مجبوس','Machboos'],['هريس','Harees'],['ثريد','Thareed'],['تمر','Dates'],['خيمة','Tent'],['كشتة','Desert trip'],
  ['سدو','Sadu weaving'],['صقر','Falcon'],['جمل','Camel'],['نخلة','Palm tree'],['برج','Tower'],['سوق شعبي','Old souq'],['لؤلؤ','Pearl'],['سفينة شراعية','Dhow'],
  ['قرقيعان','Gergean'],['عيدية','Eid money'],['ملكة','Engagement party'],['حنّة','Henna'],['غترة','Ghutra'],['مسباح','Prayer beads'],['شيشة','Shisha'],['صحراء','Desert'] ] },
 { id:'p_places', icon:'🗺️', ar:'أماكن بالعالم', en:'Places in the world', w:[
  ['برج إيفل','Eiffel Tower'],['الأهرامات','The Pyramids'],['سور الصين','Great Wall of China'],['ساعة بيغ بن','Big Ben'],['تمثال الحرية','Statue of Liberty'],['برج خليفة','Burj Khalifa'],['المطار','Airport'],['المستشفى','Hospital'],
  ['المدرسة','School'],['المكتبة','Library'],['الشاطئ','Beach'],['الجبل','Mountain'],['الغابة','Forest'],['البركان','Volcano'],['الشلال','Waterfall'],['الجزيرة','Island'],
  ['حديقة الحيوان','Zoo'],['مدينة الملاهي','Theme park'],['السينما','Cinema'],['الملعب','Stadium'],['المطبخ','Kitchen'],['المول','Mall'],['البنك','Bank'],['محطة البنزين','Petrol station'],
  ['الفضاء','Outer space'],['القطب الشمالي','North Pole'],['قصر','Palace'],['قلعة','Castle'],['كهف','Cave'],['سفينة','Ship'],['مزرعة','Farm'],['فندق','Hotel'] ] },
 { id:'p_people', icon:'🧑‍🚒', ar:'شخصيات ومهن', en:'Characters & jobs', w:[
  ['إطفائي','Firefighter'],['طبيب','Doctor'],['ممرض','Nurse'],['مهندس','Engineer'],['طيار','Pilot'],['مضيفة طيران','Flight attendant'],['شرطي','Police officer'],['طباخ','Chef'],
  ['خياط','Tailor'],['نجار','Carpenter'],['ساعي البريد','Postman'],['مذيع','News anchor'],['مصوّر','Photographer'],['رسام','Painter'],['ساحر','Magician'],['مهرّج','Clown'],
  ['قرصان','Pirate'],['نينجا','Ninja'],['فارس','Knight'],['ملك','King'],['ملكة','Queen'],['روبوت','Robot'],['مصاص دماء','Vampire'],['زومبي','Zombie'],
  ['رائد فضاء','Astronaut'],['غوّاص','Diver'],['حارس مرمى','Goalkeeper'],['حكم','Referee'],['معلم','Teacher'],['جدّة','Grandma'],['بائع','Shopkeeper'],['سائق تاكسي','Taxi driver'] ] },
 { id:'p_animals', icon:'🦁', ar:'حيوانات تتمثّل', en:'Animals to act', w:[
  ['أسد','Lion'],['فيل','Elephant'],['زرافة','Giraffe'],['قرد','Monkey'],['كنغر','Kangaroo'],['بطريق','Penguin'],['أفعى','Snake'],['تمساح','Crocodile'],
  ['ضفدع','Frog'],['أرنب','Rabbit'],['دجاجة','Chicken'],['ديك','Rooster'],['بقرة','Cow'],['خروف','Sheep'],['حصان','Horse'],['دب','Bear'],
  ['قطوة','Cat'],['كلب','Dog'],['فأر','Mouse'],['سلحفاة','Tortoise'],['أخطبوط','Octopus'],['قرش','Shark'],['دلفين','Dolphin'],['نحلة','Bee'],
  ['فراشة','Butterfly'],['بومة','Owl'],['ببغاء','Parrot'],['طاووس','Peacock'],['غوريلا','Gorilla'],['سرطان بحر','Crab'],['عنكبوت','Spider'],['ديناصور','Dinosaur'] ] },
 { id:'p_sports', icon:'🏅', ar:'رياضة وحركات', en:'Sports & moves', w:[
  ['ضربة جزاء','Penalty kick'],['تسلل','Offside'],['هدف','Goal'],['كرة سلة','Basketball'],['تنس','Tennis'],['سباحة','Swimming'],['ملاكمة','Boxing'],['مصارعة','Wrestling'],
  ['جمباز','Gymnastics'],['تزلّج','Skiing'],['ركوب خيل','Horse riding'],['سباق سيارات','Car racing'],['سباق هجن','Camel racing'],['رمي الرمح','Javelin'],['قفز عالي','High jump'],['ماراثون','Marathon'],
  ['بولينغ','Bowling'],['بلياردو','Pool'],['غولف','Golf'],['كاراتيه','Karate'],['يوقا','Yoga'],['ركوب أمواج','Surfing'],['غوص','Scuba diving'],['تسلّق','Climbing'],
  ['تشجيع بالمدرجات','Cheering in the stands'],['كأس العالم','World Cup'],['ميدالية ذهبية','Gold medal'],['صافرة النهاية','Final whistle'],['ركلة ركنية','Corner kick'],['كرت أحمر','Red card'],['احتفال بالهدف','Goal celebration'],['شوط إضافي','Extra time'] ] }
];

window.LIKE_PROMPTS.push(
 ['يصير رئيس قسم بشغله','become the boss at work'],['يرجع يشتري نفس الشي مرتين','buy the same thing twice'],['يقعد ساعة يختار مطعم','take an hour to pick a restaurant'],['ياكل من صحن غيره','eat from someone else\'s plate'],
 ['يطلع آخر واحد من البيت','be the last one out the door'],['ينسى الشاحن بالسفر','forget their charger on a trip'],['يرد على الإيميل بنفس الثانية','reply to an email instantly'],['يشتري كل جديد بالسوق','buy every new gadget'],
 ['يبدأ هواية جديدة كل شهر','start a new hobby every month'],['يسوي مقلب بالكل','prank everyone'],['يصدّق أي إشاعة','believe any rumour'],['يحكي نفس القصة مرتين','tell the same story twice'],
 ['يطبخ وينسى الأكل على النار','forget food on the stove'],['يرقص بالعرس أول واحد','be first on the dance floor'],['يغفى وهو يتفرج فلم','fall asleep during a movie'],['يكشف نهاية الفلم','spoil the movie ending'],
 ['يصير يوتيوبر مشهور','become a famous YouTuber'],['يتأخر عن الطيارة','miss a flight'],['ينسى الجواز','forget their passport'],['يرجع من السفر بشنطة زيادة','come back from a trip with an extra suitcase'],
 ['يتكلم مع نفسه','talk to themselves'],['يكلم الحيوانات','talk to animals'],['يسمّي سيارته','give their car a name'],['يحفظ كل الأغاني','know every song by heart'],
 ['يعرف وين أحسن مطعم','know the best restaurant in town'],['ينام ١٢ ساعة','sleep twelve hours straight'],['يصحى يتصل الفجر يسأل عن شي تافه','call at dawn about something trivial'],['يحط ميمز بالقروب','flood the group chat with memes'],
 ['يطلع من القروب وهو زعلان','leave the group chat in a huff'],['يكتب مسج طويل ويمسحه','type a long message then delete it'],['يحجز وما يروح','book and never show up'],['يقول «آخر مرة» وما تكون آخر مرة','say "last time" and not mean it'],
 ['يخلّص الأكل قبل الكل','finish eating before everyone'],['يتصوّر مع المشاهير','take selfies with celebrities'],['يقابل شخص مشهور بالصدفة','bump into a celebrity'],['يعيش بالمستقبل بفكره','live in the future'],
 ['يخترع شي مفيد','invent something useful'],['يصير وزير','become a minister'],['يتطوّع بكل فعالية','volunteer for everything'],['يتبرع بكل فلوسه','give away all their money'],
 ['يتزوج أول واحد','be the first to get married'],['يكون عنده عشرة عيال','have ten kids'],['يربّي حيوانات غريبة','keep strange pets'],['يعيش بالبر','live out in the desert'],
 ['يهاجر لبلد بعيد','move to a far-away country'],['يتعلم خمس لغات','learn five languages'],['يفوز باليانصيب ويخسره كله','win the lottery and lose it all'],['يسوي حفلة مفاجأة','throw a surprise party'],
 ['ينسى إنه مسوّي حفلة','forget they planned a party'],['يطلب نفس الطلب كل مرة','order the same thing every time'],['يجرب كل شي بالمنيو','try everything on the menu'],['يتحدّى نفسه بأكل حار','take on a spicy food challenge'],
 ['يصير شيف مشهور','become a famous chef'],['يقرأ كتاب بيوم','read a book in a day'],['يضيّع الوقت بالجوال','waste hours on their phone'],['يقفل جواله أسبوع','switch off their phone for a week'],
 ['يتابع الأخبار كل ساعة','check the news every hour'],['يحلل كل شي','overthink everything'],['يقرر بسرعة بدون تفكير','decide instantly without thinking'],['يدافع عن الكل','stand up for everyone'],
 ['يزعل ويرضى بنفس الدقيقة','get upset and over it in a minute'],['يضحك على نكتته قبل يكملها','laugh at their own joke before finishing it'],['يقلّد أصوات الناس','do impressions of people'],['يصير ممثل','become an actor'],
 ['يغني بالكاريوكي','sing karaoke'],['يرقص وهو ما يعرف','dance without knowing how'],['يتسلق إيفرست','climb Everest'],['يقفز من طيارة','jump out of a plane'],
 ['يخاف من الظلام','be scared of the dark'],['يصرخ بأفلام الرعب','scream at horror movies'],['ياكل بالليل من الثلاجة','raid the fridge at night'],['يخبي حلويات بغرفته','hide sweets in their room'],
 ['يشتري ملابس وما يلبسها','buy clothes and never wear them'],['يلبس أحلى ستايل','have the best style'],['يتأخر بالتجهز ساعة','take an hour to get ready'],['يجهز بخمس دقايق','get ready in five minutes'],
 ['ينسى يرد على أمه','forget to call their mum back'],['يتصل كل يوم على أهله','call family every day'],['يحفظ تواريخ أعياد الميلاد','remember every birthday'],['يجيب هدية غريبة','give a weird gift'],
 ['يفتح الهدية قبل وقتها','open a present early'],['يعرف الهدية قبل لا يفتحها','guess a present before opening it'],['يسوق بسرعة','drive too fast'],['يسوق ببطء','drive too slowly'],
 ['يضيع والقوقل ماب معه','get lost even with maps'],['يعرف الطرق بدون خريطة','know every road without a map'],['يخسر بالشطرنج ويقول ما ركزت','lose at chess and blame focus'],['يغش بالألعاب','cheat at games'],
 ['يفوز بكل لعبة','win every game'],['يصير حكم وهو لاعب','referee while playing'],['يقول جواب غلط بثقة','give a wrong answer confidently'],['يعرف جواب كل سؤال','know the answer to everything'],
 ['يسأل أسئلة غريبة','ask strange questions'],['يحب النقاش','love a good debate'],['ينام أول واحد بالسهرة','fall asleep first at a sleepover'],['يسهر لين الصبح','stay up till sunrise'],
 ['يصوّر كل لحظة','film every moment'],['ينسى يصوّر أي شي','forget to take any photos'],['يرسل صور مقلوبة','send sideways photos'],['يكتب بأخطاء إملائية','make spelling mistakes'],
 ['يصير معلم','become a teacher'],['يفتح مشروعه الخاص','start their own business'],['يصير مستثمر','become an investor'],['يخسر بالأسهم','lose money on stocks'],
 ['يوفّر كل ريال','save every penny'],['يصرف الراتب بيومين','spend their salary in two days'],['يتعلّق بمسلسل تركي','get hooked on a long drama'],['يبكي من الضحك','cry from laughing']
);

window.LET_CATS.push(
 { id:'boy', ar:'اسم ولد', en:'Boy\'s name' }, { id:'girl', ar:'اسم بنت', en:'Girl\'s name' }, { id:'fruit', ar:'فاكهة أو خضار', en:'Fruit or veg' },
 { id:'drink', ar:'مشروب', en:'Drink' }, { id:'sport', ar:'رياضة', en:'Sport' }, { id:'car', ar:'سيارة', en:'Car' },
 { id:'show', ar:'فلم أو مسلسل', en:'Film or series' }, { id:'clothes', ar:'ملابس', en:'Clothing' }, { id:'home', ar:'شي بالبيت', en:'Thing at home' },
 { id:'river', ar:'نهر أو بحر', en:'River or sea' }
);
