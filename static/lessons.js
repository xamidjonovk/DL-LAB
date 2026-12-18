// Each question stores the correct option index and an explanation.
const lessons = [
  {
    short: "Sun’iy neyron",
    icon: "atom",
    title: "Sun’iy neyron",
    tag: "TensorFlow va PyTorch",
    intro:
      "Neyron qanday hisoblaydi? Bitta rasm misolida piksellardan qarorgacha bo‘lgan yo‘lni kuzating.",
    goal: "O‘quvchi neyron chiqishini qo‘lda hisoblaydi va vazn bilan siljish ta’sirini ajratadi.",
    ask: "Ikkinchi signalning vazni manfiy bo‘lsa, uni kuchaytirish natijani oshiradimi?",
    answer:
      "Musbat kirishning vazni yanada manfiylashsa, yig‘indi kamayadi. Sigmoid chiqishi pasayadi. ReLU esa nolga tushgach o‘zgarmaydi.",
    task: "Sigmoidni tanlang. Faqat siljishni o‘zgartirib chiqishni 0,50 ga yaqinlashtiring. Keyin ReLU ga o‘ting.",
    formula: "z = Σ wᵢxᵢ + b     →     ŷ = f(z)",
    steps: [
      [
        "Kirish",
        "Kirishlar soni qatlamga bog‘liq. Simulyatorda 3 ta signal bor. DL-LAB ANN modelining birinchi zich qatlamida har bir neyron 784 ta piksel qiymatini oladi. Vazn w har bir signalning ishorasi va ta’sirini belgilaydi.",
      ],
      [
        "Yig‘indi",
        "Har bir kirishni o‘z vazniga ko‘paytiring. Ko‘paytmalarni qo‘shing va b siljishni kiriting. Barcha x nol bo‘lganda ham z = b.",
      ],
      [
        "Aktivatsiya",
        "Sigmoid 1 / (1 + e⁻ᶻ) yig‘indini 0 va 1 orasiga siqadi. ReLU max(0, z) manfiy qiymatlarni kesadi. Tanh natijasi −1 bilan 1 orasida.",
      ],
      [
        "O‘rganish",
        "Model taxminini haqiqiy javob bilan solishtiradi. Gradient xato qaysi yo‘nalishda oshishini bildiradi. Optimallashtiruvchi vaznlarni unga teskari yo‘nalishda yangilaydi.",
      ],
    ],
    example:
      "x = [1, 0.5], w = [0.8, −0.4], b = −0.6. Yig‘indi 0.8 − 0.2 − 0.6 = 0. Sigmoid 0.5, ReLU esa 0 beradi.",
    trap: "Neyron biologiyasiga o‘xshatish cheklangan. Bu yerda hisoblovchi matematik funksiya ko‘rsatilgan.",
    models: ["ANN", "CNN"],
    link: "savdo",
    use: "Rasmdan topish orqali bir tasvirda ikkita model javobini ko‘ring. TensorFlow’dagi Dense va PyTorch’dagi Linear bir xil turdagi vaznli yig‘indini hisoblaydi. Arxitekturalar farq qiladi.",
    code: "Keras kirishga 784 son oladi. Dense(128) ning har bir neyroni 784 signalga bog‘langan. Oxirgi 10 ball logit deb ataladi.",
    quiz: [
      [
        "z = 0 bo‘lsa sigmoid qancha?",
        ["0", "0.5", "1"],
        1,
        "1 / (1 + exp(0)) = 1/2.",
      ],
      [
        "x = 2, w = −3, b = 1. ReLU natijasi-chi?",
        ["−5", "5", "0"],
        2,
        "Yig‘indi −5. ReLU manfiy sonni nolga almashtiradi.",
      ],
      [
        "Vaznni o‘rganish uchun nima kerak?",
        [
          "Xato va uning gradienti",
          "Faqat test rasmlari",
          "Faqat ko‘proq qatlam",
        ],
        0,
        "Gradient vaznni qaysi tomonga o‘zgartirishni ko‘rsatadi.",
      ],
    ],
  },
  {
    short: "Ma’lumot tayyorlash",
    icon: "layers",
    title: "Ma’lumot tayyorlash",
    tag: "Tozalash va masshtablash",
    intro:
      "Rasm ichidagi sonlarni ko‘ring. Pikselni tanlang va ma’lumotni uch qismga ajrating.",
    goal: "O‘quvchi xom pikselni normallashtiradi va test to‘plamini nega alohida saqlash kerakligini tushuntiradi.",
    ask: "Bitta mahsulotning aynan bir xil rasmi ham o‘quv, ham test qismida bo‘lsa nima bo‘ladi?",
    answer:
      "Model oldin ko‘rgan misoldan baho oladi. Dublikatlarni tozalash yoki guruh bo‘yicha ajratish kerak. Natija sun’iy ravishda yuqori chiqishi mumkin.",
    task: "Eng yorug‘ pikselni toping. 60 000 rasmning 20 foizini validatsiyaga o‘tkazing. Test nechta qoldi?",
    formula: "x′ = x / 255     ·     0 ≤ x′ ≤ 1",
    steps: [
      [
        "Yig‘ish",
        "Rasm va uning yorlig‘i bir juft. Fashion-MNIST’da 10 toifali 70 000 kulrang rasm bor. Yuklangan faylning nazorat summasi tekshiriladi.",
      ],
      [
        "Tozalash",
        "Takrorlarni, noto‘g‘ri yorliqlarni va bo‘sh qatorlarni tekshiring. DL-LAB izohlardagi turli apostroflarni birlashtiradi. CSV uchun sana takrorlansa xabar beradi.",
      ],
      [
        "Ajratish",
        "Train vaznlarni o‘rgatadi. Validation sozlamani tanlaydi. Test yakuniy bahoni beradi. Vaqt qatorini tasodifiy aralashtirish kelajak ma’lumotini ochib qo‘yishi mumkin.",
      ],
      [
        "O‘zgartirish",
        "8 bitli pikselni 255 ga bo‘lish o‘lchovni birxillashtiradi. O‘rtacha va standart og‘ish kerak bo‘lsa, ularni faqat o‘quv qismida hisoblang.",
      ],
    ],
    example:
      "128 / 255 ≈ 0.502. 60 000 dan 10% ajratsak 54 000 o‘qitish va 6 000 validatsiya qoladi. Alohida testda yana 10 000 rasm bor.",
    trap: "Sotuv bo‘lmagan kun 0 bo‘lishi mumkin. Ma’lumoti yo‘q kunni avtomatik 0 deb olish natijani buzadi.",
    models: ["CNN", "RNN", "NLP"],
    link: "savdo",
    use: "CSV yuklash oynasidan namunani oling. Bir sana takrorlangan nusxani yuklab tekshirish xabarini kuzating.",
    code: "Aralashtirish faqat dastlabki 60 000 ta misolga qo‘llanadi. 42 soni tajribani takrorlash uchun tasodifiy generator boshlang‘ich qiymati.",
    quiz: [
      ["255 qanday qiymatga aylanadi?", ["255", "0", "1"], 2, "255 / 255 = 1."],
      [
        "Model sozlamasini qaysi bo‘limda tanlaysiz?",
        ["Validatsiya", "Test", "Yangi prognoz"],
        0,
        "Test oxirgi baholashga qoladi.",
      ],
      [
        "Savdo qatorini qanday bo‘lish kerak?",
        ["Sotuv miqdori bo‘yicha", "Vaqt tartibida", "Tasodifiy"],
        1,
        "Kelajakdagi kuzatuv o‘tmishdagi prognozga kirmasligi kerak.",
      ],
    ],
  },
  {
    short: "ANN",
    icon: "net",
    title: "Ko‘p qatlamli tarmoq",
    tag: "ANN · o‘qitish",
    intro:
      "XOR masalasida yashirin qatlamni sinang. Tarmoqning qaror chegarasi qanday o‘zgarishini kuzating.",
    goal: "O‘quvchi chiziqli model chegarasini ko‘rsatadi va gradient yordamida kichik tarmoqni o‘qitadi.",
    ask: "Qarama-qarshi burchakdagi ikki nuqtani qolgan ikkitasidan bitta to‘g‘ri chiziq bilan ajrata olamizmi?",
    answer:
      "XOR uchun ajratib bo‘lmaydi. Yashirin qatlamdagi nochiziqli funksiyalar bir nechta chegarani birlashtira oladi.",
    task: "Avval yashirin qatlamsiz 500 epoxa ishlating. Keyin 4 neyron bilan qaytaring. Ikki natijadagi xato va rangli sohalarni solishtiring.",
    formula: "w ← w − η · ∂L/∂w",
    steps: [
      [
        "Oldinga hisoblash",
        "Ikki kirish tanh neyronlariga beriladi. Ularning chiqishlari sigmoidli bitta chiqish neyroniga uzatiladi. XOR maqsadi aynan bitta kirish 1 bo‘lganda 1.",
      ],
      [
        "Yo‘qotish",
        "Ikkilik kross-entropiya uchun to‘g‘ri sinfga p ulush ajratilgan bo‘lsa, xato −ln(p). 0.9 uchun 0.105, 0.1 uchun 2.303.",
      ],
      [
        "Orqaga tarqatish",
        "Chiqishdagi xato zanjir qoidasi orqali oldingi qatlamlarga uzatiladi. Har vazn bo‘yicha hosila hisoblanadi.",
      ],
      [
        "Yangilash",
        "η qadam kattaligi. Bu mashqda 4 nuqtaning o‘rtacha gradienti bilan bitta yangilash bir epoxa. DL-LAB katta ma’lumotni kichik guruhlarda uzatadi.",
      ],
    ],
    example:
      "Vazn 0.6, hosila 0.4 va η = 0.1 bo‘lsa, yangi vazn 0.56 bo‘ladi. Hosila manfiy bo‘lsa vazn ortadi.",
    trap: "O‘quv xatosi pasayib, validatsiya xatosi oshsa, ortiqcha moslashish ehtimoli bor. To‘rtta nuqtani yechish yangi ma’lumotga kafolat bermaydi.",
    models: ["ANN", "CNN"],
    link: "savdo",
    use: "DL-LAB ANN tarmog‘ida 784 → 128 → 10 tuzilmasi ishlatiladi. XOR kichik tajribasi shu o‘qitish tamoyilini alohida ko‘rsatadi.",
    code: "PyTorch siklida zero_grad avvalgi gradientni tozalaydi, backward hosilalarni hisoblaydi, step parametrlarni yangilaydi. Keras fit bu ishlarni ichkarida bajaradi.",
    quiz: [
      ["XOR(1, 1) nimaga teng?", ["0", "1", "2"], 0, "Ikkita kirish bir xil."],
      [
        "Gradientni qaysi amal hisoblaydi?",
        ["step", "backward", "zero_grad"],
        1,
        "backward hisoblash grafigi bo‘ylab hosila oladi.",
      ],
      [
        "Validatsiya xatosi oshib, o‘quv xatosi tushmoqda. Ehtimoliy sabab?",
        ["Ma’lumot avtomatik ko‘paydi", "Aniqlik 100%", "Ortiqcha moslashish"],
        2,
        "Model o‘quv misollarining ayrim tasodifiy xususiyatlariga bog‘lanib qolishi mumkin.",
      ],
    ],
  },
  {
    short: "CNN",
    icon: "grid",
    title: "Tasvirni o‘qish",
    tag: "CNN · konvolyutsiya",
    intro:
      "3 × 3 filtrni rasm ustida siljiting. Bitta piksel qanday hisoblanishini bosqichma-bosqich ko‘ring.",
    goal: "O‘quvchi 3 × 3 hududdan bitta qiymatni chiqaradi va pooling o‘lchamni qanday kamaytirishini ko‘rsatadi.",
    ask: "Bitta filtr rasmning turli joylarida yangi vaznlar talab qiladimi?",
    answer:
      "Yo‘q. Shu 9 ta vazn va bitta siljish butun rasmda qayta ishlatiladi. Bitta belgi turli joylarda aniqlanishi mumkin.",
    task: "Krossovka chetini tanlang. Bir nuqtani saqlab, ikkita o‘rganilgan filtrni solishtiring. Nega bittasida ReLU nol chiqdi?",
    formula: "z = Σᵢⱼ Xᵢⱼ Kᵢⱼ + b     →     max(0, z)",
    steps: [
      [
        "Oyna",
        "Tanlangan markaz atrofida 9 piksel olinadi. Tashqarida qolgan qiymatlar nol bilan to‘ldiriladi. Qadam 1.",
      ],
      [
        "Filtr",
        "Har piksel mos vaznga ko‘payadi. 9 ta ko‘paytma bilan siljish yig‘iladi. PyTorch Conv2d yadroni ag‘darmasdan qo‘llaydi.",
      ],
      [
        "Xususiyat xaritasi",
        "ReLU manfiy javobni nol qiladi. Birinchi qatlam 24 xil xarita chiqaradi. Keyingi qatlamlar bir nechta xaritadan murakkabroq belgilarni oladi.",
      ],
      [
        "Max pooling",
        "2 × 2 hududning eng katta qiymati olinadi. Qadam 2 bo‘lganda 28 × 28 xarita 14 × 14 ga tushadi.",
      ],
    ],
    example:
      "Bitta kulrang kanal uchun 24 × (3 × 3 + 1) = 240 ta parametr. Har filtr uchun 9 ta vazn va bitta siljish bor.",
    trap: "Xaritadagi yorqinlik faollikni ko‘rsatadi. U rasmning butun sinfga tegishli bo‘lish ehtimoli emas.",
    models: ["CNN", "ANN"],
    link: "savdo",
    use: "Rasmdan topish oynasida test rasmlarini almashtiring. Ikkala modelning topgan toifasi va ballarini solishtiring.",
    code: "Birinchi konvolyutsiyada 1 ta kirish kanali, 24 ta chiqish kanali mavjud. Ikki poolingdan so‘ng 7 × 7 o‘lcham qoladi.",
    quiz: [
      [
        "3 × 3 filtrda bir kanalga nechta vazn bor?",
        ["3", "9", "28"],
        1,
        "Siljish alohida sanaladi.",
      ],
      [
        "Max pooling [1, 4, 3, 2] natijasi?",
        ["4", "2.5", "10"],
        0,
        "Faqat eng katta qiymat olinadi.",
      ],
      [
        "CNNning muhim xususiyati qaysi?",
        [
          "Har pikselga butunlay boshqa filtr",
          "So‘zlarni tarjima qilish",
          "Vaznlarni joylar bo‘yicha ulashish",
        ],
        2,
        "Bir xil yadro tasvir bo‘ylab qo‘llanadi.",
      ],
    ],
  },

  {
    short: "RNN, LSTM, GRU",
    icon: "pulse",
    title: "Vaqt qatorlari",
    tag: "RNN · LSTM · GRU",
    intro:
      "Bir xil 28 kunlik tarixni uch modelga bering. Oxirgi kun sotuvini o‘zgartirib, 7 kunlik prognozlarni solishtiring.",
    goal: "O‘quvchi ketma-ketlik va yashirin holatni tushuntiradi, modellarni ayni tarixda MAE orqali baholaydi.",
    ask: "Nega eng murakkab model har hafta yutmasligi mumkin?",
    answer:
      "Ma’lumot qisqa yoki sodda bo‘lsa, qo‘shimcha parametrlar foyda bermasligi mumkin. Bir hafta natijasi va butun test o‘rtachasini alohida ko‘ring.",
    task: "Uchala model MAE qiymatini yozing. Yakuniy kunni ikki baravar oshiring. Prognozi eng ko‘p siljigan modelni toping va asl holatga qayting.",
    formula: "hₜ = tanh(Wxₜ + Uhₜ₋₁ + b)   ·   MAE = Σ|y − ŷ| / n",
    steps: [
      [
        "RNN",
        "Har kunning sotuv soni va kechagi yashirin holat birlashtiriladi. Yuqoridagi birinchi tenglama oddiy RNN uchun. Uzoq ketma-ketliklarda gradient so‘nishi mumkin.",
      ],
      [
        "LSTM",
        "Alohida xotira c mavjud. Unutish darvozasi nimani saqlashni, kirish darvozasi nimani qo‘shishni, chiqish darvozasi tashqariga nima berishni boshqaradi.",
      ],
      [
        "GRU",
        "Yangilash va qayta o‘rnatish darvozalari yashirin holatni boshqaradi. Alohida c yo‘q. Bir xil o‘lchamdagi LSTMga nisbatan parametrlar kamroq.",
      ],
      [
        "Baholash",
        "DL-LAB har oynani o‘tgan 28 kun o‘rtachasiga bo‘ladi. Model chiqishiga o‘tgan haftaning yarmi qo‘shiladi. So‘ng prognoz qayta donaga o‘tkaziladi.",
      ],
    ],
    example:
      "Haqiqiy sotuv [10, 15, 20], taxmin [12, 14, 17]. Mutlaq farqlar 2, 1 va 3. MAE kuniga 2 dona.",
    trap: "Sun’iy tarixdagi sinov haqiqiy do‘konda shuncha aniqlikni kafolatlamaydi. Tajribadagi MAE donada, loyiha testidagi MAE masshtablangan.",
    models: ["RNN", "LSTM", "GRU"],
    link: "savdo",
    use: "Modelni almashtirib bir mahsulot uchun kerakli buyurtmani solishtiring. So‘ng qoldiqni o‘zgartiring. Qoldiq qarorni o‘zgartiradi, prognoz esa bir xil qoladi.",
    code: "Har uch model 32 qiymatli oxirgi yashirin holatni 7 ta songa o‘tkazadi. Oxirgi qatorda oldingi haftaga bog‘liq qo‘shimcha hadni toping.",
    quiz: [
      [
        "Alohida c xotirasi qaysi modelda?",
        ["GRU", "RNN", "LSTM"],
        2,
        "LSTM yashirin holatga qo‘shimcha xotira saqlaydi.",
      ],
      ["Xatolar −2 va 4. MAE nechta?", ["3", "1", "6"], 0, "(2 + 4) / 2 = 3."],
      [
        "28 → 7 nimani anglatadi?",
        ["28 toifa va 7 filtr", "28 kun tarixdan 7 kun prognoz", "28 ta sinov"],
        1,
        "Faqat oldingi kunlar kirish bo‘ladi.",
      ],
    ],
  },
  {
    short: "NLP",
    icon: "chat",
    title: "Matndan ma’noga",
    tag: "NLP · embedding",
    intro:
      "O‘zbekcha izoh yozing. Har bir so‘zning raqami va 32 o‘lchovli vektorini ko‘rib, ikkita modelni solishtiring.",
    goal: "O‘quvchi token, identifikator va o‘rganilgan vektorni farqlaydi. So‘z tartibi qaysi modelga ta’sir etishini tajribada tekshiradi.",
    ask: "“Sifati yaxshi emas” va “emas yaxshi sifati” uchun vektorlar o‘rtachasi o‘zgaradimi?",
    answer:
      "Bir xil tokenlar saqlansa o‘rtacha o‘zgarmaydi. Transformer pozitsiyalarni ham oladi, shuning uchun uning ballari farq qilishi mumkin.",
    task: "“Sifati yaxshi” deb yozing. “Emas” so‘zini qo‘shing. Endi so‘zlarni teskari tartibda sinang. Ikkala model natijalarini qayd eting.",
    formula: "e = (E[t₁] + … + E[tₙ]) / n",
    steps: [
      [
        "Tozalash",
        "Harf kichraytiriladi. Turli apostroflar yagona belgiga keltiriladi. Belgilar va oraliqlar tokenlarni ajratishga yordam beradi.",
      ],
      [
        "Lug‘at",
        "Bizda so‘z token vazifasida. ID lug‘atdagi manzil. 0 to‘ldirish, 1 notanish so‘z uchun. ID kattaligi kuchliroq ma’no bildirmaydi.",
      ],
      [
        "Embedding",
        "Jadvaldagi har bir qatorda 32 ta o‘rganiladigan son bor. Ular tasniflash xatosini kamaytirish uchun yangilanadi. Bitta sonni mustaqil “ijobiylik” deb bo‘lmaydi.",
      ],
      [
        "Tasnif",
        "NLP modeli vektorlarni o‘rtachalaydi, chiziqli qatlam uchta ball beradi. Softmax ularni yig‘indisi 1 bo‘lgan ulushlarga aylantiradi.",
      ],
    ],
    example:
      "[1, 2] va [3, 0] vektorlarining o‘rtachasi [2, 1]. So‘zlar tartibi o‘zgarsa ham ayni natija chiqadi.",
    trap: "Notanish so‘zlar bir xil vektorga aylanadi. Modellar sun’iy qisqa izohlarda o‘qitilgan, kinoya va sheva xato natija berishi mumkin.",
    models: ["NLP", "Transformer"],
    link: "fikr",
    use: "Fikrlar bo‘limida bir nechta izohni qatorlarga ajrating. Model ikkilanadigan jumlalarda so‘zlarning qancha qismi lug‘atda borligini ko‘ring.",
    code: "tokens matnni ajratadi. encode 32 joyni to‘ldiradi. Padding o‘rtachani hisoblashda qatnashmaydi.",
    quiz: [
      [
        "Embedding nima?",
        ["O‘rganiladigan sonlar vektori", "Rasm filtri", "Sana"],
        0,
        "Jadvaldagi qator o‘qitish davomida o‘zgaradi.",
      ],
      [
        "Notanish token bu loyihada qaysi ID?",
        ["0", "1", "32"],
        1,
        "0 bo‘sh joy, 1 notanish so‘z.",
      ],
      [
        "O‘rtachalash nimani yo‘qotadi?",
        ["Hamma sonlarni", "Vektor uzunligini", "So‘z tartibini"],
        2,
        "Yig‘indi qo‘shiluvchilar tartibiga bog‘liq emas.",
      ],
    ],
  },
  {
    short: "Transformer",
    icon: "spark",
    title: "Diqqat mexanizmi",
    tag: "Transformer · attention",
    intro:
      "Bitta so‘zni yashiring. Har bir diqqat boshi jumlaning qaysi joylariga qanday vazn berishini tekshiring.",
    goal: "O‘quvchi Q, K, V vazifalarini ajratadi va diqqat jadvalidagi bitta qatorni o‘qiy oladi.",
    ask: "Jadvalda eng yorqin katak har doim model javobining yagona sababimi?",
    answer:
      "Yo‘q. Bu bitta bosh va qatlamdagi aralashtirish vazni. Boshqa boshlar, qiymat vektorlari, qoldiq ulanish va chiqish qatlamlari ham ta’sir qiladi.",
    task: "“Krossovka narxi _ turadi” jumlasida bo‘sh tokenni tanlang. 1- va 4-boshlarni qiyoslang. Keyin ikkinchi qatlamni ko‘ring.",
    formula: "Attention(Q,K,V) = softmax(QKᵀ / √dₖ) · V",
    steps: [
      [
        "Kirish",
        "Token vektoriga uning o‘rnini bildiruvchi vektor qo‘shiladi. Enkoder yashirilgan so‘zning chap va o‘ng tomonini ko‘radi.",
      ],
      [
        "Moslik",
        "Q so‘rov, K kalit, V uzatiladigan qiymat. Har bir so‘rov boshqa kalitlarga skalyar ko‘paytiriladi. Bitta boshda 32 / 4 = 8 o‘lchov bor.",
      ],
      [
        "Softmax",
        "Moslik √8 ga bo‘linadi. Har qatordagi softmax ulushlari yig‘indisi 1. Ular V vektorlarini aralashtiradi. To‘ldiruvchi joylar chiqarib tashlanadi.",
      ],
      [
        "Taxmin",
        "4 ta bosh birlashtiriladi. Ikki enkoder qatlami ishlagach, yashirilgan token holati lug‘at ballariga aylantiriladi. Eng yuqori balli uch so‘z ko‘rsatiladi.",
      ],
    ],
    example:
      "Ikki moslik teng bo‘lsa, softmax [0.5, 0.5]. Qiymatlar [2, 0] va [0, 4] bo‘lsa, bitta boshning vaznli yig‘indisi [1, 2].",
    trap: "MLM bitta yashirin tokenni topadi. Bu erkin suhbat modeli emas. Testda yangi mahsulot va tanish ibora juftliklari tekshirilgan.",
    models: ["MLM", "Transformer", "NLP"],
    link: "fikr",
    use: "Izohlar tasnifida Transformer va o‘rtacha vektorli modelni solishtiring. MLM uchun alohida lug‘at va alohida vaznlar o‘qitilgan.",
    code: "x.eq(2) yashirilgan tokenni topadi. Encoder mazmunli vektor qaytaradi. Output shu token uchun lug‘atdagi ballarni beradi.",
    quiz: [
      [
        "Diqqat qatori yig‘indisi qancha?",
        ["Boshlar soni", "1", "0"],
        1,
        "Softmax qator qiymatlarini normallashtiradi.",
      ],
      [
        "Pozitsiya vektori nimani qo‘shadi?",
        ["Toifa sonini", "Piksel rangini", "Token o‘rnini"],
        2,
        "Tartib haqida ma’lumot beradi.",
      ],
      [
        "V nimani bildiradi?",
        ["Uzatiladigan qiymat", "So‘rov", "Kalit"],
        0,
        "Q va K moslikni topadi, V aralashtiriladi.",
      ],
    ],
  },
  {
    short: "GAN",
    icon: "cube",
    title: "Yangi tasvir yaratish",
    tag: "GAN · generator va diskriminator",
    intro:
      "Ikki yashirin vektor orasida harakatlaning. Generator chiqishini hamda diskriminator va CNN bahosini ko‘ring.",
    goal: "O‘quvchi generator, diskriminator va tasniflagichning turli vazifalarini amalda ko‘rsatadi.",
    ask: "CNN “krossovka” uchun yuqori ball bersa, diskriminator ham yuqori baho berishi shartmi?",
    answer:
      "Yo‘q. CNN toifani aniqlaydi. Diskriminator berilgan toifadagi tasvirning o‘quv ma’lumotiga qanchalik o‘xshashini ajratishga o‘rgatilgan.",
    task: "Bir toifani saqlang. Aralashmani 0, 50 va 100 foizda ko‘ring. So‘ng ayni vektorlar uchun toifani almashtiring.",
    formula: "z = (1 − t)zₐ + tzᵦ     →     x = G(z, c)",
    steps: [
      [
        "Shart",
        "c — toifa kodi, z — 48 tasodifiy son. Bir xil z bilan boshqa c berilsa, generator boshqa toifani chizishga harakat qiladi.",
      ],
      [
        "Generator",
        "Zich qatlamlar 28 × 28 piksel hosil qiladi. Tanh chiqishi −1 va 1 oralig‘ida. Tajribada har nuqtada tarmoq qayta hisoblaydi.",
      ],
      [
        "Diskriminator",
        "Haqiqiy va sun’iy tasvirlar toifa bilan birga uzatiladi. D ikkilik xatoni kamaytiradi. G esa D ni o‘z tasviriga yuqori ball berishga undaydi.",
      ],
      [
        "Barqarorlik",
        "BatchNorm, Dropout, turli qadam kattaliklari va haqiqiy yorliqni 0.9 qilish qo‘llangan. Doim bir xil rasm chiqishi xilma-xillik yo‘qolganidan darak berishi mumkin.",
      ],
    ],
    example:
      "t = 0 bo‘lsa zₐ, t = 1 bo‘lsa zᵦ olinadi. t = 0.5 ikkita vektorni o‘rtachalaydi. Tasvir piksellari esa generatorning nochiziqli hisobidan keladi.",
    trap: "D balli mutlaq sifat yoki haqiqiylik kafolati emas. 500 eskizda CNN bilan moslik o‘lchangan. Inson bahosi alohida kerak.",
    models: ["GAN"],
    link: "studio",
    use: "Dizayn studiyasida 8 yangi tasvir oling. Bir xil ko‘rinishlar ko‘pmi? Qaysi eskizlarda CNN toifasi mos kelmadi?",
    code: "detach diskriminator yangilanganda generatorga gradient o‘tishini to‘xtatadi. Keyingi qadamda generator uchun alohida xato hisoblanadi.",
    quiz: [
      [
        "Generator kirishi nima?",
        ["Faqat tayyor javob", "Faqat test bahosi", "Shovqin va toifa"],
        2,
        "Shartli GAN tasodifiy vektor va toifa kodini oladi.",
      ],
      [
        "Diskriminatorning vazifasi?",
        [
          "Haqiqiy va yaratilgan tasvirni ajratish",
          "Sana topish",
          "So‘zlarni bo‘lish",
        ],
        0,
        "U ikki turdagi rasmni ajratishni o‘rganadi.",
      ],
      [
        "Har xil z bilan deyarli bir xil rasm chiqsa nima kuzatiladi?",
        [
          "Mukammal aniqlik",
          "Xilma-xillik kamayishi",
          "Test qismi kattalashishi",
        ],
        1,
        "Bu mode collapse belgisi bo‘lishi mumkin.",
      ],
    ],
  },
];
