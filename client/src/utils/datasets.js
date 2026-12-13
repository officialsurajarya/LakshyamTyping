export const PRACTICE_DATASETS = {
  en: {
    random_letters: [
      'asdf jkl; fjdk slaf ghfj dksla asdf jkl; qwer uiop zxcv bnm, asdf jkl;',
      'fjgh dksla tyru eiwo qpal vmbn cnxz asdf jkl; fjdk slaf ghfj dksla',
    ],
    words: [
      'focus rhythm keyboard practice accuracy speed fluency progress balance master target energy clarity momentum steady agile nimble fluent skill growth daily',
      'academy typing challenge trophy streak vector matrix horizon precision system project engine design module record player winner sprint defender',
    ],
    sentences: [
      'Touch typing turns the keyboard into a seamless bridge between your thoughts and the screen. Keep your fingers anchored on the home row and focus on steady rhythm.',
      'Consistent daily practice builds lasting muscle memory. Accuracy always comes before speed—when your fingers stop hesitating, your WPM rises effortlessly.',
    ],
    paragraphs: [
      'Lakshyam Typing combines structured ten-level lessons, interactive arcade games, and adaptive analytics to help learners build real-world typing mastery. Whether you are preparing for competitive exams, writing code, or drafting executive reports, disciplined finger placement and calm pacing deliver reliable velocity without fatigue.',
      'Great typists read two or three words ahead while maintaining relaxed wrists and light keystrokes. Tracking weak keys and error patterns lets you fix recurring habits in minutes rather than repeating the same mistakes across thousands of words.',
    ],
    numbers: [
      '1024 2026 365 404 5173 8080 99.5 14.8 2500 7890 12345 67890 42 100 2048 31415',
      '2026-12-10 09:45 18:30 5000 1947 88.9 75.2 300 450 9123 6400 1080 4096',
    ],
    symbols: [
      'user@typemaster.app #1 $49.99 98.5% (a + b) = c! [index] {key: value} && || != >= <=',
      'https://typemaster.app/api?lang=en&mode=pro #2026 $120.00 (15% off) *bold* _italic_',
    ],
  },
  hi: {
    random_letters: [
      'अ आ इ ई उ ऊ ए ऐ ओ औ क ख ग घ च छ ज झ त थ द ध न प फ ब भ म य र ल व श ष स ह',
      'क ल म न र स प त क ल म न आ इ ई उ ऊ ा ि ी ु ू े ै ो ौ ं ्',
    ],
    words: [
      'नमस्ते भारत शिक्षा अभ्यास सफलता प्रगति कंप्यूटर कीबोर्ड विकास समाज संस्कृति परिवार विद्यार्थी मेहनत संकल्प गौरव किताब सूरज संगीत विज्ञान परिश्रम',
      'शुद्धता गति एकाग्रता नियमित अनुभव भविष्य विश्वास शांति भाषा विशेष संदेश किसान सैनिक विद्यालय अध्ययन परीक्षा लेखन कौशल',
    ],
    sentences: [
      'नियमित अभ्यास से हिंदी टाइपिंग की गति और शुद्धता दोनों बढ़ती हैं। सही उंगली की स्थिति और एकाग्रता आपको तेज़ और सटीक टाइपिस्ट बनाती है।',
      'शिक्षा और विज्ञान के क्षेत्र में निरंतर परिश्रम से राष्ट्र की प्रगति होती है। मात्राओं और संयुक्ताक्षरों का धैर्यपूर्वक अभ्यास करें।',
    ],
    paragraphs: [
      'डिजिटल शिक्षा ने ज्ञान को प्रत्येक विद्यार्थी तक पहुँचाया है। हिंदी टाइपिंग सीखने के लिए अपने ऑपरेटिंग सिस्टम में इनस्क्रिप्ट या फोनेटिक कीबोर्ड का चयन करें और प्रतिदिन पंद्रह मिनट का केंद्रित अभ्यास करें। धीरे-धीरे आपकी शुद्धता और गति दोनों में उल्लेखनीय सुधार होगा।',
      'प्रतियोगी परीक्षाओं और आधुनिक कार्यालयों में शुद्ध और द्रुत हिंदी लेखन एक अत्यंत उपयोगी कौशल है। शांत मन, उचित विराम चिह्न और नियमित अभ्यास से आप किसी भी लक्ष्य को सरलता से प्राप्त कर सकते हैं।',
    ],
    numbers: [
      'दिनांक 10/12/2026 समय 10:30 कुल 100% लक्ष्य 40 शब्द प्रति मिनट क्रमांक 2048 5173 9876',
      'वर्ष 2026 अंक 95.5% दूरी 120 किमी संख्या 1234 5678 9012 450 750 1000',
    ],
    symbols: [
      'क्या आप तैयार हैं? हाँ! गति: 45 WPM, शुद्धता: 96% (स्तर-10)। सूचना: 24/7 सहायता उपलब्ध।',
      'विषय: हिंदी टाइपिंग अभ्यास—लक्ष्य (95% शुद्धता), समय: 15 मिनट; परिणाम: उत्कृष्ट!',
    ],
  },
};

