// Every lab pairs a controlled example with a documented application and a decision.
const comparisons = [
  {
    question: "Bir xil signal nega ikki xil natija beradi?",
    idea: "Neyron har kirishni o‘z vazniga ko‘paytiradi, yig‘indiga siljish qo‘shadi va hosil bo‘lgan z sonini aktivatsiya funksiyasiga beradi. Kirishlar soni qatlam tuzilishiga bog‘liq.",
    tryIt:
      "Manfiy, nol va musbat signalni tanlang. Qaysi funksiya manfiy qiymatni butunlay o‘chiradi?",
    options: ["z = −2", "z = 0", "z = 2"],
    methods: [
      [
        "Sigmoid",
        "1 / (1 + e⁻ᶻ)",
        "Katta manfiy sonni nolga, katta musbat sonni birga yaqinlashtiradi. Ikki sinfli modelda yakuniy ball uchun ishlatiladi.",
      ],
      [
        "ReLU",
        "max(0, z)",
        "Manfiy sonni nolga aylantiradi. Musbat son o‘z holicha qoladi. Yashirin qatlamlar shu tarzda ayrim belgilarni keyingi bosqichga uzatadi.",
      ],
    ],
    lesson:
      "Bu ikkisi aktivatsiya funksiyalari. Bitta tarmoq ichida ikkalasi ham ishlashi mumkin. TensorFlow va PyTorch esa shu tarmoqni qurish vositalari.",
    projects: [
      [
        "Reklama · logistik regressiya",
        "Google Ads Data Hub",
        "Reklama bilan aloqa haqidagi belgilar vaznli yig‘indiga kiradi. Sigmoid undan xarid kabi ikki natijali hodisa uchun ball chiqaradi. Ehtimolni tekshirish uchun o‘xshash ball olgan guruhdagi haqiqiy xarid ulushini o‘lchang.",
        "https://developers.google.com/ads-data-hub/guides/logistic",
      ],
      [
        "Matn tasnifi · ReLU",
        "Google AI Edge",
        "Qisqa matndagi so‘z vektorlari o‘rtachalanadi. ReLU yashirin qatlamdagi belgilarni saralaydi. Keyingi qatlam matnning qaysi sinfga mosligini hisoblaydi.",
        "https://developers.google.com/edge/litert/libraries/modify/text_classification",
      ],
    ],
    test: [
      "Sizga 0 va 1 oralig‘ida xarid ehtimoli kerak. Chiqishga qaysi birini qo‘yasiz?",
      ["Sigmoid", "ReLU"],
      0,
      "Sigmoid qiymatni shu oraliqqa keltiradi. ReLU chiqishi 1 dan ham katta bo‘lishi mumkin. Ehtimol qanchalik ishonchli ekanini alohida tekshiramiz.",
    ],
  },
  {
    question: "Nega bir xil safar vaqti o‘zgarib qoldi?",
    idea: "Kuryer safarlari o‘quv to‘plamida 12 dan 36 daqiqagacha davom etgan. Biz doim bir xil 24 daqiqalik safarni hisoblaymiz. Faqat sinovga tushgan eng uzoq safar o‘zgaradi.",
    tryIt:
      "Sinov to‘plamiga uzoq safar qo‘shing. 24 daqiqalik safar qiymati qaysi usulda o‘zgaradi?",
    options: ["36 daqiqa", "60 daqiqa", "108 daqiqa"],
    methods: [
      [
        "Avval ajratish",
        "O‘quv chegaralari",
        "Avval ma’lumotni o‘qitish, validatsiya va testga bo‘lamiz. Eng kichik va katta qiymatni faqat o‘quv qismidan topamiz. Keyin shu o‘lchovni hamma qismga qo‘llaymiz.",
      ],
      [
        "Hammasini aralashtirish",
        "Sinovdan axborot sizishi",
        "Butun jadvaldan eng katta qiymatni olib, keyin ajratsak, sinovdagi yozuv o‘quv misoliga ta’sir qiladi. Modelni baholash endi xolis bo‘lmaydi.",
      ],
    ],
    lesson:
      "Bu ma’lumot tayyorlash bosqichi. Min–max usulida yangi qiymat 1 dan oshishi mumkin. Rasmda 255 kabi oldindan ma’lum chegara ishlatilsa, uni testdan topishga hojat yo‘q.",
    projects: [
      [
        "Ma’lumot sifati · monitoring",
        "BigQuery ML",
        "Masalan, bir filial safarni soniyada, boshqasi daqiqada yozishi mumkin. ML.VALIDATE_DATA_SKEW o‘quv va amaldagi belgilar taqsimotini solishtiradi. Katta farq chiqsa, avval o‘lchov birligi va ma’lumot manbasini tekshiring.",
        "https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/bigqueryml-syntax-validate-data-skew",
      ],
    ],
    test: [
      "Ertangi talabni baholash uchun qaysi kunlarni testga ajratasiz?",
      ["Tasodifiy aralash kunlarni", "Tarix oxiridagi kunlarni"],
      1,
      "Kelajakni baholaganda model faqat undan oldingi tarixdan o‘rganishi kerak. Masshtab va bo‘sh qiymatni to‘ldirish qoidasi ham shu tarixdan olinadi.",
    ],
  },
  {
    question: "Bitta neyron qayerda adashadi?",
    idea: "Ikki tugmadan aynan bittasi yoqilsa, chiroq yonsin. Bu XOR masalasi. Ikkita tayyor hisob qoidasini to‘rtta holatda sinaymiz. Bu yerda vaznlar tushuntirish uchun qo‘lda tanlangan.",
    tryIt:
      "Ikkala tugmani ham yoqing. Birinchi usulning xatosini ikkinchisi qanday tuzatadi?",
    options: ["1 va 1", "1 va 0", "0 va 1", "0 va 0"],
    methods: [
      [
        "Bitta neyron",
        "x + y ≥ 1",
        "Kirishlarni qo‘shib, jami kamida bir bo‘lsa chiroqni yoqadi. U tekislikni bitta chiziq bilan ajratadi. XOR nuqtalarini shunday chiziq bilan to‘liq ajratib bo‘lmaydi.",
      ],
      [
        "Zich tarmoq · MLP",
        "Ikki yashirin neyron",
        "Biri x ning y dan ortgan musbat qismini, ikkinchisi y ning x dan ortgan musbat qismini oladi. Ularning yig‘indisi ikkala tugma bir xil bo‘lganda nol bo‘ladi.",
      ],
    ],
    lesson:
      "ANN barcha sun’iy neyron tarmoqlarining umumiy nomi. Bu darsdagi ANN — zich qatlamli MLP. Yashirin qatlamga ReLU kabi nochiziqli amal qo‘shilsa, murakkabroq chegaralar hosil bo‘ladi.",
    projects: [
      [
        "Tavsiya tizimi · MLP",
        "Meta DLRM",
        "Reklama yoki mahsulot tavsiyasida sonli belgilar zich tarmoqdan o‘tadi. Toifalar vektorlari bilan o‘zaro ta’sir hisoblanadi. Yakuniy MLP har nomzod uchun bosish ehtimolini baholaydi. Birinchi o‘rinlardagi tavsiyalar qanchalik mosligini tekshirish mumkin.",
        "https://github.com/facebookresearch/dlrm",
      ],
    ],
    test: [
      "Nega faqat chiziqli qatlamlarni ketma-ket qo‘shish XORni hal qilmaydi?",
      [
        "Ularni bitta chiziqli hisobga keltirish mumkin",
        "Neyronlar soni doim juft bo‘lishi kerak",
      ],
      0,
      "Chiziqli amallar va siljishlar ketma-ketligi yana bitta vaznli yig‘indi va siljishga teng. ReLU esa bu cheklovni o‘zgartiradi.",
    ],
  },
  {
    question: "Bir xil rasmni ANN va CNN qanday o‘qiydi?",
    idea: "Har ikki modelga aynan bir xil 28 × 28 piksel beriladi. Fashion-MNIST yorlig‘i bo‘yicha uchalasi ham erkaklar ko‘ylagi. Modellar turlicha javob bergan namunalar ataylab tanlangan.",
    tryIt: "Uchala rasmni ko‘ring. Qaysi model yuqori ball bilan xato qildi?",
    options: ["4-rasm", "10-rasm", "1-rasm"],
    methods: [
      [
        "Zich ANN · MLP",
        "784 qiymat → 128 neyron",
        "Rasm bitta qatorga yoyiladi. Har neyron barcha piksellar uchun alohida vazn saqlaydi. Birinchi qatlamda siljishlar bilan 100 480 parametr bor.",
      ],
      [
        "CNN",
        "3 × 3 oyna → 24 xarita",
        "Bitta filtr turli joylarda bir xil vazn bilan chet yoki naqsh izlaydi. Keyingi qatlamlar belgilarni birlashtiradi. Birinchi qatlamda 24 × 10 = 240 parametr bor.",
      ],
    ],
    lesson:
      "Bu raqamlar birinchi qatlamga tegishli. Rangli chiziq tanlangan sinfning modeldagi ulushini ko‘rsatadi. Umumiy aniqlikni bilish uchun barcha test rasmlarida ikkala modelni baholang.",
    projects: [
      [
        "Mobil kamera · CNN",
        "MediaPipe Object Detector",
        "SSD MobileNetV2 kameradagi tasvirdan belgilar oladi. Detektor bir nechta obyektning nomi va joylashuvini chiqarishi mumkin. DL-LAB tasniflagichi butun rasm uchun bitta sinf tanlaydi. Mobil ilovada aniqlik bilan birga bir kadrni hisoblash vaqtini ham o‘lchang.",
        "https://developers.google.com/edge/mediapipe/solutions/vision/object_detector",
      ],
    ],
    test: [
      "Bir xil kichik belgini rasmning turli burchaklarida izlash uchun qaysi mexanizm mos?",
      ["Har joyga alohida vazn", "Bitta filtrni siljitish"],
      1,
      "CNN bitta naqsh uchun o‘rgangan vaznlarini turli joylarda qayta ishlatadi. Joylashuv ham kerak bo‘lsa, detektor chiqishi zarur.",
    ],
  },
  {
    question: "Qaysi xotira kamroq adashadi?",
    idea: "Krossovka savdosining 28 kunlik tarixidan uch model navbatdagi 7 kunni taxmin qiladi. Har kunlik sotuv soni va oldingi holatdan yangi holat hisoblanadi. Farq xotirani qanday yangilashda.",
    tryIt:
      "Haftani almashtiring. Eng kichik o‘rtacha xato doim bir xil modeldami?",
    options: ["Oxirgi hafta", "1 hafta avval", "2 hafta avval"],
    methods: [
      [
        "Oddiy RNN",
        "Bitta yashirin holat",
        "Har kuni eski holat va yangi son vaznli yig‘indiga kiradi. Natija navbatdagi holat bo‘ladi. Uzoqdagi belgini saqlash qiyinlashishi mumkin.",
      ],
      [
        "LSTM",
        "Alohida xotira yo‘li",
        "Unutish darvozasi eskidan qancha qolishini, kirish darvozasi nima qo‘shilishini belgilaydi. Chiqish darvozasi qaysi qismni tashqariga berishni boshqaradi.",
      ],
      [
        "GRU",
        "Ikki darvoza",
        "Tiklash darvozasi yangi taxminda eski holat qancha qatnashishini boshqaradi. Yangilash darvozasi eski holat va yangi qiymatni aralashtiradi. Alohida xotira katagi yo‘q.",
      ],
    ],
    lesson:
      "MAE — kunlik mutlaq farqlarning o‘rtachasi. Kichik qiymat yaxshiroq. Bu sun’iy savdo tarixi. Tanlovda bir necha haftani, hisoblash vaqtini va oddiy o‘tgan hafta prognozini ham solishtiring.",
    projects: [
      [
        "Talab prognozi · RNN oilasi",
        "Amazon SageMaker DeepAR",
        "Ko‘p mahsulotning vaqt qatorlaridan umumiy qonuniyat o‘rganiladi. DeepAR kelajakdagi ehtimoliy qiymatlar taqsimotini beradi. Bu zaxira rejalashga yordam beradi. DL-LAB’dagi oddiy RNN esa boshlang‘ich taqqoslash modeli.",
        "https://docs.aws.amazon.com/sagemaker/latest/dg/deepar.html",
      ],
      [
        "Hujjatni matnga o‘girish · LSTM",
        "Tesseract OCR",
        "Skanerlangan satr ketma-ket o‘qiladi. Qo‘shni belgilar oldingi va keyingi axborotdan foydalanishga yordam beradi. Sifatni tekshirish uchun xato o‘qilgan belgilar ulushini sanash mumkin.",
        "https://github.com/tesseract-ocr/tesseract",
      ],
      [
        "Ovozdagi shovqin · GRU",
        "RNNoise",
        "Mikrofon ovozi qisqa bo‘laklarga ajraladi. GRU oldingi bo‘laklar haqidagi ma’lumotni saqlab, qaysi chastotalarni pasaytirishni aniqlashga yordam beradi. Nutq ravshanligi va kechikishni birga tekshiring.",
        "https://github.com/xiph/rnnoise/blob/main/training/rnn_train.py",
      ],
    ],
    test: [
      "Bitta haftada GRU yutdi. Keyingi oy uchun nima qilasiz?",
      [
        "Bir nechta ketma-ket davrda sinayman",
        "Har qanday mahsulotga GRU tanlayman",
      ],
      0,
      "Modelni turli davrlardagi o‘rtacha xato va ishlash xarajati bo‘yicha tanlang. Sinov ma’lumotini o‘qitishga qo‘shmang.",
    ],
  },
  {
    question: "So‘zlar o‘rni almashsa, ma’no saqlanadimi?",
    idea: "NLP — tabiiy tilni qayta ishlash sohasi. Bu yerda ikkita matn tasniflagichi bir xil mijoz izohini salbiy, betaraf yoki ijobiy deb baholaydi.",
    tryIt:
      "“Emas”ni qo‘shing, keyin so‘zlarni teskari tartibga o‘tkazing. Salbiy fikr ulushini solishtiring.",
    options: ["Sifati yaxshi", "Sifati yaxshi emas", "Emas yaxshi sifati"],
    methods: [
      [
        "O‘rtacha vektor",
        "Tokenlar → o‘rtacha → sinf",
        "Har bir so‘zga 32 sonli vektor mos keladi. Har ustundagi sonlarni o‘rtachalaymiz. Qo‘shiluvchilar o‘rni almashsa ham yig‘indi saqlanadi.",
      ],
      [
        "Transformer",
        "O‘rin → diqqat → sinf",
        "So‘z vektoriga o‘rni qo‘shiladi. So‘zlar qo‘shnilaridan kontekst oladi. Shu sabab bir xil so‘zlar boshqa tartibda boshqa ball berishi mumkin.",
      ],
    ],
    lesson:
      "Rangli chiziqlarda faqat salbiy sinf ulushi ko‘rsatilgan. Oddiy o‘rtacha tez hisoblanadi. Inkor yoki tartib muhim bo‘lsa, kontekstli modelni ham sinang. Ikkala model ham sun’iy o‘zbekcha izohlarda o‘qitilgan.",
    projects: [
      [
        "Qisqa fikrlar · o‘rtacha vektor",
        "TensorFlow · IMDB",
        "Film sharhini so‘z vektorlariga aylantirib, ularning o‘rtachasidan ijobiy yoki salbiy sinf tanlanadi. Tez ishlaydigan boshlang‘ich model sifatida qulay. “Yomon emas” kabi inkorli gaplarni alohida tekshiring.",
        "https://www.tensorflow.org/text/tutorials/word_embeddings",
      ],
      [
        "Mijozlar bilan muloqot · NLP",
        "Google Cloud CX Insights",
        "Suhbat davomida mijozning kayfiyati o‘zgarishini kuzatish mumkin. Amaliy savol — nechta salbiy xabar e’tiborsiz qoldi? Servisning ichki modeli DL-LAB’dagidan farq qilishi mumkin.",
        "https://docs.cloud.google.com/gemini-enterprise-cx/insights/sentiment-analysis?hl=en",
      ],
    ],
    test: [
      "“Toshkent Buxoro” va “Buxoro Toshkent” yo‘nalishlarida nega o‘rtacha vektor bir xil?",
      ["Ikkala yo‘nalish ham bir xil", "Vektorlar to‘plami bir xil"],
      1,
      "Birinchi shahar jo‘nash joyi bo‘lsa, manzil o‘zgaradi. Ikkala vektorning o‘rtachasi esa qaysi shahar birinchi yozilganini saqlamaydi.",
    ],
  },
  {
    question: "Bo‘sh so‘zni topish bilan gapni davom ettirishning farqi nima?",
    idea: "Transformer diqqat orqali so‘zlar orasida ma’lumot uzatadi. So‘rov qaysi belgi kerakligini, kalit qaysi so‘z mosligini, qiymat esa undan nima olinishini bildiradi. Qaysi so‘zlar ko‘rinishi vazifaga bog‘liq.",
    tryIt:
      "Bo‘sh joydan keyingi so‘zlarni almashtiring. Ikkala usulga ko‘rinadigan matnni taqqoslang.",
    options: [
      "Mahsulot _ qancha turadi",
      "Mahsulot _ juda yaxshi",
      "Mahsulot _ katta",
    ],
    methods: [
      [
        "Encoder · MLM",
        "Chap va o‘ng kontekst",
        "Yashirilgan token ikkala tomondagi so‘zlarga qaraydi. Diqqat boshlaridan kelgan axborot birlashadi. Model lug‘atdagi har bir so‘zga ball beradi.",
      ],
      [
        "Avtoregressiv dekoder",
        "Faqat oldingi tokenlar",
        "Kelajakdagi so‘zlar niqoblanadi. Model oldingi matndan navbatdagi tokenni tanlaydi, so‘ng uni ham kirishga qo‘shib davom etadi.",
      ],
    ],
    lesson:
      "MLM javobi mahalliy modeldan olinadi. Dekoder qismida faqat unga ko‘rinadigan kontekst ko‘rsatiladi. Birinchi token bir xil qolsa, o‘ngdagi matn bu qadamning taxminiga ta’sir qilmaydi.",
    projects: [
      [
        "Qidiruv · encoder",
        "Google Search va BERT",
        "So‘rovdagi kichik bog‘lovchi so‘z ham yo‘nalish yoki niyatni o‘zgartirishi mumkin. BERT so‘zni ikki tomondagi matn bilan bog‘laydi. Qidiruv sifatini birinchi natijalardagi mos javoblar bilan tekshiring.",
        "https://blog.google/products-and-platforms/products/search/search-language-understanding-bert/",
      ],
      [
        "Matnni davom ettirish · dekoder",
        "Hugging Face Transformers",
        "Masalan, mijozga javob qoralamasini yozishda dekoder keyingi tokenni qayta-qayta hisoblaydi. Ravon javobning faktlarini asl buyurtma yozuvi bilan solishtirish kerak.",
        "https://huggingface.co/docs/transformers/tasks/language_modeling",
      ],
    ],
    test: [
      "“Mahsulot _ qancha turadi” gapida “qancha turadi”dan foydalanish zarur. Qaysi usul mos?",
      ["Ikki tomonlama MLM", "Faqat chap tomonga qaraydigan dekoder"],
      0,
      "Yashirilgan joydan keyingi so‘zlar ham dalil bo‘la oladi. MLM ularni shu qadamda ko‘radi.",
    ],
  },
  {
    question: "Rasmni yaratish va tanish qanday farqlanadi?",
    idea: "Bir xil “Etik” topshirig‘ida uch tarmoq uch xil savolga javob beradi. Generator chizadi, diskriminator haqiqiy namunalarga o‘xshashlikni baholaydi, CNN kiyim toifasini aniqlaydi.",
    tryIt:
      "Tasodifiy sonlarni o‘zgartiring. CNN ishonchi oshganda diskriminator balli ham doim oshadimi?",
    options: ["1-eskiz", "2-eskiz", "3-eskiz"],
    methods: [
      [
        "Generator · G",
        "48 son + toifa → 784 piksel",
        "Tasodifiy vektor va toifa kodi qatlamlardan o‘tadi. Har chiqish bir piksel yorqinligini beradi. O‘qitishda diskriminatordan kelgan xato generator vaznlarini yangilaydi.",
      ],
      [
        "Diskriminator · D",
        "Rasm + toifa → bitta ball",
        "Haqiqiy va yaratilgan rasmlarda mashq qiladi. Yuqori ball bu rasmni haqiqiy deb baholashga moyilligini bildiradi. Bu dizayn sifati o‘lchovi emas.",
      ],
      [
        "Tasniflagich · CNN",
        "Rasm → 10 ta toifa",
        "Rasmdan belgilarni topib kiyim sinflarini baholaydi. Bu CNN generatorni o‘qitmaydi. Yaratilgan rasmda etik belgilari tanilyaptimi, shuni tekshiradi.",
      ],
    ],
    lesson:
      "GAN — ikki tarmoqni raqobat orqali o‘qitish usuli. CNN esa qatlamlar tuzilishi. GAN ichida ham konvolyutsion qatlam ishlatish mumkin. Ikki ball turli savollarga tegishli.",
    projects: [
      [
        "Rasmni tiklash · GAN",
        "Real-ESRGAN",
        "Past sifatli rasm yoki video kadri yuqoriroq aniqlikda tiklanadi. Bu yerda generator tayyor tasvirdan boshlaydi. Qo‘shilgan mayda detal asl nusxaga to‘liq mos bo‘lmasligi mumkin.",
        "https://github.com/xinntao/Real-ESRGAN",
      ],
      [
        "Dizayn · shartli GAN",
        "NVIDIA GauGAN",
        "Dizayner osmon, daraxt va suv joylarini bo‘yab beradi. Generator shu xaritaga mos manzara hosil qiladi. Natijani topshiriqqa moslik va variantlar xilma-xilligi bilan baholang.",
        "https://blogs.nvidia.com/blog/what-is-gaugan-ai-art-demo/",
      ],
    ],
    test: [
      "Eskizda etik chizilganini tekshirish uchun qaysi chiqishga qaraysiz?",
      ["Diskriminatorning haqiqiylik balliga", "CNN ning etik sinfi ulushiga"],
      1,
      "Tasvir haqiqiyga o‘xshab turib ham boshqa kiyimni aks ettirishi mumkin. Toifani tasniflagich tekshiradi.",
    ],
  },
];
// Compare the same input with local math or the project's trained models.
async function comparisonData(unit, i) {
  async function run(path, data) {
    const response = await localInference("/api/" + path, {
      method: "POST",
      body: new URLSearchParams(data),
    });
    if (!response.ok) throw Error("Hisobni yuklab bo‘lmadi");
    return response.json();
  }
  const result = (title, note, bar = null, visual = "") => ({
    title,
    note,
    bar,
    visual,
  });
  const image = (src, name) => `<img src="${esc(src)}" alt="${esc(name)}">`;
  const tag = (s, active = true) =>
    `<span class="token${active ? "" : " dim-token"}">${esc(s)}</span>`;
  const values = comparisons[unit - 1].options;
  if (unit === 1) {
    const z = [-2, 0, 2][i],
      f = (x) => 1 / (1 + Math.exp(-x)),
      g = (x) => Math.max(0, x);
    function plotCurve(fn) {
      const x = (t) => 130 + t * 37,
        y = (t) => 92 - t * 25;
      const points = Array.from({ length: 121 }, (_, k) => k / 20 - 3)
        .map((t) => x(t) + "," + y(fn(t)))
        .join(" ");
      return `<svg viewBox="0 0 260 110" aria-hidden="true"><path d="M10 92H250 M130 8V103" stroke="#42516c"/><polyline fill="none" stroke="currentColor" stroke-width="3" points="${points}"/><circle r="5" cx="${x(z)}" cy="${y(fn(z))}" fill="white" stroke="currentColor" stroke-width="3"/></svg>`;
    }
    return {
      input: "Vaznli yig‘indi va siljish",
      outputs: [
        result(fmt(f(z), 3), "Sigmoid chiqishi", null, plotCurve(f)),
        result(fmt(g(z), 3), "ReLU chiqishi", null, plotCurve(g)),
      ],
    };
  }
  if (unit === 2) {
    const max = [36, 60, 108][i];
    return {
      input: "Sinovdagi eng uzoq safar",
      outputs: [36, max].map((t) =>
        result(
          fmt(12 / (t - 12), 3),
          "(24 − 12) / (" + t + " − 12)",
          12 / (t - 12),
        ),
      ),
    };
  }
  if (unit === 3) {
    const [x, y] = [
        [1, 1],
        [1, 0],
        [0, 1],
        [0, 0],
      ][i],
      a = Math.max(0, x - y),
      b = Math.max(0, y - x);
    function board(predict) {
      const dots = [
        [0, 1],
        [1, 1],
        [0, 0],
        [1, 0],
      ].map(
        ([u, v]) =>
          `<span class="${x === u && y === v ? "picked" : ""} ${predict(u, v) ? "lit" : ""}">${u}, ${v} · ${+predict(u, v)}</span>`,
      );
      return '<div class="switchboard">' + dots.join("") + "</div>";
    }
    return {
      input: "Tugmalar · kerakli javob " + (x !== y ? 1 : 0),
      outputs: [
        result(
          x + y >= 1 ? "1 · yondi" : "0 · o‘chiq",
          "Yig‘indi " + (x + y) + (x && y ? " · xato" : " · to‘g‘ri"),
          null,
          board((x, y) => x + y >= 1),
        ),
        result(
          a + b ? "1 · yondi" : "0 · o‘chiq",
          "ReLU natijalari " + a + " + " + b + " · to‘g‘ri",
          null,
          board((x, y) => x !== y),
        ),
      ],
    };
  }
  if (unit === 4) {
    const d = await run("image", { item: 6, sample: [3, 9, 0][i] });
    return {
      input: "Erkaklar ko‘ylagi",
      preview: image(d.image, "Ikkala modelga berilgan ko‘ylak"),
      outputs: ["ANN", "CNN"].map((k) => {
        const p = d[k][0];
        return result(
          products[p.item],
          pct(p.score) + " · " + (p.item === 6 ? "to‘g‘ri" : "xato"),
          p.score,
        );
      }),
    };
  }
  if (unit === 5) {
    const { models, row } = await run("lab/series", { item: 7, offset: i });
    const points = (arr) =>
      arr.map((v, j) => j * 40 + 10 + "," + (107 - (v * 90) / peak)).join(" ");
    const actual = row.slice(-7),
      peak = Math.max(
        ...actual,
        ...Object.values(models).flatMap((m) => m.pred),
      );
    return {
      input: "Krossovka savdosi",
      outputs: ["RNN", "LSTM", "GRU"].map((name) => {
        const model = models[name];
        const lines = `<svg viewBox="0 0 260 120" role="img" aria-label="7 kun. Asl sotuv ${actual.join(", ")}. Bashorat ${model.pred.map(Math.round).join(", ")}."><path d="M10 107H250 M10 62H250 M10 17H250" stroke="#293952"/><polyline stroke="#e2ebf8" stroke-dasharray="5 4" points="${points(actual)}" fill="none" stroke-width="2.5"/><polyline stroke="currentColor" points="${points(model.pred)}" fill="none" stroke-width="3"/></svg>`;
        return result(
          fmt(model.mae) + " dona",
          "Kunlik MAE · oq chiziq asl sotuv, ranglisi taxmin",
          null,
          lines,
        );
      }),
    };
  }
  if (unit === 6) {
    const d = await run("lab/text", { text: values[i] });
    return {
      input: "Mijoz izohi",
      outputs: ["NLP", "Transformer"].map((name) => {
        const p = d.scores[name],
          best = p.indexOf(Math.max(...p));
        return result(
          d.labels[best],
          "Salbiy sinf ulushi · " + pct(p[0]),
          p[0],
        );
      }),
    };
  }
  if (unit === 7) {
    const d = await run("lab/attention", { text: values[i] });
    const tokens = (leftOnly) =>
      d.words
        .map((w, j) =>
          tag(w === "_" ? "?" : w, !leftOnly || j < d.words.indexOf("_")),
        )
        .join("");
    return {
      input: "Jumla",
      outputs: [
        result(
          d.top[0][0],
          "MLM tanlovi · " + pct(d.top[0][1]),
          null,
          tokens(false),
        ),
        result(
          "Faqat «mahsulot»",
          "Xira so‘zlar bu qadamda yopiq",
          null,
          tokens(true),
        ),
      ],
    };
  }
  const seed = [12, 16, 23][i];
  const d = await run("lab/latent", { item: 9, seed, sample: 0, mix: 0 }),
    fake = d.images[0];
  return {
    input: "Toifa · etik",
    outputs: [
      result(
        "28 × 28",
        "Tasodifiy sonlar uchun seed · " + seed,
        null,
        image(fake.src, "Yaratilgan etik"),
      ),
      result(fmt(fake.d, 3), "Haqiqiylik balli · 0 dan 1 gacha", fake.d),
      result(
        fake.label,
        "Etik sinfi ulushi · " + pct(fake.confidence),
        fake.confidence,
      ),
    ],
  };
}

