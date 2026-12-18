// Pause-friendly questions for the four chapters of each lesson.
const filmPrompts = [
  [
    [
      "Neyron va neyron tarmog‘i qanday farq qiladi?",
      "Neyron kirishlardan bitta qiymat hisoblaydi. Tarmoqda ko‘plab neyronlar bog‘langan. Birining chiqishi keyingi qatlamga kirish bo‘ladi.",
    ],
    [
      "Har bir neyron doim uchta son oladimi?",
      "Kirishlar sonini model tuzilishi belgilaydi. Bo‘y va en uchun 2 ta, 28 × 28 kulrang rasmning barcha pikseliga ulangan neyron uchun 784 ta. Keyingi qatlamda bu son yana boshqacha bo‘lishi mumkin.",
    ],
    [
      "Ikkinchi signalni ikki baravar oshirsak-chi?",
      "Vazn −0.4. Kirish 0.5 dan 1 ga oshsa, hissasi −0.2 dan −0.4 ga tushadi. Qolgan qiymatlar o‘zgarmasa, yig‘indi 0.2 ga kamayadi.",
    ],
    [
      "Yig‘indi nol bo‘lsa-chi?",
      "Sigmoid 0.5 beradi. Yig‘indi musbat bo‘lsa 0.5 dan yuqori, manfiy bo‘lsa undan past qiymat chiqadi.",
    ],
  ],
  [
    [
      "16 katak butun rasmning qancha qismi?",
      "28 × 28 = 784. Faqat markazdagi 16 piksel, ya’ni rasmning taxminan 2 foizi kattalashtirilgan.",
    ],
    [
      "Bir xil rasm testga ham tushsa-chi?",
      "Model oldin ko‘rgan rasmni eslab qolishi mumkin. Bunday test yangi kiyimlarni tanish qobiliyatini ortiqcha baholaydi.",
    ],
    [
      "Nega aynan 255?",
      "8 bitda 256 xil qiymat bor. Ular 0 dan 255 gacha. Eng kattasini 255 ga bo‘lsak 1 chiqadi.",
    ],
    [
      "Nega modelni testga qarab tanlamaymiz?",
      "Test orqali sozlamani tanlasak, javoblar qarorimizga ta’sir qiladi. Shu maqsadda alohida validatsiya to‘plami bor.",
    ],
  ],
  [
    [
      "Birinchi qatlamda nechta vazn bor?",
      "784 × 128 = 100 352 ta ulanish. 128 ta siljishni qo‘shsak, 100 480 ta parametr bo‘ladi.",
    ],
    [
      "Nega uchta ulush yig‘indisi 100% bo‘lmasligi mumkin?",
      "10 sinfdan faqat yetakchi uchtasi ko‘rsatilgan. Barcha sinflarning yaxlitlashdan oldingi ulushlari yig‘indisi 1.",
    ],
    [
      "p = 0.5 bo‘lsa xato qancha?",
      "−ln(0.5) ≈ 0.693. To‘g‘ri javobga pastroq ulush ajratilsa, xato kattalashadi.",
    ],
    [
      "Bitta qadamdan so‘ng nima tekshiriladi?",
      "O‘sha rasmning oldingi va yangi xatosini solishtiring. Boshqa rasmlarda ham foyda bo‘lganini validatsiya orqali tekshiramiz.",
    ],
  ],
  [
    [
      "Markazda qaysi piksel turibdi?",
      "Indekslar noldan boshlanadi. x = 13 ustun va y = 15 qatorga mos piksel qiymati 99 / 255 ≈ 0.388.",
    ],
    [
      "Nega natija bitta son?",
      "Yadro 9 ta qiymatni 9 ta vaznga ko‘paytiradi. Ko‘paytmalar yig‘indisiga bitta siljish qo‘shiladi.",
    ],
    [
      "O‘lcham nega yarmiga tushdi?",
      "2 × 2 oyna ikki piksel qadam bilan yuradi. 28 × 28 xaritadan 14 × 14 ta maksimum olinadi.",
    ],
    [
      "3 136 ta kirish qanday hosil bo‘ldi?",
      "Har bir 7 × 7 xaritada 49 ta qiymat bor. 64 ta kanal uchun 49 × 64 = 3 136.",
    ],
  ],
  [
    [
      "Nega oxirgi 7 kunni yashiramiz?",
      "Prognoz tuzilayotgan paytda kelajak savdosi noma’lum. Sinovda ham shu sharoitni saqlaymiz.",
    ],
    [
      "Xotira h nimani bildiradi?",
      "Bu yerda h — 32 ta son. Oddiy RNN ularni yangilaydi, LSTM alohida xotira holatini ham olib yuradi. GRU esa ikki darvozadan foydalanadi.",
    ],
    [
      "Birinchi kundagi mutlaq xato qancha?",
      "Taxmin va kuzatuvni ayirib modulini olamiz. |16.9 − 12| ≈ 4.9 dona.",
    ],
    [
      "Bir hafta yetarlimi?",
      "Beshta oynani solishtiring. Qo‘shni oynalarning kunlari kesishadi. Umumiy sifat uchun butun test davri kerak.",
    ],
  ],
  [
    [
      "Katta ID kuchli salbiy ma’noni bildiradimi?",
      "ID lug‘atdagi qator raqami. Ma’no haqidagi signalni model o‘rgangan vektor beradi.",
    ],
    [
      "Bitta so‘z necha qiymat bilan ifodalanadi?",
      "Bu modelda 32 ta. Uchta token uchun 3 × 32 = 96 ta qiymat olinadi.",
    ],
    [
      "So‘zlar joyini almashtirsak nima bo‘ladi?",
      "Yig‘indi o‘zgarmaydi. Demak, oddiy o‘rtacha ham bir xil. Transformerda joylashuv hisobga olinadi.",
    ],
    [
      "Nega ikkita sinfga ham ulush berildi?",
      "Model har bir sinfga ball beradi. Softmax eng katta ballga eng katta ulushni ajratadi. Qolgan ulushlar noaniqlikni ko‘rsatadi.",
    ],
  ],
  [
    [
      "Yashirin so‘zni model oldindan ko‘radimi?",
      "Kirishda uning o‘rnida maxsus token turadi. Haqiqiy so‘z o‘qitishda xatoni, sinovda aniqlikni hisoblash uchun kerak.",
    ],
    [
      "Bosh deganda nima tushuniladi?",
      "Har bir diqqat boshi o‘z so‘rov, kalit va qiymat vektorlarini hisoblaydi. Bu modelda 32 o‘lchov 4 ta 8 o‘lchovli boshga bo‘linadi.",
    ],
    [
      "Eng qalin strelka javobni bildiradimi?",
      "U bitta bosh qaysi kirishga ko‘proq vazn berganini ko‘rsatadi. Javob esa barcha boshlar va keyingi qatlamlardan so‘ng olinadi.",
    ],
    [
      "Nega bu mashq suhbat botidan farq qiladi?",
      "Enkoder bo‘sh joyning ikki tomonini ko‘radi va lug‘atdan bitta so‘zni tanlaydi. Keyingi so‘zni yaratish boshqa vazifa.",
    ],
  ],
  [
    [
      "Seed bir xil qolsa nima bo‘ladi?",
      "Bir xil model, toifa va seed bilan shovqin takrorlanadi. Shu sababli tajribani qayta tekshirish mumkin.",
    ],
    [
      "58 ta son qayerdan keldi?",
      "48 ta shovqin qiymatiga 10 ta sinf kodi qo‘shib ulanadi. Tanlangan sinf katagida 3, qolganlarida 0 turadi.",
    ],
    [
      "D ballari yig‘indisi 1 bo‘lishi kerakmi?",
      "Har bir rasm alohida tekshiriladi. Diskriminator asl tasvirga yuqori, sun’iy tasvirga past ball berishni o‘rganadi.",
    ],
    [
      "CNN toifani topgan bo‘lsa, eskiz yaxshimi?",
      "Toifa bir mezon. Turli seed bilan yaratilgan rasmlar xilma-xilligi, konturlari va nuqsonlarini ham tekshiring.",
    ],
  ],
];