export const GAME_WORD_POOLS = {
  en: {
    homeRow: ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';'],
    easy: [
      'cat', 'sun', 'key', 'run', 'top', 'red', 'win', 'dog', 'hat', 'cup',
      'box', 'pen', 'sky', 'map', 'bus', 'fly', 'joy', 'day', 'tea', 'bag',
      'car', 'fan', 'ice', 'jam', 'net', 'owl', 'toy', 'van', 'zoo', 'bed',
      'fast', 'code', 'play', 'home', 'type', 'star', 'wave', 'glow', 'book', 'rain',
      'tree', 'bird', 'moon', 'gold', 'blue', 'cool', 'cake', 'lamp', 'door', 'hand',
    ],
    medium: [
      'apple', 'smile', 'water', 'light', 'green', 'happy', 'music', 'cloud', 'river', 'stone',
      'table', 'chair', 'paper', 'clock', 'train', 'bread', 'plant', 'beach', 'clean', 'fresh',
      'smart', 'quick', 'learn', 'focus', 'dream', 'peace', 'tiger', 'eagle', 'grape', 'lemon',
      'typing', 'planet', 'shield', 'rocket', 'sprint', 'master', 'energy', 'arcade', 'steady', 'bright',
    ],
    hard: ['keyboard', 'precision', 'velocity', 'champion', 'algorithm', 'endurance', 'bilingual', 'analytics', 'lightning', 'momentum', 'framework'],
    sentences: [
      'Practice daily to sharpen your typing speed.',
      'Accuracy builds effortless velocity over time.',
      'Keep your eyes on the screen and fingers relaxed.',
      'Lakshyam Typing makes bilingual learning genuinely fun.',
      'Every clean keystroke strengthens muscle memory.',
    ],
    numbers: ['1024', '2026', '99.5%', '$49.99', '8080', '5173', '#404', '(12+8)', '24/7', '3.1415', '1947', '100%'],
  },
  hi: {
    homeRow: ['अ', 'आ', 'क', 'त', 'च', 'र', 'प', 'स', 'न', 'म'],
    easy: [
      'कल', 'जल', 'फल', 'घर', 'मन', 'वन', 'सब', 'कमल', 'नगर', 'सरल',
      'नाम', 'काम', 'राम', 'दिन', 'रात', 'नदी', 'हवा', 'फूल', 'पेड़', 'तारा',
      'हाथ', 'बाल', 'दूध', 'चाय', 'रोटी', 'सड़क', 'गाँव', 'शहर', 'खेल', 'गीत',
    ],
    medium: [
      'भारत', 'शिक्षा', 'सूरज', 'किताब', 'मेहनत', 'सफलता', 'प्रगति', 'संगीत',
      'अभ्यास', 'किसान', 'सैनिक', 'सुबह', 'शाम', 'बादल', 'बारिश', 'सपना',
      'दोस्त', 'परिवार', 'मदद', 'शांति', 'प्रकाश', 'जीवन', 'समय', 'लक्ष्य',
    ],
    hard: ['विश्वविद्यालय', 'संयुक्ताक्षर', 'व्यावसायिक', 'प्रतियोगिता', 'आत्मविश्वास', 'तकनीकी', 'परिश्रम', 'पर्यावरण', 'अनुशासन'],
    sentences: [
      'नियमित अभ्यास से हिंदी टाइपिंग सरल बन जाती है।',
      'सही तकनीक समय बचाती है और आत्मविश्वास बढ़ाती है।',
      'धैर्य और शुद्धता ही सच्ची सफलता की कुंजी हैं।',
      'शिक्षा और विज्ञान से राष्ट्र की प्रगति होती है।',
    ],
    numbers: ['2026', '100%', '95.5%', '10/12', '40-WPM', '24/7', '#10', '5173', '8080', '1947'],
  },
};