function compareLesson() {
  const k = page,
    c = comparisons[k],
    stamp = serial;
  const [ask, answers, correctIndex, reason] = c.test;
  $("stage").innerHTML = `<article class="comparison">
 <div class="compare-intro"><h2>${esc(c.question)}</h2><p>${esc(c.idea)}</p></div>
 <div class="inputs"><div id="commonInput"></div><div class="variants" role="group" aria-label="Kirishni tanlang">${c.options.map((s, i) => `<button data-variant="${i}" aria-pressed="${i === 0}">${esc(s)}</button>`).join("")}</div></div>
 <div class="compare-grid count-${c.methods.length}">${c.methods.map(([name, flow, desc]) => `<section><h3>${esc(name)}</h3><b>${esc(flow)}</b><div class="sample"></div><p>${esc(desc)}</p></section>`).join("")}</div>
 <div id="compareStatus" role="status"></div>
 <div class="compare-lesson"><strong>${esc(c.tryIt)}</strong><p>${esc(c.lesson)}</p></div>
 </article>
 <article class="applications"><h2>Real loyihalarda qanday ishlaydi?</h2>
 ${c.projects.map(([field, project, description, url]) => `<section><div><h3>${esc(field)}</h3><a target="_blank" rel="noopener" href="${url}">${esc(project)} ${icon("external")}</a></div><p>${esc(description)}</p></section>`).join("")}
 </article>
 <article class="decision"><h2>Qaysi usulni tanlaysiz?</h2><p>${esc(ask)}</p><div class="variants">${answers.map((v, i) => `<button data-pick="${i}" aria-pressed="false">${esc(v)}</button>`).join("")}</div><p id="whyChoice" role="status"></p>
 <a href="${link(k, 5)}" class="btn">${icon("box")} Biznes mashqi</a></article>`;
  let request = 0;
  async function change(i) {
    const ticket = ++request,
      current = () => ticket === request && stamp === serial;
    all("[data-variant]").forEach((b) =>
      b.setAttribute("aria-pressed", String(+b.dataset.variant === i)),
    );
    $("compareStatus").textContent = "Hisoblanmoqda…";
    $("commonInput").textContent = "";
    all(".sample").forEach((e) => e.replaceChildren());
    try {
      const { input, preview, outputs } = await comparisonData(k + 1, i);
      if (!current()) return;
      $("commonInput").innerHTML = (preview || "") + esc(input);
      all(".sample").forEach((e, j) => {
        const { title, note, bar, visual } = outputs[j];
        e.innerHTML =
          (visual ? '<div class="compare-vis">' + visual + "</div>" : "") +
          `<strong>${esc(title)}</strong><span>${esc(note)}</span>` +
          (bar === null
            ? ""
            : `<div class="scorebar"><i style="width:${bar * 100}%"></i></div>`);
      });
      $("compareStatus").textContent = "";
    } catch {
      if (current())
        $("compareStatus").textContent =
          "Natija yuklanmadi. Qayta hisoblash uchun namunani yana tanlang.";
    }
  }
  all("[data-variant]").forEach(
    (b) => (b.onclick = () => change(+b.dataset.variant)),
  );
  all("[data-pick]").forEach(
    (b) =>
      (b.onclick = () => {
        const right = +b.dataset.pick === correctIndex;
        all("[data-pick]").forEach((btn) =>
          btn.setAttribute("aria-pressed", String(btn === b)),
        );
        $("whyChoice").textContent =
          (right ? "To‘g‘ri. " : "Qayta o‘ylab ko‘ring. ") + reason;
        $("whyChoice").className = right ? "positive" : "warn";
      }),
  );
  change(0);
}
