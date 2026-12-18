# DL-LAB kurs ishini himoya qilish

## Tadqiqot savoli

Kiyim do‘konida mahsulotni aniqlash, talabni oldindan baholash va xaridor fikrlarini ko‘rib chiqishni bitta jarayonda qanday tashkil qilish mumkin? Murakkabroq model sodda usuldan qachon ustun keladi?

**Obyekt** — kiyim do‘konida mahsulot toifasi bo‘yicha zaxira rejalashtirish jarayoni.

**Predmet** — tasvir, kunlik savdo ketma-ketligi va o‘zbekcha matn uchun neyron tarmoqlar hamda ularning sinov natijalari.

**Amaliy natija** — yetti kunlik talab jadvali, yetishmayotgan zaxira miqdori, mijoz fikrlari xulosasi va yuklab olinadigan hisobot.

## Besh daqiqalik namoyish

| Vaqt | Amal | Nimani tushuntirish kerak |
|---|---|---|
| 0:00–0:40 | Savdo tahlilini oching | Krossovka misolida 203 dona o‘tgan haftada sotilgan. Keyingi haftaga 212 dona kutilmoqda. Ma’lumotlar namuna ekanini ayting. |
| 0:40–1:20 | “Rasmdan topish” → “Fashion-MNIST namunasini sinash” | ANN tasvirni 784 songa yoyadi. CNN qo‘shni piksellarni filtr bilan o‘rganadi. Laboratoriyada A1–A4 natijalarini ko‘rsating. |
| 1:20–2:20 | Qoldiqni 124 dan 230 ga almashtiring, so‘ng RNN, LSTM, GRU ni sinang | 212 − 124 = 88. Qoldiq 230 bo‘lsa, 18 dona ortadi. “Model qancha adashdi?” bo‘limi oldingi haftalar bilan solishtiradi. |
| 2:20–3:10 | Fikrlar → “Tahlil qilish” → Savdo tahlili → “Hisobot olish” | “Narxi qancha?” va “O‘lchami kichik keldi” turli vaziyatlar. Sotuvchi salbiy izoh sababini tekshiradi. Izohlar soni hisobotga kiradi. |
| 3:10–4:00 | Laboratoriya → A7 → “Krossovka narxi _ turadi” → “Topish” | Model so‘zning ikki tomonidagi kontekstdan foydalanadi. “Qancha” taxminini ko‘rsating. So‘ng oddiy NLP va Transformer natijalarini qiyoslang. |
| 4:00–4:35 | Dizayn studiyasi → “Yangi eskizlar” | Bir xil toifa kodi va har safar boshqa tasodifiy vektor beriladi. Mos kelmagan eskiz bo‘lsa, sababini muhokama qiling. |
| 4:35–5:00 | Laboratoriya → A8 | Generator va diskriminator yo‘qotishlari, CNN mosligi va xilma-xillikni izohlang. Haqiqiy savdo ma’lumotlari bilan sinov zarurligini ayting. |

## Komissiya so‘rashi mumkin bo‘lgan savollar

**Nima uchun hamma joyda Transformer ishlatilmadi?** Tasvirda CNN fazoviy qo‘shnilikni, vaqt qatorida rekurrent tarmoq ketma-ketlikni o‘rganadi. Qisqa izohlar sinovida oddiy embedding modeli 92,59%, Transformer 89,54% aniqlik berdi. Murakkablikning foydasi ma’lumotga bog‘liq.

**Model xatosi qayerdan ma’lum?** Har bir vazifada validatsiya vaznlarni tanlashga, test yakuniy bahoga xizmat qiladi. Rasmlarda CNN ANNdan 3,15 foiz punkt ustun. Talab sinovida RNN xatosi 0,210, haftani takrorlash xatosi 0,265. Bu masshtablangan MAE, foiz yoki dona emas.

**Vaqt qatorida kelajak ma’lumoti aralashmaydimi?** Birinchi 637 kun o‘qitish, keyingi 136 kun validatsiya, oxirgi 137 kun test maqsadlari uchun. Har bir prognoz faqat undan oldingi 28 kun bo‘yicha masshtablanadi. Chegarani kesib o‘tadigan 7 kunlik maqsadlar olinmaydi.

**Nega GAN kerak?** Katalogdagi toifa uchun turli siluetlar hosil qilish va CNNni yangi sun’iy rasmlarda tekshirish uchun. Diskriminator haqiqiy va yaratilgan rasmni ajratadi. Generator diskriminatorni ishontirishni o‘rganadi. Diskriminatorda Dropout va haqiqiy yorliqni 0,9 qilish, generatorda BatchNorm qo‘llangan.

**Qaysi ma’lumotlar haqiqiy?** Fashion-MNIST rasmlari haqiqiy ochiq to‘plamdan. Savdo va izohlar sun’iy. Foydalanuvchi CSV yuklaganda o‘z tarixida qisqa tekshiruv o‘tkazishi mumkin. Mahalliy biznes samaradorligini tasdiqlash uchun yangi davrdagi sotuv, qoldiq tugagan vaqtlar va yetkazib berish muddati kerak bo‘ladi.

**Ishni qanday davom ettirish mumkin?** Real do‘kondagi har bir mahsulot kodi bo‘yicha tarix yig‘ish, takroriy buyurtmalarni ajratish, sifatli izohlar to‘plamini belgilash va modelni keyingi bir necha oyda oddiy prognoz bilan solishtirish. Zaxira yetishmagan kunlar va ortib qolgan dona sonini ham o‘lchash lozim.