export const PARAGRAPH_BANK = {
  en: {
    easy: [
      'A calm morning walk helps clear your mind before a busy day begins. Keep your fingers relaxed on the home row and type each word with steady rhythm.',
      'Good typing habits start with proper posture and light keystrokes. Look at the screen instead of your hands so your muscle memory grows stronger.',
      'Reading a few pages of a good book every evening builds focus and patience. Small daily steps always lead to lasting progress over time.',
      'Fresh air and clean water keep your body active and your mind sharp. Take short breaks between practice sessions to rest your wrists.',
      'The sun rises early over the quiet hills and paints the sky with warm gold. Birds sing softly in the trees as the village wakes up.',
      'Learning a new skill takes patience and daily effort. Even ten minutes of focused practice each day will make your fingers faster and more accurate.',
      'Clean desks and quiet rooms make it easier to concentrate on your work. Keep your elbows at a comfortable angle while you type.',
      'Simple meals made with fresh vegetables give steady energy throughout the afternoon. Healthy routines support both study and work.',
      'A friendly smile can brighten someone else’s entire day. Kind words cost nothing yet leave a lasting mark on everyone around you.',
      'Raindrops tap gently against the window as warm tea cools on the table. Quiet evenings are ideal for practicing steady touch typing.',
      'Writing short notes by hand or keyboard helps organize your daily tasks. Clear goals turn big projects into simple steps.',
      'Music with a gentle beat can help you keep a smooth typing pace. Focus on hitting every key cleanly before trying to go faster.',
      'Children laugh as they fly bright kites across the open green field. The cool breeze carries their cheers high into the blue sky.',
      'Every expert typist once started slowly on the home row keys. Trust the process, stay patient, and celebrate every small improvement.',
      'Early mornings offer peaceful hours free from noise and distractions. Use that quiet time to build your speed and accuracy.',
      'Watering plants and tending a small garden teaches care and consistency. Growth happens quietly when you show up every single day.',
      'Packing your bag the night before saves time and stress in the morning. Good preparation makes every task feel smooth and easy.',
    ],
    medium: [
      'Touch typing turns the keyboard into a seamless bridge between your thoughts and the screen. Keep your 10 fingers anchored on the home row and aim for 45 WPM with 95% accuracy rather than rushing.',
      'Consistent daily practice of 15 to 20 minutes builds lasting muscle memory across all 4 rows of the keyboard. Accuracy of 96% always comes before speed because hesitant corrections slow down your overall flow.',
      'Great typists read 2 or 3 words ahead while maintaining relaxed wrists and light keystrokes. Tracking your top 5 weak keys and error patterns lets you fix recurring habits in under 10 minutes.',
      'Modern offices and remote teams rely on clear written communication every single hour. Typing at 50+ WPM allows you to capture ideas in real time during 30-minute meetings without losing your train of thought.',
      'When you encounter an unfamiliar word, slow down slightly to preserve clean keystrokes. Smooth transitions between left-hand and right-hand keys naturally boost your score from 35 to 60 words per minute.',
      'Preparing for competitive typing exams like SSC or CPCT requires both 15-minute endurance and calm concentration under a ticking clock. Regular 5-minute timed sessions train your mind to stay steady until 00:00.',
      'Good software engineers spend just as much time writing clear documentation as they do writing code. Fluent keyboard control helps you edit, refactor, and review 100+ lines of work effortlessly.',
      'Libraries remain timeless sanctuaries for curious learners seeking quiet focus. Surrounded by over 5,000 shelves of history, science, and literature, readers discover new ideas on every page.',
      'Balancing speed with precision is similar to playing a musical instrument well. If you rush through difficult passages, 3 or 4 mistakes pile up; if you keep a steady tempo, 55 WPM follows naturally.',
      'Digital classrooms have connected students from 28 states to mentors across the globe. Reliable typing skills empower learners to participate actively in online discussions and 2026 projects.',
      'Planning a weekend trip involves checking 08:30 train schedules, packing 2 light bags, and mapping 6 local landmarks. Organized checklists prevent last-minute surprises during travel.',
      'Sunlight filters through tall pine trees along the 12 km mountain trail, casting shifting shadows on the stones below. Hikers pause at 2,400 meters to take in the wide valley view.',
      'Financial literacy begins with tracking monthly expenses, saving at least 20% for an emergency fund, and avoiding impulsive purchases. Small disciplined choices compound into 10-year security.',
      'Teamwork thrives when all 8 members listen carefully, share credit generously, and meet 100% of deadlines reliably. Clear notes after each meeting keep everyone aligned on the next 3 steps.',
      'Studying a second language expands how you think and communicate with people from different backgrounds. Practicing both English and Hindi typing at 40+ WPM opens doors across diverse workplaces.',
      'Renewable solar and wind energy projects are transforming how 50+ cities power homes and transit networks. Clean technology investments in 2026 create sustainable jobs for future generations.',
      'Cooking a traditional meal from scratch requires 45 minutes of timing, patience, and attention to aroma and texture. Sharing that meal around a table brings 6 family members and friends closer together.',
    ],
    hard: [
      'Lakshyam Typing combines structured 10-level lessons, interactive arcade drills, and adaptive analytics to deliver measurable typing mastery. Whether preparing for SSC/CPCT exams or coding at 75+ WPM, disciplined posture beats raw speed.',
      'In 2026, distributed engineering teams ship production releases across time zones using automated CI/CD pipelines, pull-request reviews, and strict SLA monitoring (99.95% uptime). Precision in commands like `git rebase -i` prevents costly rollbacks.',
      'Statistical analysis of 10,000+ typing sessions reveals a clear pattern: learners who maintain >= 96% accuracy during Weeks 1-3 surpass 65 WPM 40% faster than peers who rush at 82% accuracy.',
      'Quarterly financial summaries—revenue ($148,500), operating margin (24.8%), and R&D allocation (18.2%)—demand zero-error data entry. One misplaced decimal point or bracket `[#404]` can skew an entire forecast!',
      'Cybersecurity specialists audit zero-trust networks, TLS 1.3 handshakes, and rate-limited REST endpoints (`/api/v2/auth`) to block credential-stuffing attacks before they reach core databases.',
      'High-frequency keyboard fluency depends on minimizing finger travel distance: keep thumbs hovering over Spacebar, anchor index fingers on F/J bumps, and execute Shift+Symbol combos (`@`, `#`, `$`, `%`, `&`) without looking down.',
      'During peak exam simulations (15-minute endurance tests), mental fatigue often causes transposition errors like "teh" or "hte". Micro-pauses of 0.2s between complex clauses restore rhythm and protect net WPM.',
      'Urban planners designing smart transit corridors balance electric bus fleets, real-time GPS telemetry, and dynamic fare pricing ($1.50-$4.75) to cut peak-hour congestion by 28% across metropolitan districts.',
      'Modern compilers optimize abstract syntax trees, inline hot functions, and eliminate dead branches before emitting machine code. Understanding memory layout—stack vs. heap—helps developers write cache-friendly algorithms.',
      'Climate scientists analyzing Antarctic ice-core samples compare CO2 concentrations (ppm) across 800,000-year intervals, correlating atmospheric shifts with oceanic current cycles and solar irradiance.',
      'Legal and medical transcriptionists routinely process 80-95 WPM with >= 98.5% accuracy while formatting Latin terminology, dosage figures (e.g., 250mg/12h), and verbatim witness statements.',
      'Microservice architectures decouple billing, notifications, and search indexing via asynchronous message queues; however, idempotency keys and dead-letter queues are essential when network partitions occur.',
      'Competitive typists warm up with alternating-hand bigrams ("fj", "dk", "sl", "gh") before tackling dense prose containing em-dashes—parentheses (like these)—and mixed alphanumeric codes like TM-2026-A9F4.',
      'Supply-chain resilience improved in Q4 after warehouses adopted RFID barcode scanners, predictive demand models, and automated restocking thresholds (min: 250 units; max: 5,000 units) across 14 regional hubs.',
      'Bilingual digital publishing requires seamless Unicode normalization (NFC vs. NFD), grapheme-cluster segmentation (`Intl.Segmenter`), and careful typography so Devanagari matras render crisply beside Latin text.',
      'As artificial intelligence automates routine boilerplate, human judgment, crisp writing, and rapid keyboard execution become even greater force multipliers for researchers, creators, and analysts.',
    ],
  },
  hi: {
    easy: [
      'सुबह की ताज़ी हवा और शांत वातावरण मन को प्रसन्न रखते हैं। रोज़ दस मिनट अभ्यास करने से आपकी टाइपिंग गति और शुद्धता दोनों में सुधार होता है।',
      'सही मुद्रा में बैठकर और स्क्रीन की ओर देखकर टाइप करने से उंगलियों को अक्षरों की सही जगह याद हो जाती है। धैर्य से अभ्यास जारी रखें।',
      'किताबें पढ़ना हमें नया ज्ञान और सही दिशा देता है। हर दिन कुछ नया सीखने की आदत जीवन को सफल और सुंदर बनाती है।',
      'मेहनत और नियमित अभ्यास से कोई भी कठिन कार्य सरल बन जाता है। बिना घबराए एक समान लय में कुंजियाँ दबाने का प्रयास करें।',
      'खेतों में हरियाली और आकाश में उड़ते पक्षी मन को शांति देते हैं। प्रकृति का सम्मान करना और उसकी रक्षा करना हमारा कर्तव्य है।',
      'साफ-सुथरी मेज़ और शांत कमरा पढ़ाई में एकाग्रता बढ़ाते हैं। टाइप करते समय अपनी कलाइयों को हल्का और आरामदायक रखें।',
      'फल और हरी सब्ज़ियाँ शरीर को स्वस्थ और ऊर्जावान बनाती हैं। समय पर भोजन और पर्याप्त नींद अच्छे स्वास्थ्य की कुंजी हैं।',
      'मीठी वाणी और विनम्र व्यवहार से सबका दिल जीता जा सकता है। दूसरों की मदद करने से मन को सच्चा संतोष मिलता है।',
      'शाम के समय बगीचे में टहलना दिन भर की थकान दूर कर देता है। छोटे-छोटे नियम जीवन में बड़ा बदलाव लाते हैं।',
      'हर सफल व्यक्ति ने शुरुआत छोटे कदमों से ही की है। अपनी गलतियों से सीखें और कल से बेहतर बनने का प्रयास करें।',
      'बारिश की बूंदें धरती की प्यास बुझाती हैं और चारों ओर खुशहाली लाती हैं। किसान प्रसन्न होकर नई फसल की तैयारी करते हैं।',
      'समय का सही उपयोग करने वाले लोग अपने लक्ष्य तक जल्दी पहुँचते हैं। आज का काम कल पर टालने की आदत छोड़ दें।',
      'संगीत सुनना मन को शांत करता है और तनाव कम करता है। लय के साथ काम करने से कार्य की गुणवत्ता बढ़ती है।',
      'माता-पिता और गुरुजनों का आशीर्वाद हमें आगे बढ़ने की शक्ति देता है। सदा सत्य बोलें और ईमानदारी के मार्ग पर चलें।',
      'सुबह जल्दी उठने से दिन लंबा और उपयोगी लगता है। शांत समय में किया गया अभ्यास अधिक फलदायी होता है।',
      'मित्रों के साथ समय बिताने से खुशी बढ़ती है और चिंता कम होती है। सच्चे दोस्त कठिन समय में हमेशा साथ देते हैं।',
      'पेड़ लगाना और पानी बचाना आने वाली पीढ़ियों के लिए सबसे बड़ा उपहार है। स्वच्छ वातावरण से ही स्वस्थ समाज बनता है।',
    ],
    medium: [
      'नियमित 20 मिनट के अभ्यास से हिंदी टाइपिंग की गति 35 WPM और शुद्धता 95% तक तेजी से बढ़ती है। सही उंगली की स्थिति और एकाग्रता आपको एक कुशल टाइपिस्ट बनाती है।',
      'डिजिटल शिक्षा ने ज्ञान को 28 राज्यों और प्रत्येक विद्यार्थी तक पहुँचाया है। इनस्क्रिप्ट या फोनेटिक कीबोर्ड का 15 दिन का नियमित अभ्यास कार्यक्षमता बढ़ाता है।',
      'शिक्षा और विज्ञान के क्षेत्र में निरंतर परिश्रम से ही वर्ष 2026 में राष्ट्र की वास्तविक प्रगति होती है। मात्राओं और संयुक्ताक्षरों का धैर्यपूर्वक अभ्यास करें।',
      'प्रतियोगी परीक्षाओं (SSC, CPCT) और आधुनिक कार्यालयों में 96% शुद्ध और द्रुत हिंदी लेखन एक अत्यंत उपयोगी कौशल है। शांत मन से सटीक टाइपिंग का अभ्यास करें।',
      'यदि किसी कठिन शब्द पर आपकी गति 40 से 25 WPM पर धीमी हो जाए तो घबराएँ नहीं, बल्कि 100% शुद्धता बनाए रखें। सही अभ्यास से गति अपने आप बढ़ने लगती है।',
      'पुस्तकालय ज्ञान के वे मंदिर हैं जहाँ 10,000 से अधिक इतिहास, विज्ञान और साहित्य की पुस्तकें सुरक्षित रहती हैं। रोज़ 30 मिनट पढ़ने की आदत सोच को व्यापक बनाती है।',
      'प्रौद्योगिकी के विकास ने आज दुनिया को एक छोटे गाँव में बदल दिया है। इंटरनेट के माध्यम से हम 24 घंटे घर बैठे नए कौशल सीख सकते हैं।',
      'सफल टीमवर्क के लिए सभी 5 सदस्यों में आपसी संवाद, समय की पाबंदी और एक-दूसरे के विचारों का सम्मान अत्यंत आवश्यक है। मिलकर काम करने से कठिन लक्ष्य भी आसान हो जाते हैं।',
      'पर्यावरण संरक्षण केवल सरकार की नहीं बल्कि प्रत्येक 100% जागरूक नागरिक की जिम्मेदारी है। 30% ऊर्जा और जल की बचत करके हम धरती को सुरक्षित रख सकते हैं।',
      'आर्थिक समझदारी की शुरुआत मासिक बजट बनाने और 20% बचत करने से होती है। छोटी-छोटी बचत 10 साल में भविष्य का बड़ा सहारा बनती है।',
      'यात्रा करने से हमें विभिन्न संस्कृतियों, 22 भाषाओं और परंपराओं को करीब से जानने का अवसर मिलता है। नए अनुभव जीवन को समृद्ध बनाते हैं।',
      'स्वास्थ्य और फिटनेस के लिए प्रतिदिन 45 मिनट व्यायाम तथा संतुलित आहार आवश्यक है। स्वस्थ शरीर में ही स्वस्थ और रचनात्मक मस्तिष्क का निवास होता है।',
      'समाचार पत्र और विश्वसनीय लेख पढ़ने से सामान्य ज्ञान बढ़ता है और भाषा पर पकड़ मजबूत होती है। प्रतिदिन 15 मिनट लिखने का अभ्यास अवश्य करें।',
      'कंप्यूटर पर कार्य करते समय प्रत्येक 30 मिनट बाद आँखों को 2 मिनट का विश्राम देना चाहिए। सही रोशनी और 50 सेमी की उचित दूरी आँखों की सुरक्षा करती है।',
      'सौर ऊर्जा और पवन ऊर्जा जैसे स्वच्छ विकल्प वर्ष 2030 तक भविष्य की 60% ऊर्जा जरूरतों को पूरा करने में महत्वपूर्ण भूमिका निभा रहे हैं।',
      'लोकतंत्र की मजबूती जागरूक नागरिकों और उनके कर्तव्यनिष्ठ योगदान पर निर्भर करती है। शिक्षा समाज में 100% समानता और प्रगति लाती है।',
      'कठिन परिस्थितियों में धैर्य और आत्मविश्वास बनाए रखना ही सच्ची सफलता की पहचान है। निरंतर 365 दिन के प्रयास से हर बाधा पार की जा सकती है।',
    ],
    hard: [
      'लक्ष्यम टाइपिंग के दस-स्तरीय पाठ्यक्रम, संवादात्मक खेलों और एआई विश्लेषण की सहायता से आप हिंदी एवं अंग्रेज़ी दोनों भाषाओं में 98% शुद्धता के साथ उत्कृष्ट गति प्राप्त कर सकते हैं।',
      'सरकारी परीक्षाओं (CPCT, SSC, राज्य स्तरीय क्लर्क) में सफल होने के लिए 15 मिनट की निरंतर टाइपिंग में संयुक्ताक्षरों—जैसे क्ष, त्र, ज्ञ, श्र तथा हल् चिह्न (्)—पर पूर्ण नियंत्रण आवश्यक है।',
      'आधुनिक सूचना प्रौद्योगिकी, कृत्रिम बुद्धिमत्ता (AI) और क्लाउड कंप्यूटिंग ने प्रशासनिक कार्यों को अत्यंत पारदर्शी एवं त्वरित बना दिया है; वर्ष 2026 में डिजिटल दक्षता अनिवार्य है।',
      'सांख्यिकीय विश्लेषण से स्पष्ट होता है कि जो विद्यार्थी प्रारंभिक तीन सप्ताह तक 96% से अधिक शुद्धता बनाए रखते हैं, वे आगे चलकर 45+ WPM की गति सहजता से प्राप्त कर लेते हैं।',
      'पर्यावरणीय संतुलन बनाए रखने हेतु कार्बन उत्सर्जन में 35% कटौती, वृक्षारोपण अभियान (10,000+ पौधे) तथा पुनर्चक्रण प्रणालियों का प्रभावी क्रियान्वयन समय की सबसे बड़ी आवश्यकता है।',
      'यूनिकोड देवनागरी मानकीकरण (UTF-8) के कारण आज विभिन्न सॉफ्टवेयर और वेबसाइटों पर हिंदी सामग्री बिना किसी फ़ॉन्ट त्रुटि के स्पष्ट रूप से प्रदर्शित एवं संपादित की जा सकती है।',
      'वित्तीय प्रतिवेदन तैयार करते समय सटीक आंकड़ों—जैसे ₹1,25,400 का बजट, 18.5% वार्षिक वृद्धि तथा क्रम संख्या #2026—को बिना किसी टंकण त्रुटि के दर्ज करना अत्यंत महत्वपूर्ण होता है।',
      'अंतरिक्ष अनुसंधान के क्षेत्र में भारतीय वैज्ञानिकों ने उपग्रह प्रक्षेपण, चंद्र अन्वेषण और दूरसंवेदी तकनीकों में उल्लेखनीय उपलब्धियाँ हासिल कर वैश्विक स्तर पर गौरव बढ़ाया है।',
      'प्रभावी नेतृत्व का अर्थ केवल निर्देश देना नहीं, बल्कि विषम परिस्थितियों में टीम का मनोबल बढ़ाना, स्पष्ट रणनीति तैयार करना और उत्तरदायित्व के साथ निर्णय लेना भी है।',
      'भाषाई विविधता वाले भारत में द्विभाषी संवाद कौशल—अंग्रेज़ी तथा हिंदी दोनों में कुशलता—प्रशासन, पत्रकारिता, शिक्षण और तकनीक के क्षेत्रों में व्यापक अवसर प्रदान करता है।',
      'साइबर सुरक्षा विशेषज्ञ नेटवर्क प्रणाली, एन्क्रिप्शन प्रोटोकॉल और बहु-चरणीय प्रमाणीकरण (2FA) के माध्यम से संवेदनशील डेटा को अनधिकृत पहुंच से सुरक्षित रखते हैं।',
      'संविधान में निहित मौलिक अधिकारों एवं कर्तव्यों की समझ प्रत्येक नागरिक को न्याय, स्वतंत्रता और बंधुत्व के मूल्यों के प्रति सजग तथा उत्तरदायी बनाती है।',
      'उच्च गति टाइपिंग में दक्षता प्राप्त करने के लिए अनावश्यक बैकस्पेस से बचें, विराम चिह्नों (। , ? ! —) का सही प्रयोग करें और प्रत्येक अनुच्छेद के बाद अपनी त्रुटियों की समीक्षा करें।',
      'स्मार्ट शहरी परिवहन परियोजनाओं में इलेक्ट्रिक बसों, डिजिटल टिकटिंग और वास्तविक समय यातायात प्रबंधन से प्रदूषण तथा ईंधन की खपत में उल्लेखनीय कमी दर्ज की गई है।',
      'वैज्ञानिक दृष्टिकोण हमें किसी भी तथ्य को प्रमाण, तर्क और प्रयोग की कसौटी पर परखने की प्रेरणा देता है, जिससे अंधविश्वास दूर होता है और नवाचार को बढ़ावा मिलता है।',
      'निरंतर स्वाध्याय, समय प्रबंधन और सकारात्मक सोच के साथ किया गया परिश्रम व्यक्ति को न केवल व्यावसायिक सफलता दिलाता है, बल्कि समाज के लिए प्रेरणास्रोत भी बनाता है।',
    ],
  },
};

export const pickRandomParagraph = (language = 'en', level = 'easy', excludeIndex = -1) => {
  const langBank = PARAGRAPH_BANK[language] || PARAGRAPH_BANK.en;
  const pool = langBank[level] || langBank.easy;
  if (!pool || pool.length === 0) return { text: '', index: 0 };
  if (pool.length === 1) return { text: pool[0], index: 0 };

  let nextIdx = Math.floor(Math.random() * pool.length);
  if (nextIdx === excludeIndex) {
    nextIdx = (nextIdx + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length;
  }
  return { text: pool[nextIdx], index: nextIdx };
};
