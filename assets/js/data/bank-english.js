// بنك أسئلة إنجليزي إضافي — الصفوف 1-6 (Connect / Connect Plus)
// 14 سؤالًا لكل ترم: 8 اختيار من متعدد + 3 صح/خطأ + 3 إكمال فراغ
window.FA_EXTRA_BANKS = window.FA_EXTRA_BANKS || {};
window.FA_EXTRA_BANKS.english = {
  bank: {
    g1: {
      term1: [
        { q: "ما معنى كلمة «green»؟", opts: ["أخضر", "أصفر", "بني", "وردي"], a: "أخضر", exp: "«green» تعني أخضر، وهو لون العشب وأوراق الشجر.", hint: "ابحث عن لون أوراق الأشجار في الحديقة.", skills: ["colours", "الألوان"] },
        { q: "أي كلمة إنجليزية تعني «أصفر»؟", opts: ["yellow", "purple", "pink", "brown"], a: "yellow", exp: "«yellow» تعني أصفر مثل لون الموز والشمس.", skills: ["colours", "الألوان"] },
        { q: "ما معنى كلمة «mother»؟", opts: ["أم", "أب", "أخت", "جدة"], a: "أم", exp: "«mother» تعني الأم، وهي من أفراد الأسرة.", skills: ["My family", "أسرتي"] },
        { q: "أي كلمة إنجليزية تعني «أسد»؟", opts: ["lion", "tiger", "bear", "wolf"], a: "lion", exp: "«lion» تعني أسدًا، وهو حيوان قوي له عرف.", hint: "تذكّر ملك الغابة ذا العرف الكبير.", skills: ["Animals", "الحيوانات"] },
        { q: "أي جملة إنجليزية صحيحة؟", opts: ["This is a cat.", "Is cat a this.", "A cat is this.", "Cat this is a."], a: "This is a cat.", exp: "نبدأ بـ This is ثم أداة التنكير a ثم الاسم، فالترتيب الصحيح هو هذا.", hint: "ابحث عن الجملة التي تبدأ بـ This is.", skills: ["this", "الجمل البسيطة"] },
        { q: "ما معنى كلمة «grapes»؟", opts: ["عنب", "مانجو", "تين", "جوافة"], a: "عنب", exp: "«grapes» تعني عنبًا، وهو فاكهة حلوة تؤكل طازجة أو عصيرًا.", skills: ["Fruits", "الفواكه"] },
        { q: "أي كلمة إنجليزية تعني «قرد»؟", opts: ["monkey", "rabbit", "horse", "mouse"], a: "monkey", exp: "«monkey» تعني قردًا، وهو حيوان يحب تسلق الأشجار.", skills: ["Animals", "الحيوانات"] },
        { q: "ما لون الموز؟", opts: ["yellow", "red", "blue", "green"], a: "yellow", exp: "الموز لونه أصفر، و«yellow» تعني أصفر.", skills: ["Colours and letters", "الألوان والحروف"] },
        { kind: "tf", q: "True or False: A father is a man in the family. (الأب رجل في العائلة)", opts: ["صح", "خطأ"], a: "صح", exp: "«father» تعني أبًا، وهو رجل من أفراد الأسرة.", skills: ["My family", "أسرتي"] },
        { kind: "tf", q: "True or False: An elephant is a fruit. (الفيل فاكهة)", opts: ["صح", "خطأ"], a: "خطأ", exp: "الفيل حيوان كبير، وليس فاكهة.", skills: ["Animals", "الحيوانات"] },
        { kind: "tf", q: "True or False: Strawberries are red. (الفراولة حمراء)", opts: ["صح", "خطأ"], a: "صح", exp: "الفراولة «strawberries» لونها أحمر عادة.", skills: ["Fruits", "الفواكه"] },
        { q: "The ___ is yellow and sweet.", opts: ["banana", "lion", "book", "cat"], a: "banana", exp: "الموز أصفر وحلو المذاق، فنقول: The banana is yellow and sweet.", skills: ["Fruits", "الفواكه"] },
        { q: "This is my ___. He helps me.", opts: ["father", "mother", "sister", "baby"], a: "father", exp: "ضمير «He» للمذكر، والأب يساعدنا، فنقول: This is my father.", hint: "انتبه إلى كلمة He التي تدل على المذكر.", skills: ["My family", "أسرتي"] },
        { q: "The ___ says woof woof.", opts: ["dog", "cat", "bird", "fish"], a: "dog", exp: "الكلب «dog» ينبح فيقول woof woof.", skills: ["Animals", "الحيوانات"] }
      ],
      term2: [
        { q: "ما معنى كلمة «hand»؟", opts: ["يد", "عين", "أذن", "أنف"], a: "يد", exp: "«hand» تعني يدًا، ونمسك بها الأشياء.", skills: ["My body", "جسمي"] },
        { q: "أي كلمة إنجليزية تعني «فم»؟", opts: ["mouth", "head", "foot", "nose"], a: "mouth", exp: "«mouth» تعني فمًا، وبه نأكل ونتكلم.", skills: ["My body", "جسمي"] },
        { q: "أي كلمة تعني الرقم «سبعة»؟", opts: ["seven", "six", "ten", "nine"], a: "seven", exp: "«seven» هو الرقم سبعة في الترتيب من واحد إلى عشرة.", hint: "الرقم بعد six مباشرة.", skills: ["Numbers 1–10", "الأرقام 1-10"] },
        { q: "ما معنى كلمة «chair»؟", opts: ["كرسي", "مكتب", "باب", "نافذة"], a: "كرسي", exp: "«chair» تعني كرسيًّا نجلس عليه في الفصل.", skills: ["Classroom objects", "أدوات الفصل"] },
        { q: "أي كلمة إشارة نستخدمها لنجم بعيد مفرد؟", opts: ["that", "this", "these", "those"], a: "that", exp: "«that» للمفرد البعيد مثل النجم في السماء، و«this» للقريب.", hint: "النجم بعيد عنا، ففكّر في كلمة البعيد.", skills: ["this / that", "هذا / ذلك"] },
        { q: "ما معنى كلمة «kitchen»؟", opts: ["مطبخ", "حمام", "غرفة نوم", "صالة"], a: "مطبخ", exp: "«kitchen» تعني مطبخًا، وهو مكان إعداد الطعام في البيت.", skills: ["Things at home", "أشياء في البيت"] },
        { q: "أي رقم يأتي بعد six مباشرة؟", opts: ["seven", "five", "eight", "ten"], a: "seven", exp: "الترتيب: five ثم six ثم seven، فالذي بعده seven.", skills: ["Numbers 1–10", "الأرقام 1-10"] },
        { q: "أي كلمة إنجليزية تعني «سرير»؟", opts: ["bed", "door", "table", "key"], a: "bed", exp: "«bed» تعني سريرًا، وهو مكان النوم.", skills: ["Things at home", "أشياء في البيت"] },
        { kind: "tf", q: "True or False: I have two eyes. (لدي عينان)", opts: ["صح", "خطأ"], a: "صح", exp: "لدى الإنسان عينان يرى بهما، وكلمة «eyes» تعني عيونًا.", skills: ["My body", "جسمي"] },
        { kind: "tf", q: "True or False: The kitchen is for sleeping. (المطبخ للنوم)", opts: ["صح", "خطأ"], a: "خطأ", exp: "المطبخ «kitchen» مكان الطعام، والنوم يكون في غرفة النوم.", skills: ["Things at home", "أشياء في البيت"] },
        { kind: "tf", q: "True or False: Ten is more than five. (عشرة أكبر من خمسة)", opts: ["صح", "خطأ"], a: "صح", exp: "10 أكبر من 5، و«ten» تعني عشرة و«five» تعني خمسة.", skills: ["Numbers 1–10", "الأرقام 1-10"] },
        { q: "I see with my ___.", opts: ["eyes", "ears", "nose", "mouth"], a: "eyes", exp: "نرى بعيوننا «eyes»، فالجملة تعني: أرى بعينيّ.", skills: ["My body", "جسمي"] },
        { q: "I have ___ hands.", opts: ["two", "ten", "one", "seven"], a: "two", exp: "لدينا يدان اثنتان، وكلمة «two» تعني اثنين.", hint: "عدّ يديك: كم يدًا لديك؟", skills: ["My body", "جسمي"] },
        { q: "___ book is mine. It is near me.", opts: ["This", "That", "These", "Those"], a: "This", exp: "الكتاب قريب مني، فنستخدم «This» للمفرد القريب.", skills: ["this / that", "هذا / ذلك"] }
      ]
    },
    g2: {
      term1: [
        { q: "ما معنى كلمة «student»؟", opts: ["تلميذ", "طبيب", "مزارع", "سائق"], a: "تلميذ", exp: "«student» تعني تلميذًا يتعلّم في المدرسة.", skills: ["People at school", "الناس في المدرسة"] },
        { q: "أي كلمة إنجليزية تعني «قلم رصاص»؟", opts: ["pencil", "notebook", "ruler", "eraser"], a: "pencil", exp: "«pencil» تعني قلمًا رصاصيًا نكتب به في الكراسة.", hint: "أداة نكتب بها ويمكن مسح ما كتبناه بالممحاة.", skills: ["At school", "في المدرسة"] },
        { q: "ما معنى «wake up»؟", opts: ["يستيقظ", "ينام", "يأكل", "يلعب"], a: "يستيقظ", exp: "«wake up» تعني يستيقظ من النوم في الصباح.", skills: ["Daily routine", "الروتين اليومي"] },
        { q: "أي جملة تعني «أستيقظ مبكرًا»؟", opts: ["I wake up early.", "I wake up late.", "I go to bed early.", "I eat breakfast late."], a: "I wake up early.", exp: "«wake up» يستيقظ و«early» مبكرًا، فالجملة تعني أستيقظ مبكرًا.", skills: ["Daily routine", "الروتين اليومي"] },
        { q: "ما معنى كلمة «angry»؟", opts: ["غاضب", "سعيد", "متعب", "جائع"], a: "غاضب", exp: "«angry» تعني غاضبًا، عكسها سعيد «happy».", hint: "شعور نشعر به عندما يزعجنا شيء.", skills: ["Feelings", "المشاعر"] },
        { q: "أي كلمة إنجليزية تعني «خائف»؟", opts: ["afraid", "brave", "tired", "hungry"], a: "afraid", exp: "«afraid» تعني خائفًا، مثلما نخاف في الظلام.", skills: ["Feelings", "المشاعر"] },
        { q: "ما عكس كلمة «open»؟", opts: ["close", "big", "fast", "happy"], a: "close", exp: "«open» تعني يفتح، وعكسها «close» أي يُغلق.", skills: ["At school", "في المدرسة"] },
        { q: "ما معنى كلمة «subject»؟", opts: ["مادة دراسية", "كراسة", "فصل دراسي", "استراحة"], a: "مادة دراسية", exp: "«subject» تعني مادة دراسية مثل الرياضيات واللغة الإنجليزية.", skills: ["School subjects", "المواد الدراسية"] },
        { kind: "tf", q: "True or False: Pupils learn at school. (التلاميذ يتعلمون في المدرسة)", opts: ["صح", "خطأ"], a: "صح", exp: "التلاميذ «pupils» يتعلمون في المدرسة «school».", skills: ["At school", "في المدرسة"] },
        { kind: "tf", q: "True or False: Angry means happy. (غاضب تعني سعيد)", opts: ["صح", "خطأ"], a: "خطأ", exp: "«angry» تعني غاضبًا، أما سعيد فتعني «happy».", skills: ["Feelings", "المشاعر"] },
        { kind: "tf", q: "True or False: We brush our teeth in the morning. (ننظّف أسناننا في الصباح)", opts: ["صح", "خطأ"], a: "صح", exp: "من روتيننا الصباحي أن ننظّف أسناننا بعد الاستيقاظ.", skills: ["Daily routine", "الروتين اليومي"] },
        { q: "The ___ writes on the board.", opts: ["teacher", "doctor", "farmer", "driver"], a: "teacher", exp: "المعلم «teacher» هو من يكتب على السبورة ويعلّم التلاميذ.", skills: ["People at school", "الناس في المدرسة"] },
        { q: "I ___ my teeth every morning.", opts: ["brush", "eat", "drink", "sleep"], a: "brush", exp: "نقول «brush my teeth» أي أنظّف أسناني كل صباح.", hint: "فعل يصف تنظيف الأسنان بالفرشاة.", skills: ["Daily routine", "الروتين اليومي"] },
        { q: "She feels ___. She lost her toy.", opts: ["sad", "happy", "hungry", "tall"], a: "sad", exp: "فقدت لعبتها فشعرت بالحزن، و«sad» تعني حزينة.", skills: ["Feelings", "المشاعر"] }
      ],
      term2: [
        { q: "ما معنى كلمة «cow»؟", opts: ["بقرة", "خروف", "حصان", "دجاجة"], a: "بقرة", exp: "«cow» تعني بقرة، وهي حيوان مزرعة يعطينا اللبن.", skills: ["Farm animals", "حيوانات المزرعة"] },
        { q: "أي كلمة إنجليزية تعني «خروف»؟", opts: ["sheep", "goat", "duck", "horse"], a: "sheep", exp: "«sheep» تعني خروفًا، وصوفه لين ويُستخدم في الملابس.", hint: "حيوان مزرعة أبيض له صوف.", skills: ["Farm animals", "حيوانات المزرعة"] },
        { q: "ما معنى كلمة «rainy»؟", opts: ["ممطر", "مشمس", "بارد جدًّا", "عاصف"], a: "ممطر", exp: "«rainy» تعني ممطرًا، أي يسقط فيه المطر.", skills: ["Weather words", "كلمات الطقس"] },
        { q: "أي كلمة إنجليزية تعني «غرفة نوم»؟", opts: ["bedroom", "kitchen", "bathroom", "garden"], a: "bedroom", exp: "«bedroom» غرفة النوم، وهي مكان النوم في البيت.", skills: ["Rooms of the house", "غرف البيت"] },
        { q: "ما جمع كلمة «box»؟", opts: ["boxes", "boxs", "boxies", "boxses"], a: "boxes", exp: "الكلمات المنتهية بـ x أو ch أو sh نضيف لها es فنقول boxes.", hint: "انتبه إلى نهاية الكلمة بحرف x.", skills: ["plural s", "الجمع"] },
        { q: "ما جمع كلمة «baby»؟", opts: ["babies", "babys", "babyes", "babyies"], a: "babies", exp: "عندما تنتهي الكلمة بـ y قبلها حرف ساكن نحوّل y إلى i ونضيف es.", skills: ["plural s", "الجمع"] },
        { q: "ما معنى كلمة «cheese»؟", opts: ["جبن", "زبدة", "عسل", "مربى"], a: "جبن", exp: "«cheese» تعني جبنًا، وهو طعام يُصنع من اللبن.", skills: ["Foods", "الأطعمة"] },
        { q: "أي جملة عن الطقس صحيحة الترتيب؟", opts: ["It is rainy today.", "Today rainy it is.", "It today is rainy.", "Is rainy it today."], a: "It is rainy today.", exp: "الترتيب: It is ثم الصفة ثم today، أي الطقس ممطر اليوم.", skills: ["Weather words", "كلمات الطقس"] },
        { kind: "tf", q: "True or False: A sheep eats grass on the farm. (الخروف يأكل العشب في المزرعة)", opts: ["صح", "خطأ"], a: "صح", exp: "الخروف «sheep» حيوان مزرعة يأكل العشب.", skills: ["Farm animals", "حيوانات المزرعة"] },
        { kind: "tf", q: "True or False: Snow is hot. (الثلج حار)", opts: ["صح", "خطأ"], a: "خطأ", exp: "الثلج «snow» بارد، وليس حارًّا إطلاقًا.", skills: ["Weather words", "كلمات الطقس"] },
        { kind: "tf", q: "True or False: The bedroom is in the house. (غرفة النوم في البيت)", opts: ["صح", "خطأ"], a: "صح", exp: "غرفة النوم «bedroom» من غرف البيت التي ننام فيها.", skills: ["Rooms of the house", "غرف البيت"] },
        { q: "A ___ has soft wool.", opts: ["sheep", "cow", "horse", "duck"], a: "sheep", exp: "الخروف «sheep» له صوف لين نستخدمه في الملابس.", skills: ["Farm animals", "حيوانات المزرعة"] },
        { q: "It is ___ today. Take an umbrella.", opts: ["rainy", "sunny", "hot", "dry"], a: "rainy", exp: "المظلة «umbrella» نستخدمها عندما يكون الطقس ممطرًا.", hint: "فكّر في الطقس الذي نحتاج فيه مظلة.", skills: ["Weather words", "كلمات الطقس"] },
        { q: "Those ___ are red and sweet.", opts: ["apples", "apple", "appless", "applees"], a: "apples", exp: "«Those» للجمع، فنقول apples أي تفاحات، بإضافة s للجمع.", skills: ["plural s", "الجمع"] }
      ]
    },
    g3: {
      term1: [
        { q: "ما معنى كلمة «egg»؟", opts: ["بيضة", "جبن", "زبدة", "عسل"], a: "بيضة", exp: "«egg» تعني بيضة، وهي من طعام الإفطار الشائع.", skills: ["Breakfast food", "طعام الإفطار"] },
        { q: "أي كلمة إنجليزية تعني «جبن»؟", opts: ["cheese", "butter", "honey", "jam"], a: "cheese", exp: "«cheese» تعني جبنًا يُصنع من اللبن ويُؤكل في الإفطار.", hint: "طعام نصنعه من اللبن ونأكله مع الخبز.", skills: ["Breakfast food", "طعام الإفطار"] },
        { q: "ما الفعل المساعد المناسب مع I في المضارع المستمر؟", opts: ["am", "is", "are", "be"], a: "am", exp: "مع I نستخدم am: I am reading now أي أنا أقرأ الآن.", skills: ["present continuous", "المضارع المستمر"] },
        { q: "أي جملة تستخدم have got صحيحة للمفرد؟", opts: ["Ali has got a new bag.", "Ali have got a new bag.", "Ali got has a new bag.", "Ali is got have a bag."], a: "Ali has got a new bag.", exp: "مع المفرد Ali نستخدم has got: Ali has got a new bag.", hint: "المفرد الغائب يأخذ has got لا have got.", skills: ["have got", "لديّ / يمتلك"] },
        { q: "ما معنى كلمة «kite»؟", opts: ["طائرة ورقية", "كرة", "دمية", "لعبة بناء"], a: "طائرة ورقية", exp: "«kite» تعني طائرة ورقية نطيّرها في الهواء بخيط.", skills: ["My toys", "ألعابي"] },
        { q: "أي كلمة إنجليزية تعني «دمية»؟", opts: ["doll", "ball", "kite", "car"], a: "doll", exp: "«doll» تعني دمية، وهي لعبة يحبها الأطفال.", skills: ["My toys", "ألعابي"] },
        { q: "ما معنى كلمة «juice»؟", opts: ["عصير", "لبن", "شاي", "ماء"], a: "عصير", exp: "«juice» تعني عصيرًا، مثل عصير البرتقال في الإفطار.", skills: ["Breakfast food", "طعام الإفطار"] },
        { q: "أي جملة في المضارع المستمر؟", opts: ["He is running now.", "He runs every day.", "He ran yesterday.", "He run now."], a: "He is running now.", exp: "المضارع المستمر: فعل مساعد is/are/am + فعل ينتهي بـ ing وكلمة now تدل على الآن.", hint: "ابحث عن فعل مساعد ثم كلمة تنتهي بـ ing.", skills: ["present continuous", "المضارع المستمر"] },
        { kind: "tf", q: "True or False: We eat breakfast in the morning. (نتناول الإفطار في الصباح)", opts: ["صح", "خطأ"], a: "صح", exp: "«breakfast» هو الإفطار ويُؤكل في الصباح قبل المدرسة.", skills: ["Breakfast food", "طعام الإفطار"] },
        { kind: "tf", q: "True or False: A toy ball is food. (كرة اللعب طعام)", opts: ["صح", "خطأ"], a: "خطأ", exp: "الكرة «ball» لعبة نلعب بها، وليست طعامًا.", skills: ["My toys", "ألعابي"] },
        { kind: "tf", q: "True or False: We use is with She in the present continuous. (نستخدم is مع She في المضارع المستمر)", opts: ["صح", "خطأ"], a: "صح", exp: "في المضارع المستمر نستخدم is مع He وShe وIt، مثل: She is reading now.", skills: ["present continuous", "المضارع المستمر"] },
        { q: "I have got a red ___.", opts: ["ball", "balls", "play", "playing"], a: "ball", exp: "بعد أداة التنكير a نضع الاسم المفرد ball أي كرة.", skills: ["have got", "لديّ / يمتلك"] },
        { q: "They are ___ football now.", opts: ["playing", "play", "plays", "played"], a: "playing", exp: "بعد are نضيف ing للفعل فنقول playing، أي يلعبون الآن.", hint: "بعد are يأتي الفعل مضافًا إليه ing.", skills: ["present continuous", "المضارع المستمر"] },
        { q: "I eat eggs for ___.", opts: ["breakfast", "classroom", "toy", "kite"], a: "breakfast", exp: "البيض من طعام الإفطار «breakfast» في الصباح.", skills: ["Breakfast food", "طعام الإفطار"] }
      ],
      term2: [
        { q: "ما معنى كلمة «giraffe»؟", opts: ["زرافة", "فيل", "أسد", "نمر"], a: "زرافة", exp: "«giraffe» تعني زرافة، وهي أطول حيوانات حديقة الحيوان.", skills: ["Zoo animals", "حيوانات حديقة الحيوان"] },
        { q: "أي حيوان في حديقة الحيوان له خرطوم كبير؟", opts: ["elephant", "zebra", "bear", "frog"], a: "elephant", exp: "الفيل «elephant» له خرطوم طويل يستخدمه في الشرب والإمساك.", hint: "أكبر حيوان بري وله خرطوم.", skills: ["Zoo animals", "حيوانات حديقة الحيوان"] },
        { q: "ما معنى كلمة «zebra»؟", opts: ["حمار وحشي مخطط", "حصان", "حمار", "بقرة"], a: "حمار وحشي مخطط", exp: "«zebra» حمار وحشي بجسم مخطط بالأبيض والأسود يعيش في حديقة الحيوان.", skills: ["Zoo animals", "حيوانات حديقة الحيوان"] },
        { q: "في أي فصل تتفتح الأزهار وتتجدد الطبيعة؟", opts: ["spring", "summer", "winter", "autumn"], a: "spring", exp: "الربيع «spring» فصل تتفتح فيه الأزهار ويصبح الجو معتدلًا.", skills: ["Four seasons", "الفصول الأربعة"] },
        { q: "ما معنى كلمة «snowy»؟", opts: ["مثلج", "ممطر", "عاصف", "مشمس"], a: "مثلج", exp: "«snowy» تعني مثلجًا، أي يسقط فيه الثلج.", skills: ["Weather", "الطقس"] },
        { q: "ما معنى جملة «It is windy today»؟", opts: ["الطقس عاصف اليوم", "الطقس مشمس اليوم", "الطقس ممطر اليوم", "الطقس بارد اليوم"], a: "الطقس عاصف اليوم", exp: "«windy» تعني عاصفًا شديد الرياح، فالجملة تعني الطقس عاصف اليوم.", hint: "كلمة windy من wind أي رياح.", skills: ["Weather", "الطقس"] },
        { q: "أي جملة تستخدم have got صحيحة للجمع؟", opts: ["The monkeys have got tails.", "The monkeys has got tails.", "The monkeys is got tails.", "The monkeys have got tail long."], a: "The monkeys have got tails.", exp: "مع الجمع monkeys نستخدم have got، أي لدى القرود ذيول.", skills: ["have got", "لديّ / يمتلك"] },
        { q: "أي حيوان يطير في حديقة الحيوان ليلًا؟", opts: ["owl", "frog", "snake", "fish"], a: "owl", exp: "البومة «owl» طائر ليلي يطير ويصطاد في الليل.", skills: ["Zoo animals", "حيوانات حديقة الحيوان"] },
        { kind: "tf", q: "True or False: A giraffe has a long neck. (الزرافة لها رقبة طويلة)", opts: ["صح", "خطأ"], a: "صح", exp: "الزرافة «giraffe» رقبتها طويلة جدًّا لتصل إلى أوراق الشجر العالية.", skills: ["Zoo animals", "حيوانات حديقة الحيوان"] },
        { kind: "tf", q: "True or False: Winter is the hottest season. (الشتاء هو أحر الفصول)", opts: ["صح", "خطأ"], a: "خطأ", exp: "الشتاء «winter» فصل بارد، وأحر الفصول هو الصيف.", skills: ["Four seasons", "الفصول الأربعة"] },
        { kind: "tf", q: "True or False: Monkeys live in the zoo. (القرود تعيش في حديقة الحيوان)", opts: ["صح", "خطأ"], a: "صح", exp: "من حيوانات حديقة الحيوان «zoo» القرود التي نراها في الأقفاص.", skills: ["Zoo animals", "حيوانات حديقة الحيوان"] },
        { q: "In winter, it is ___ and cold.", opts: ["snowy", "sunny", "hot", "dry"], a: "snowy", exp: "في الشتاء قد يكون الجو مثلجًا «snowy» وباردًا.", skills: ["Weather", "الطقس"] },
        { q: "Look! The monkey is ___ a banana.", opts: ["eating", "eat", "eats", "ate"], a: "eating", exp: "بعد is نستخدم الفعل + ing فنقول eating، أي يأكل الآن.", hint: "بعد is يأتي الفعل مضافًا إليه ing.", skills: ["present continuous", "المضارع المستمر"] },
        { q: "We ___ got two cats.", opts: ["have", "has", "is", "are"], a: "have", exp: "مع We نستخدم have got: We have got two cats أي لدينا قطتان.", skills: ["have got", "لديّ / يمتلك"] }
      ]
    },
    g4: {
      term1: [
        { q: "ما معنى كلمة «snow»؟", opts: ["ثلج", "مطر", "رياح", "سحابة"], a: "ثلج", exp: "«snow» تعني ثلجًا أبيض باردًا يسقط في الشتاء.", skills: ["Weather today", "طقس اليوم"] },
        { q: "ما معنى كلمة «stormy»؟", opts: ["عاصف", "هادئ", "مشمس", "دافئ"], a: "عاصف", exp: "«stormy» تعني عاصفًا شديد الرياح والمطر.", skills: ["Weather today", "طقس اليوم"] },
        { q: "أي فصل يأتي بعد فصل الصيف مباشرة؟", opts: ["autumn", "winter", "spring", "summer"], a: "autumn", exp: "ترتيب الفصول: spring ثم summer ثم autumn ثم winter.", hint: "فصل تسقط فيه أوراق الشجر.", skills: ["Four seasons", "الفصول الأربعة"] },
        { q: "ما معنى كلمة «farmer»؟", opts: ["فلاح", "طبيب", "معلم", "سائق"], a: "فلاح", exp: "«farmer» تعني فلاحًا يزرع الأرض في القرية.", skills: ["The village", "القرية"] },
        { q: "أي مكان فيه مبانٍ كثيرة وشوارع مزدحمة؟", opts: ["city", "village", "farm", "field"], a: "city", exp: "«city» المدينة فيها مبانٍ كثيرة وشوارع، أما القرية فأهدأ وأصغر.", skills: ["The city", "المدينة"] },
        { q: "ما الماضي من الفعل «play»؟", opts: ["played", "playied", "plays", "playing"], a: "played", exp: "«play» فعل منتظم نضيف له ed فيصبح played أي لعب.", skills: ["past simple", "الماضي البسيط"] },
        { q: "ما الماضي من الفعل «rain»؟", opts: ["rained", "rains", "raining", "rainy"], a: "rained", exp: "«rain» فعل منتظم: rain + ed = rained أي أمطر.", skills: ["past simple", "الماضي البسيط"] },
        { q: "أي جملة ماضية صحيحة؟", opts: ["We visited a village yesterday.", "We visit a village yesterday.", "We will visit a village yesterday.", "We visits a village yesterday."], a: "We visited a village yesterday.", exp: "مع yesterday نستخدم الماضي visited، أي زرنا قرية أمس.", hint: "كلمة yesterday تدل على الماضي.", skills: ["past simple", "الماضي البسيط"] },
        { kind: "tf", q: "True or False: Autumn leaves fall from trees. (أوراق الخريف تسقط من الأشجار)", opts: ["صح", "خطأ"], a: "صح", exp: "في الخريف «autumn» تتساقط أوراق الشجر وتتلون.", skills: ["Four seasons", "الفصول الأربعة"] },
        { kind: "tf", q: "True or False: A village is busier than a city. (القرية أكثر ازدحامًا من المدينة)", opts: ["صح", "خطأ"], a: "خطأ", exp: "المدينة «city» أكثر ازدحامًا من القرية الهادئة عادة.", skills: ["The village and the city", "القرية والمدينة"] },
        { kind: "tf", q: "True or False: The sun shines in summer. (الشمس تشرق في الصيف)", opts: ["صح", "خطأ"], a: "صح", exp: "في الصيف «summer» تشرق الشمس بقوة ويكون الجو حارًّا.", skills: ["Weather today", "طقس اليوم"] },
        { q: "Yesterday, the wind ___ strongly.", opts: ["blew", "blows", "blowing", "blow"], a: "blew", exp: "«blow» فعل شاذ ماضيه blew أي هبّت الرياح أمس.", hint: "الماضي من blow شاذ وليس منتظمًا.", skills: ["irregular past", "الماضي الشاذ"] },
        { q: "In the village, farmers ___ crops.", opts: ["grow", "grows", "growing", "grew"], a: "grow", exp: "الجمع farmers يأخذ الفعل في المضارع grow أي يزرعون المحاصيل.", skills: ["The village", "القرية"] },
        { q: "Tomorrow we ___ to the city by bus.", opts: ["will go", "went", "goes", "going"], a: "will go", exp: "مع tomorrow للمستقبل نستخدم will + المصدر: will go.", skills: ["will", "المستقبل بـ will"] }
      ],
      term2: [
        { q: "ما معنى كلمة «vegetable»؟", opts: ["خضار", "فاكهة", "لحم", "خبز"], a: "خضار", exp: "«vegetable» تعني خضارًا مثل الطماطم والجزر وهو طعام صحي.", skills: ["Healthy food", "الطعام الصحي"] },
        { q: "أي مما يلي طعام صحي؟", opts: ["سلطة خضار", "حلوى كثيرة", "مشروب غازي", "بطاطس مقلية"], a: "سلطة خضار", exp: "سلطة الخضار طعام صحي غني بالفيتامينات، بعكس الحلوى والمشروبات الغازية.", hint: "فكّر في الطعام الغني بالخضار الطازج.", skills: ["Healthy food", "الطعام الصحي"] },
        { q: "ما معنى كلمة «dentist»؟", opts: ["طبيب أسنان", "طبيب عيون", "ممرض", "صيدلي"], a: "طبيب أسنان", exp: "«dentist» طبيب أسنان نذهب إليه عندما تؤلمنا أسناننا.", skills: ["At the doctor", "عند الطبيب"] },
        { q: "أي وسيلة نقل تطير في السماء؟", opts: ["plane", "train", "ship", "bus"], a: "plane", exp: "«plane» الطائرة تطير في السماء، بينما القطار والسفينة والحافلة على الأرض أو الماء.", skills: ["Transport", "وسائل النقل"] },
        { q: "ما الماضي من الفعل «see»؟", opts: ["saw", "seen", "sees", "seeing"], a: "saw", exp: "«see» فعل شاذ ماضيه saw أي رأى.", hint: "ماضٍ شاذ لا يتبع قاعدة ed.", skills: ["irregular past", "الماضي الشاذ"] },
        { q: "أي جملة تتحدث عن خطة غدًا للمستقبل؟", opts: ["We will ride a train tomorrow.", "We rode a train yesterday.", "We ride a train every day.", "We are riding a train now."], a: "We will ride a train tomorrow.", exp: "«will + مصدر» مع tomorrow للمستقبل: سنركب قطارًا غدًا.", skills: ["will", "المستقبل بـ will"] },
        { q: "ما معنى كلمة «travel»؟", opts: ["يسافر", "يسبح", "يركض", "يقرأ"], a: "يسافر", exp: "«travel» تعني يسافر من مكان إلى آخر.", skills: ["Travel plans", "خطط السفر"] },
        { q: "أي جملة ماضية صحيحة عن وسيلة نقل؟", opts: ["He took the train yesterday.", "He takes the train yesterday.", "He will take the train yesterday.", "He taking the train yesterday."], a: "He took the train yesterday.", exp: "«take» ماضيه الشاذ took، فنقول: ركب القطار أمس.", skills: ["irregular past", "الماضي الشاذ"] },
        { kind: "tf", q: "True or False: Vegetables are healthy food. (الخضار طعام صحي)", opts: ["صح", "خطأ"], a: "صح", exp: "الخضار «vegetables» طعام صحي مفيد للجسم.", skills: ["Healthy food", "الطعام الصحي"] },
        { kind: "tf", q: "True or False: A plane travels under the sea. (الطائرة تسافر تحت البحر)", opts: ["صح", "خطأ"], a: "خطأ", exp: "الطائرة «plane» تطير في السماء، وليس تحت البحر.", skills: ["Transport", "وسائل النقل"] },
        { kind: "tf", q: "True or False: We will visit Cairo next week. (سنزور القاهرة الأسبوع القادم)", opts: ["صح", "خطأ"], a: "صح", exp: "«will visit» للمستقبل، و«next week» تعني الأسبوع القادم.", skills: ["Travel plans", "خطط السفر"] },
        { q: "Every day I eat ___ food.", opts: ["healthy", "unhealthy", "fast", "sweet"], a: "healthy", exp: "الطعام الصحي «healthy food» مفيد لأجسامنا كل يوم.", hint: "صفة تعني مفيدًا للصحة.", skills: ["Healthy food", "الطعام الصحي"] },
        { q: "Yesterday she ___ a letter.", opts: ["wrote", "write", "writes", "writing"], a: "wrote", exp: "«write» فعل شاذ ماضيه wrote، مع yesterday أي كتبت أمس.", skills: ["irregular past", "الماضي الشاذ"] },
        { q: "Next month, we ___ by ship.", opts: ["will travel", "travelled", "travels", "travelling"], a: "will travel", exp: "مع «next month» للمستقبل نستخدم will travel أي سنسافر.", skills: ["will", "المستقبل بـ will"] }
      ]
    },
    g5: {
      term1: [
        { q: "ما معنى كلمة «airport»؟", opts: ["مطار", "محطة قطار", "ميناء", "فندق"], a: "مطار", exp: "«airport» تعني مطارًا، وهو مكان إقلاع الطائرات وهبوطها.", skills: ["Travelling in Egypt", "السفر في مصر"] },
        { q: "أي مكان نشتري منه تذاكر القطارات؟", opts: ["station", "museum", "hotel", "beach"], a: "station", exp: "«station» المحطة نشتري منها تذاكر القطارات ونركب منها.", hint: "مكان نركب منه القطار في مدينتي.", skills: ["Places in my town", "أماكن في مدينتي"] },
        { q: "ما معنى كلمة «museum»؟", opts: ["متحف", "مكتبة", "سوق", "مستشفى"], a: "متحف", exp: "«museum» تعني متحفًا نرى فيه آثار مصر القديمة.", skills: ["Places in my town", "أماكن في مدينتي"] },
        { q: "أي مدينة مصرية تقع على البحر الأحمر؟", opts: ["الغردقة", "الأقصر", "أسوان", "القاهرة"], a: "الغردقة", exp: "الغردقة مدينة سياحية على البحر الأحمر يزورها السائحون.", skills: ["Travelling in Egypt", "السفر في مصر"] },
        { q: "ما صيغة المقارنة الصحيحة للصفة «hot» عند المقارنة بين شيئين؟", opts: ["hotter", "hottest", "more hot", "hot"], a: "hotter", exp: "الصفة القصيرة «hot» نقارنها بـ hotter + than أي أكثر حرارة من، مثل: Aswan is hotter than Cairo.", hint: "المقارنة بين اثنين بصفة قصيرة نضيف er ثم than.", skills: ["comparatives", "المقارنات"] },
        { q: "ما الماضي من الفعل «visit»؟", opts: ["visited", "visitted", "visits", "visit"], a: "visited", exp: "«visit» فعل منتظم نضيف له ed فقط: visited أي زار.", skills: ["past simple", "الماضي البسيط"] },
        { q: "أي كلمة إنجليزية تعني «سوق»؟", opts: ["market", "library", "hospital", "school"], a: "market", exp: "«market» تعني سوقًا نشتري منه احتياجاتنا في المدينة.", skills: ["Places in my town", "أماكن في مدينتي"] },
        { q: "أي جملة مقارنة صحيحة؟", opts: ["My bag is heavier than yours.", "My bag is heavy than yours.", "My bag is heaviest than yours.", "My bag heavy is than yours."], a: "My bag is heavier than yours.", exp: "«heavy» تصبح heavier + than للمقارنة بين شيئين.", hint: "انتهاء الصفة بـ y يتحول إلى i ثم er.", skills: ["comparatives", "المقارنات"] },
        { kind: "tf", q: "True or False: Luxor is famous for its temples. (الأقصر مشهورة بمعابدها)", opts: ["صح", "خطأ"], a: "صح", exp: "الأقصر في صعيد مصر مشهورة بمعابدها الفرعونية العظيمة.", skills: ["Travelling in Egypt", "السفر في مصر"] },
        { kind: "tf", q: "True or False: A ticket is a kind of food. (التذكرة نوع من الطعام)", opts: ["صح", "خطأ"], a: "خطأ", exp: "«ticket» التذكرة نستخدمها للدخول أو السفر، وليست طعامًا.", skills: ["Tickets and hotels", "التذاكر والفنادق"] },
        { kind: "tf", q: "True or False: The Red Sea is in Egypt. (البحر الأحمر في مصر)", opts: ["صح", "خطأ"], a: "صح", exp: "البحر الأحمر يطل على مدن مصرية مثل الغردقة وشرم الشيخ.", skills: ["Travelling in Egypt", "السفر في مصر"] },
        { q: "We are travelling ___ train.", opts: ["by", "on", "at", "with"], a: "by", exp: "وسائل النقل تأتي مع by: by train أي بالقطار.", hint: "نستخدم by قبل وسائل النقل.", skills: ["A journey", "رحلة"] },
        { q: "Cairo is ___ than my town.", opts: ["bigger", "biggest", "big", "more big"], a: "bigger", exp: "«big» تصبح bigger + than عند المقارنة بين مكانين.", skills: ["comparatives", "المقارنات"] },
        { q: "Yesterday we ___ the pyramids.", opts: ["visited", "visit", "visits", "visiting"], a: "visited", exp: "مع yesterday نستخدم الماضي visited أي زرنا الأهرامات أمس.", skills: ["past simple", "الماضي البسيط"] }
      ],
      term2: [
        { q: "ما معنى كلمة «desert»؟", opts: ["صحراء", "غابة", "جزيرة", "واحة"], a: "صحراء", exp: "«desert» تعني صحراء واسعة جافة مثل الصحراء الغربية في مصر.", skills: ["Mountains and rivers", "الجبال والأنهار"] },
        { q: "ما معنى كلمة «fox»؟", opts: ["ثعلب", "ذئب", "أرنب", "ثعلب مائي"], a: "ثعلب", exp: "«fox» تعني ثعلبًا، وهو حيوان بري ذكي يعيش في البرية.", hint: "حيوان بري ذكي معروف بمكره.", skills: ["Wild animals", "الحيوانات البرية"] },
        { q: "أي رياضة تُمارس في الماء؟", opts: ["السباحة", "كرة القدم", "الملاكمة", "التنس"], a: "السباحة", exp: "السباحة «swimming» رياضة تُمارس في حمام السباحة أو البحر.", skills: ["Sports", "الرياضات"] },
        { q: "ما معنى كلمة «drawing»؟", opts: ["الرسم", "الغناء", "الكتابة", "الرقص"], a: "الرسم", exp: "«drawing» تعني الرسم، وهو هواية يحبها كثيرون.", skills: ["Hobbies", "الهوايات"] },
        { q: "ما صيغة المقارنة الصحيحة للصفة «fast»؟", opts: ["faster", "fastest", "more fast", "fastes"], a: "faster", exp: "الصفة القصيرة fast تصبح faster + than أي أسرع من.", hint: "للمقارنة بين اثنين نضيف er ثم than.", skills: ["comparatives", "المقارنات"] },
        { q: "أي جملة تفضيل صحيحة؟", opts: ["I prefer football to tennis.", "I prefer football than tennis.", "I prefer football from tennis.", "I prefers football to tennis."], a: "I prefer football to tennis.", exp: "نقول prefer ... to ... أي أفضّل كرة القدم على التنس.", hint: "بعد prefer نستخدم حرف الجر to لا than.", skills: ["preference", "التفضيل"] },
        { q: "ما معنى كلمة «forest»؟", opts: ["غابة", "صحراء", "جبل", "نهر"], a: "غابة", exp: "«forest» تعني غابة فيها أشجار كثيرة وحيوانات برية.", skills: ["Mountains and rivers", "الجبال والأنهار"] },
        { q: "أي جبل معروف يقع في سيناء بمصر؟", opts: ["جبل موسى", "جبل الأوليمب", "جبل إفرست", "جبل كليمنجارو"], a: "جبل موسى", exp: "جبل موسى في سيناء بمصر من الجبال المشهورة التي يزورها الناس.", skills: ["Mountains and rivers", "الجبال والأنهار"] },
        { kind: "tf", q: "True or False: Mountains are higher than hills. (الجبال أعلى من التلال)", opts: ["صح", "خطأ"], a: "صح", exp: "الجبال «mountains» أعلى بكثير من التلال الصغيرة.", skills: ["Mountains and rivers", "الجبال والأنهار"] },
        { kind: "tf", q: "True or False: Football is played in water. (كرة القدم تُلعب في الماء)", opts: ["صح", "خطأ"], a: "خطأ", exp: "كرة القدم «football» تُلعب على الأرض في ملعب، لا في الماء.", skills: ["Sports", "الرياضات"] },
        { kind: "tf", q: "True or False: Swimming is a sport. (السباحة رياضة)", opts: ["صح", "خطأ"], a: "صح", exp: "السباحة «swimming» رياضة مائية مفيدة للجسم.", skills: ["Sports", "الرياضات"] },
        { q: "She prefers reading ___ drawing.", opts: ["to", "than", "from", "for"], a: "to", exp: "نقول prefer ... to ... أي تفضّل القراءة على الرسم.", hint: "حرف الجر الذي يأتي مع prefer هو to.", skills: ["preference", "التفضيل"] },
        { q: "Winter is ___ than summer.", opts: ["colder", "coldest", "more cold", "cold"], a: "colder", exp: "«cold» تصبح colder + than للمقارنة: الشتاء أبرد من الصيف.", skills: ["comparatives", "المقارنات"] },
        { q: "He likes ___. He draws pictures every day.", opts: ["drawing", "draw", "draws", "drew"], a: "drawing", exp: "بعد like نستخدم الفعل + ing فنقول likes drawing أي يحب الرسم.", skills: ["Hobbies", "الهوايات"] }
      ]
    },
    g6: {
      term1: [
        { q: "ما معنى كلمة «rubbish»؟", opts: ["قمامة", "كنز", "هدية", "طعام"], a: "قمامة", exp: "«rubbish» تعني قمامة يجب أن نرميها في مكانها ونعيد تدوير ما يصلح منها.", skills: ["Save our planet", "أنقذ كوكبنا"] },
        { q: "أي سلوك يحمي البيئة من التلوث؟", opts: ["زراعة الأشجار", "قطع الأشجار", "رمي القمامة في النهر", "تلويث الهواء"], a: "زراعة الأشجار", exp: "زراعة الأشجار تنظّف الهواء وتحمي البيئة من التلوث.", hint: "فكّر في السلوك المفيد للطبيعة.", skills: ["Save our planet", "أنقذ كوكبنا"] },
        { q: "ما معنى كلمة «invention»؟", opts: ["اختراع", "اكتشاف قديم", "لوحة فنية", "قصة خيالية"], a: "اختراع", exp: "«invention» تعني اختراعًا جديدًا يصنعه الإنسان ليفيد الناس.", skills: ["New inventions", "اختراعات جديدة"] },
        { q: "أي مما يلي مصدر طاقة متجدد ونظيف؟", opts: ["طاقة شمسية", "فحم", "بترول", "غاز طبيعي"], a: "طاقة شمسية", exp: "الطاقة الشمسية «solar energy» نظيفة ومتجددة من الشمس.", skills: ["Save our planet", "أنقذ كوكبنا"] },
        { q: "اختر المبني للمجهول الصحيح: They clean the beach every week.", opts: ["The beach is cleaned every week.", "The beach cleaned every week.", "The beach cleans every week.", "The beach was clean every week."], a: "The beach is cleaned every week.", exp: "المبني للمجهول في المضارع البسيط: is + التصريف الثالث cleaned.", hint: "نحتاج is ثم التصريف الثالث للفعل.", skills: ["simple passive", "المبني للمجهول البسيط"] },
        { q: "ما معنى كلمة «engineer»؟", opts: ["مهندس", "طبيب", "معلم", "طيار"], a: "مهندس", exp: "«engineer» تعني مهندسًا يصمم ويبني الجسور والمباني والآلات.", skills: ["Jobs of the future", "وظائف المستقبل"] },
        { q: "أي وظيفة مستقبل تعمل في الفضاء الخارجي؟", opts: ["astronaut", "doctor", "farmer", "driver"], a: "astronaut", exp: "«astronaut» رائد فضاء يسافر إلى الفضاء ويستكشف الكواكب.", hint: "وظيفة ترتبط بالصواريخ والفضاء.", skills: ["Jobs of the future", "وظائف المستقبل"] },
        { q: "أي جملة شرطية أولى صحيحة؟", opts: ["If it rains, we will stay at home.", "If it rains, we would stay at home.", "If it will rain, we stay at home.", "If it rained, we will stay at home."], a: "If it rains, we will stay at home.", exp: "الشرطية الأولى: If + مضارع بسيط ثم will + مصدر.", hint: "بعد If نستخدم المضارع البسيط لا will.", skills: ["first conditional", "الشرطية الأولى"] },
        { kind: "tf", q: "True or False: Recycling plastic saves energy. (تدوير البلاستيك يوفر الطاقة)", opts: ["صح", "خطأ"], a: "صح", exp: "إعادة تدوير البلاستيك «recycling» توفر الطاقة وتحمي البيئة.", skills: ["Save our planet", "أنقذ كوكبنا"] },
        { kind: "tf", q: "True or False: Pollution is good for health. (التلوث مفيد للصحة)", opts: ["صح", "خطأ"], a: "خطأ", exp: "التلوث «pollution» يضر الهواء والماء ويسبب أمراضًا.", skills: ["Save our planet", "أنقذ كوكبنا"] },
        { kind: "tf", q: "True or False: Solar energy comes from the sun. (الطاقة الشمسية تأتي من الشمس)", opts: ["صح", "خطأ"], a: "صح", exp: "«solar» تعني شمسيًّا، والطاقة الشمسية مصدرها الشمس.", skills: ["New inventions", "اختراعات جديدة"] },
        { q: "Plastic ___ recycled in many factories.", opts: ["is", "are", "am", "be"], a: "is", exp: "«Plastic» اسم مفرد غير معدود فنستخدم معه is والتصريف الثالث recycled للمبني للمجهول.", skills: ["simple passive", "المبني للمجهول البسيط"] },
        { q: "If we plant trees, the air ___ cleaner.", opts: ["will be", "would be", "been", "being"], a: "will be", exp: "شرطية أولى: If + مضارع plant ثم will be + صفة أي سيصبح الهواء أنظف.", hint: "في الشرطية الأولى نستخدم will في الجواب.", skills: ["first conditional", "الشرطية الأولى"] },
        { q: "A scientist ___ new things to help people.", opts: ["invents", "invent", "inventing", "invented"], a: "invents", exp: "الفاعل المفرد scientist يأخذ الفعل مضافًا إليه s في المضارع أي يخترع.", skills: ["New inventions", "اختراعات جديدة"] }
      ],
      term2: [
        { q: "ما معنى كلمة «famous»؟", opts: ["مشهور", "مجهول", "كسول", "ضعيف"], a: "مشهور", exp: "«famous» تعني مشهورًا معروفًا لدى الناس.", skills: ["Famous Egyptians", "مصريون مشهورون"] },
        { q: "اختر المبني للمجهول في الماضي: They built the dam in 1960.", opts: ["The dam was built in 1960.", "The dam is built in 1960.", "The dam builds in 1960.", "The dam building in 1960."], a: "The dam was built in 1960.", exp: "المبني للمجهول للماضي: was + التصريف الثالث built أي بُني السد.", hint: "حدث ماضٍ، فنحتاج was مع التصريف الثالث.", skills: ["simple passive", "المبني للمجهول البسيط"] },
        { q: "ما ضمير المفعول المناسب للاسم Ali؟", opts: ["him", "he", "his", "himself"], a: "him", exp: "ضمائر المفعول به للمذكر الغائب هي «him» أي ـه.", hint: "نبحث عن ضمير مفعول به لا فاعل.", skills: ["pronouns", "الضمائر"] },
        { q: "أي جملة شرطية أولى صحيحة عن المذاكرة والنجاح؟", opts: ["If you study hard, you will pass.", "If you study hard, you would pass.", "If you will study hard, you pass.", "If you studied hard, you will pass."], a: "If you study hard, you will pass.", exp: "الشرطية الأولى: If + مضارع بسيط study ثم will + مصدر pass.", hint: "بعد If مضارع بسيط، وفي النتيجة will.", skills: ["first conditional", "الشرطية الأولى"] },
        { q: "ما معنى كلمة «brave»؟", opts: ["شجاع", "جبان", "هادئ", "سريع"], a: "شجاع", exp: "«brave» تعني شجاعًا لا يخاف ويواجه الخطر بشجاعة.", skills: ["Famous Egyptians", "مصريون مشهورون"] },
        { q: "أي عالم مصري مشهور حصل على جائزة نوبل في الكيمياء؟", opts: ["أحمد زويل", "محمد علي", "سعد زغلول", "طلعت حرب"], a: "أحمد زويل", exp: "أحمد زويل عالم مصري مشهور حصل على نوبل في الكيمياء لاكتشافه الفيمتوثانية.", hint: "عالم كيمياء مصري معاصر مشهور عالميًّا.", skills: ["Famous Egyptians", "مصريون مشهورون"] },
        { q: "ما الضمير الفاعل المناسب للاسم Sara في بداية الجملة؟", opts: ["She", "Her", "Hers", "Herself"], a: "She", exp: "«She» هي ضمير الفاعل للمفرد المؤنث الغائب مثل Sara.", skills: ["pronouns", "الضمائر"] },
        { q: "أي كلمة إنجليزية تعني «كوكب»؟", opts: ["planet", "star", "moon", "sky"], a: "planet", exp: "«planet» تعني كوكبًا مثل الأرض والمريخ يدور حول الشمس.", skills: ["Egypt and the world", "مصر والعالم"] },
        { kind: "tf", q: "True or False: Ahmed Zewail was a famous Egyptian scientist. (أحمد زويل عالم مصري مشهور)", opts: ["صح", "خطأ"], a: "صح", exp: "أحمد زويل عالم مصري مشهور عالميًّا في الكيمياء.", skills: ["Famous Egyptians", "مصريون مشهورون"] },
        { kind: "tf", q: "True or False: Plastic disappears quickly in nature. (البلاستيك يختفي بسرعة في الطبيعة)", opts: ["صح", "خطأ"], a: "خطأ", exp: "البلاستيك يبقى في الطبيعة مئات السنين، لذلك نعيد تدويره بدلًا من التخلص منه.", skills: ["Save our planet", "أنقذ كوكبنا"] },
        { kind: "tf", q: "True or False: Reading improves our minds. (القراءة تنمي عقولنا)", opts: ["صح", "خطأ"], a: "صح", exp: "«Reading» القراءة توسع مداركنا وتنمي عقولنا بمعلومات جديدة.", skills: ["Reading for fun", "القراءة للمتعة"] },
        { q: "These books are for ___.", opts: ["us", "we", "our", "ours"], a: "us", exp: "بعد حرف الجر for نستخدم ضمير المفعول «us» أي لنا.", hint: "بعد حروف الجر تأتي ضمائر المفعول لا الفاعل.", skills: ["pronouns", "الضمائر"] },
        { q: "The letter ___ written yesterday.", opts: ["was", "is", "are", "be"], a: "was", exp: "مع yesterday للماضي المبني للمجهول نقول was + written أي كُتبت أمس.", skills: ["simple passive", "المبني للمجهول البسيط"] },
        { q: "If it is sunny tomorrow, we ___ to the beach.", opts: ["will go", "went", "goes", "would go"], a: "will go", exp: "شرطية أولى عن غدًا: will go أي سنذهب إلى الشاطئ.", hint: "النتيجة في الشرطية الأولى تبدأ بـ will.", skills: ["first conditional", "الشرطية الأولى"] }
      ]
    }
  },
  order: {
    g1: [
      { parts: ["She", "likes", "apples"], exp: "هي تحب التفاح: فاعل + فعل + مفعول." },
      { parts: ["I", "like", "bananas"], exp: "أنا أحب الموز: ضمير المتكلم ثم الفعل ثم الاسم." },
      { parts: ["This", "is", "red"], exp: "هذا أحمر: «This is» للمفرد القريب ثم الصفة." },
      { parts: ["That", "is", "big"], exp: "ذلك كبير: «That is» للمفرد البعيد ثم الصفة." },
      { parts: ["The", "cat", "sleeps"], exp: "القطة تنام: أداة تعريف + فاعل + فعل." },
      { parts: ["My", "dog", "runs"], exp: "كلبي يجري: صفة ملكية + فاعل + فعل." }
    ],
    g2: [
      { parts: ["The", "cat", "is", "small"], exp: "القطة صغيرة: فاعل + is + صفة." },
      { parts: ["I", "go", "to", "school"], exp: "أنا أذهب إلى المدرسة: فعل + to + مكان." },
      { parts: ["She", "is", "happy"], exp: "هي سعيدة: فاعل مؤنث + is + صفة مشاعر." },
      { parts: ["We", "like", "cheese"], exp: "نحن نحب الجبن: فاعل جمع + فعل + طعام." },
      { parts: ["He", "reads", "books"], exp: "هو يقرأ الكتب: He يأخذ الفعل + s." },
      { parts: ["It", "is", "rainy", "today"], exp: "الطقس ممطر اليوم: It is للطقس + صفة + ظرف زمان." }
    ],
    g3: [
      { parts: ["She", "is", "reading", "now"], exp: "هي تقرأ الآن: مضارع مستمر is + فعل ing + now." },
      { parts: ["They", "have", "got", "a", "kite"], exp: "لديهم طائرة ورقية: have got للجمع ثم مفعول مفرد." },
      { parts: ["He", "is", "playing", "football"], exp: "هو يلعب كرة القدم الآن: is + playing." },
      { parts: ["We", "eat", "bread", "for", "breakfast"], exp: "نأكل الخبز في الإفطار: فعل + مفعول + for + وجبة." },
      { parts: ["The", "monkey", "is", "eating"], exp: "القرد يأكل: فاعل + is + فعل ing." },
      { parts: ["I", "have", "got", "two", "eggs"], exp: "لديّ بيضتان: have got + عدد + اسم جمع." }
    ],
    g4: [
      { parts: ["We", "visited", "a", "village", "yesterday"], exp: "زرنا قرية أمس: ماضٍ منتظم visited مع yesterday." },
      { parts: ["She", "bought", "vegetables", "at", "the", "market"], exp: "اشترت خضارًا في السوق: ماضٍ شاذ bought." },
      { parts: ["I", "will", "travel", "by", "train", "tomorrow"], exp: "سأسافر بالقطار غدًا: will + مصدر + by train + tomorrow." },
      { parts: ["The", "wind", "blew", "strongly", "yesterday"], exp: "هبّت الرياح بقوة أمس: ماضٍ شاذ blew." },
      { parts: ["Farmers", "grow", "crops", "in", "villages"], exp: "الفلاحون يزرعون المحاصيل في القرى: مضارع للجمع." },
      { parts: ["We", "will", "visit", "the", "city", "tomorrow"], exp: "سنزور المدينة غدًا: will + مصدر + مكان + tomorrow." }
    ],
    g5: [
      { parts: ["Cairo", "is", "bigger", "than", "my", "town"], exp: "القاهرة أكبر من مدينتي: صفة مقارنة bigger + than." },
      { parts: ["We", "travelled", "to", "Luxor", "by", "train", "yesterday"], exp: "سافرنا إلى الأقصر بالقطار أمس: ماضٍ منتظم travelled." },
      { parts: ["The", "Nile", "is", "longer", "than", "many", "rivers"], exp: "النيل أطول من أنهار كثيرة: مقارنة longer + than." },
      { parts: ["She", "prefers", "swimming", "to", "drawing"], exp: "هي تفضّل السباحة على الرسم: prefer + ing + to + ing." },
      { parts: ["Football", "is", "more", "popular", "than", "tennis"], exp: "كرة القدم أكثر شعبية من التنس: more + صفة طويلة + than." },
      { parts: ["My", "bag", "is", "heavier", "than", "yours"], exp: "حقيبتي أثقل من حقيبتك: heavier + than + ضمير ملكية." }
    ],
    g6: [
      { parts: ["Plastic", "is", "recycled", "to", "protect", "the", "environment"], exp: "يُعاد تدوير البلاستيك لحماية البيئة: مبني للمجهول is recycled." },
      { parts: ["If", "we", "plant", "trees", "the", "air", "will", "be", "cleaner"], exp: "إذا زرعنا أشجارًا سيصبح الهواء أنظف: شرطية أولى If + مضارع وwill." },
      { parts: ["Books", "are", "written", "by", "famous", "Egyptian", "writers"], exp: "تُكتب الكتب بواسطة كتّاب مصريين مشهورين: are written للمجهول." },
      { parts: ["He", "gave", "the", "book", "to", "her", "yesterday"], exp: "أعطى الكتاب لها أمس: ماضٍ gave + ضمير مفعول her." },
      { parts: ["Solar", "energy", "will", "help", "us", "in", "the", "future"], exp: "ستساعدنا الطاقة الشمسية في المستقبل: will + مصدر + ضمير مفعول us." },
      { parts: ["If", "you", "recycle", "rubbish", "you", "will", "save", "energy"], exp: "إذا دوّرت القمامة ستوفر الطاقة: شرطية أولى كاملة." }
    ]
  },
  vocabExtra: {
    g1: [
      ["green", "أخضر", "🟢"],
      ["yellow", "أصفر", "🟡"],
      ["mother", "أم", "👩"],
      ["father", "أب", "👨"],
      ["sister", "أخت", "👧"],
      ["brother", "أخ", "👦"],
      ["lion", "أسد", "🦁"],
      ["monkey", "قرد", "🐒"],
      ["grapes", "عنب", "🍇"],
      ["orange", "برتقال", "🍊"]
    ],
    g2: [
      ["student", "تلميذ", "🧑‍🎓"],
      ["pencil", "قلم رصاص", "✏️"],
      ["notebook", "كرّاسة", "📓"],
      ["doctor", "طبيب", "🩺"],
      ["cow", "بقرة", "🐄"],
      ["sheep", "خروف", "🐑"],
      ["rainy", "ممطر", "🌧️"],
      ["kitchen", "مطبخ", "🍳"],
      ["bedroom", "غرفة نوم", "🛏️"],
      ["tired", "متعب", "😴"]
    ],
    g3: [
      ["egg", "بيضة", "🥚"],
      ["cheese", "جبن", "🧀"],
      ["juice", "عصير", "🧃"],
      ["toy", "لعبة", "🧸"],
      ["ball", "كرة", "⚽"],
      ["kite", "طائرة ورقية", "🪁"],
      ["giraffe", "زرافة", "🦒"],
      ["elephant", "فيل", "🐘"],
      ["monkey", "قرد", "🐵"],
      ["doll", "دمية", "🪆"]
    ],
    g4: [
      ["village", "قرية", "🏘️"],
      ["farmer", "فلاح", "👨‍🌾"],
      ["vegetable", "خضار", "🥕"],
      ["dentist", "طبيب أسنان", "🦷"],
      ["bus", "حافلة", "🚌"],
      ["train", "قطار", "🚆"],
      ["plane", "طائرة", "✈️"],
      ["travel", "يسافر", "🧳"],
      ["healthy", "صحي", "🥗"],
      ["tomorrow", "غدًا", "🌅"]
    ],
    g5: [
      ["airport", "مطار", "🛫"],
      ["station", "محطة", "🚉"],
      ["museum", "متحف", "🏛️"],
      ["market", "سوق", "🛒"],
      ["library", "مكتبة", "📚"],
      ["forest", "غابة", "🌲"],
      ["desert", "صحراء", "🏜️"],
      ["tiger", "نمر", "🐅"],
      ["football", "كرة قدم", "⚽"],
      ["swimming", "سباحة", "🏊"]
    ],
    g6: [
      ["planet", "كوكب الأرض", "🌍"],
      ["tree", "شجرة", "🌳"],
      ["rubbish", "قمامة", "🗑️"],
      ["solar", "شمسي", "☀️"],
      ["invention", "اختراع", "💡"],
      ["engineer", "مهندس", "👷"],
      ["astronaut", "رائد فضاء", "👨‍🚀"],
      ["famous", "مشهور", "⭐"],
      ["brave", "شجاع", "🦁"],
      ["clean", "نظيف", "🧹"]
    ]
  }
};
