# DL-LAB

O‘zbek tilidagi sakkizta dars. **Nazariya** bo‘limida tushuncha, ovozli animatsiya va [modellar taqqoslanishi](https://xamidjonovk.github.io/DL-LAB/#A4-7) bor. **Amaliy** bo‘limida tajriba, loyiha va biznes mashqi berilgan. Yuqoridagi oy yoki quyosh tugmasi kunduzgi va tungi ko‘rinishni almashtiradi.

[DL-LAB saytini ochish](https://xamidjonovk.github.io/DL-LAB/) · [Ovozli darslar](ANIMATSIYA.md) · [Biznes mashqlari va ma’lumot manbalari](BIZNES.md) · [O‘qituvchi qo‘llanmasi](NEUROLAB.md) · [8 ta MP4](https://github.com/xamidjonovk/DL-LAB/releases/tag/v1.0) · [To‘liq arxiv](https://github.com/xamidjonovk/DL-LAB/releases/download/v1.5/DL-LAB.zip)

A4 → Biznes sahifasida 4-rasmni tanlang. Model 8 ni 9 deb o‘qigan. Minimal ishonchni 85% dan 50% ga tushirib, avtomatik qabul qilingan xatolarni sanang.

## Vizual tushuntirishlar

Har bir darsdagi Nazariya → Tushuncha qismida to‘rt bosqichli chizma mavjud. Tugmalar orqali ma’lumotning kirishdan natijagacha bo‘lgan yo‘lini kuzating. Chizmalardagi soddalashtirilgan raqamlar misol sifatida ko‘rsatilgan. Ularning ostida o‘qitilgan modellardan olingan haqiqiy natijalarni boshqa namunalarda solishtirish mumkin.

TensorFlow logotipi [TensorFlow Transform](https://github.com/tensorflow/transform/blob/master/docs/images/tf_full_color_primary_icon.svg), PyTorch logotipi [PyTorch](https://github.com/pytorch/pytorch/blob/main/docs/source/_static/img/pytorch-logo-dark.svg) manbalaridan olingan. Har darsdagi 3D ko‘rgazma sun’iy intellekt bilan yaratilgan va jarayonni soddalashtiradi. Bosiladigan sxemalar ko‘rinadigan sonlarni hisoblaydi, model namunalarida esa o‘qitilgan model natijalari olinadi.

## Bir neyronni ikki kutubxonada o‘qitish

[A1 nazariyasi](https://xamidjonovk.github.io/DL-LAB/#A1-2) va [ikki kodning amaliy taqqoslanishi](https://xamidjonovk.github.io/DL-LAB/#A1-3). 2 km yo‘l uchun haqiqiy narx 6 ming so‘m. Boshlang‘ich vazn 1, siljish 0. SGD tezligi 0,0625. To‘rt qadamda taxmin 2 dan 5,75 ming so‘mga yetadi. Bitta misol o‘qitish mexanizmini ko‘rsatadi. Boshqa masofalarda aniqlikni baholash uchun alohida ma’lumot kerak.

TensorFlow va PyTorch o‘rnatilgan muhitda [framework_lesson.py](framework_lesson.py) faylini ishga tushiring. Skript ikkala kodni bajaradi, natijalar tengligini tekshiradi va darsda ko‘rinadigan kod hamda natijalarni qayta yozadi. Brauzer saqlangan qadamlarni ko‘rsatadi. [Keras qo‘llanmasi](https://www.tensorflow.org/guide/keras/training_with_built_in_methods) va [PyTorch qo‘llanmasi](https://docs.pytorch.org/tutorials/beginner/basics/optimization_tutorial.html).

## Ikki ish muhiti

- Mahalliy Flask nusxasi Python, NumPy va PyTorch bilan hisoblaydi. Windows’da DL-LAB.bat ni oching. GitHub klonida MP4 fayllar relizdan olinadi. To‘liq ZIPda videolar ham bor.
- GitHub Pages uchun `python build_site.py --github-pages` buyrug‘i sahifalar va modellarni `.render/pages/DL-LAB` ichiga chiqaradi. Shu papka tarkibi `gh-pages` tarmog‘ining ildiziga joylanadi. Mahalliy tekshiruv uchun `python -m http.server 5186 --bind 127.0.0.1 -d .render/pages` ni ishga tushiring va `http://127.0.0.1:5186/DL-LAB/` manzilini oching.
- Domen ildizidagi nusxa uchun `python build_site.py` model vaznlarini, namuna va sahifalarni `sites/neurolab/dist` ichiga chiqaradi. Shu papkani HTTP server bilan oching. `browser_inference.js` o‘qitilgan qatlamlarni brauzerda hisoblaydi. Fotosurat va CSV foydalanuvchi qurilmasida qayta ishlanadi. Rasmni kichraytirishda brauzer va Pillow orasida kichik farq bo‘lishi mumkin. Dars izlari va biznes misollari oldindan hisoblangan.
- Testlar uchun `python -m unittest -q` ni bajaring. Playwright va Chrome o‘rnatilganida `python check_public.py http://127.0.0.1:5183/` brauzer hisoblarini PyTorch bilan solishtiradi. Avval `python -m http.server 5183 --bind 127.0.0.1 -d sites/neurolab/dist` ni ishga tushiring.

## Savdo loyihasi


**Kurs ishi mavzusi** — Tasvir, vaqt qatori va o‘zbekcha matnni neyron tarmoqlar yordamida tahlil qilish asosida kiyim do‘konida haftalik zaxirani rejalashtirish.

Do‘kon egasi “Keyingi haftaga shu toifadan yana nechta dona olishim kerak?” degan savolga javob izlaydi. DL-LAB rasm orqali toifa tanlaydi, 28 kunlik sotuvdan kelgusi 7 kunni hisoblaydi va ombordagi qoldiqni ayiradi. Sotuvchi shu toifadagi salbiy izohlarni ko‘rib chiqadi, yangi eskizlarni sinaydi va CSV hisobot oladi. Haqiqiy buyurtmani sotuvchining o‘zi beradi.

## Ishga tushirish

Windows’da ZIP faylni to‘liq oching va **DL-LAB.bat** faylini ikki marta bosing. Ilova [127.0.0.1:5178](http://127.0.0.1:5178) manzilida ochiladi. Ushbu kompyuterda muhit va modellar tayyor. Boshqa Windows kompyuterida Python 3.12 yoki uv kerak. Birinchi ishga tushirishda paketlar internetdan olinadi. Keyingi ishga tushirishlar lokal. Serverni to‘xtatish uchun u ochilgan terminalda Ctrl+C bosing.

Qo‘lda ishga tushirish uchun PowerShell’da loyiha ichida quyidagilarni bajaring. Muhit mavjud bo‘lsa, faqat oxirgi buyruq yetadi.

```powershell
uv venv --python 3.12 .venv
uv pip install -r requirements.txt
.venv\Scripts\python.exe app.py
```

## Birinchi sinov

1. Krossovka toifasida RNN va 124 dona qoldiq bilan boshlang. Namunada kelgusi hafta 212 dona, qo‘shimcha buyurtma 88 dona. Qoldiqni 230 ga oshirsangiz, buyurtma 0 bo‘ladi.
2. **Rasmdan topish** tugmasidan foydalaning. Fashion-MNIST namunasini yoki bir tekis fonda, markazda bitta mahsulot tasvirlangan JPG, PNG yoki WebP faylni tanlang. Chapdagi rangli chizma toifa belgisi. Algoritmga kirgan kulrang tasvir muloqot oynasida ko‘rinadi. Taklifni tekshiring va kerak bo‘lsa toifani qo‘lda almashtiring.
3. **Fikrlar** bo‘limiga o‘ting. Har qatorga bitta o‘zbekcha izoh kiriting. “Tahlil qilish” tugmasi ikki model natijasini chiqaradi. Matn o‘zgarsa, oldingi xulosa yangidan tahlil qilinmaguncha o‘chadi.
4. **Savdo tahlili** sahifasiga qayting. Pastda izohlar xulosasi va model xatosini oching. **Hisobot olish** 28 kunlik tarix, 7 kunlik prognoz, qoldiq, buyurtma va tahlil qilingan izohlar sonini CSV qilib saqlaydi. Xulosalar tarixning oxirgi sanasida yoziladi.
5. **Dizayn studiyasi** bir toifa uchun 8 yangi GAN eskizini yaratadi. Eskiz ustiga bosing va PNG nusxasini saqlang. **Laboratoriya** bo‘limida A1–A8 tajribalari, yo‘qotish grafiklari va A7 uchun yashirilgan so‘zni topish mashqi bor.

## O‘z savdo tarixingiz

**CSV yuklash** orqali UTF-8 fayl tanlang. Ikki ustunli fayl faqat tanlangan toifaga biriktiriladi. Quyidagi parcha formatni ko‘rsatadi.

```csv
date,sales
2026-06-01,24
2026-06-02,17
2026-06-03,0
```

- Haqiqiy faylda kamida 28 kun bo‘lsin. Sana takrorlanmasin. Savdo bo‘lmagan kunni 0 deb yozing. Ma’lumoti yo‘q kun bilan savdosi yo‘q kunni ajrating. Miqdor butun son, 0–1 000 000 dona.
- [Tayyor namuna](data/sales.csv) 10 toifali keng jadval. Undan tanlangan toifaning ustuni olinadi. Boshqa toifada shu fayldan foydalanish uchun o‘sha toifada qayta yuklang. **Namunaga qaytish** joriy toifadagi yuklamani bekor qiladi.
- 35 kundan boshlab tizim oxirgi 1–8 to‘liq haftada tarixiy sinov o‘tkazadi. Har haftani bashorat qilishda faqat o‘sha haftadan oldingi 28 kun olinadi. Xato kuniga dona hisobida. Oldingi haftani takrorlash usuli bilan qiyoslang.
- CSV modelga kirish qiymatlarini beradi. Yuklash model vaznlarini o‘zgartirmaydi. Foydalanuvchi fayllari, izohlari va qoldiqlari sahifani yangilaganda saqlanmaydi. Hisobotni oldindan olib qo‘ying.

## A1–A8 xaritasi

| Mavzu | Bajarilgan ish | Asosiy fayllar |
|---|---|---|
| A1 | TensorFlow/Keras va PyTorch’da model qurish, o‘qitish, validatsiya | [train_ann.py](train_ann.py), [training.py](training.py) |
| A2 | Rasmlarni olish va xeshni tekshirish, tozalash, bo‘lish, masshtablash | [dataset.py](dataset.py), [features.py](features.py), [train_store.py](train_store.py) |
| A3 | ANN, Dropout, o‘qitish va validatsiya grafiklari | [train_ann.py](train_ann.py), [app.js](static/app.js) |
| A4 | CNN, 3 × 3 filtrlar, pooling, 10 sinf, ANN bilan taqqoslash | [nets.py](nets.py), [train_vision.py](train_vision.py) |
| A5 | RNN, LSTM, GRU, 28 → 7 kun, tarixiy sinov | [train_store.py](train_store.py), [app.py](app.py) |
| A6 | Tokenizatsiya, o‘rganiladigan 32 o‘lchovli embedding, izohlar tasnifi | [features.py](features.py), [nets.py](nets.py) |
| A7 | Transformer enkoderi, to‘rtta diqqat boshi, tasniflash va yashirilgan so‘zni topish | [train_store.py](train_store.py), [train_mlm.py](train_mlm.py) |
| A8 | Shartli GAN, generator, diskriminator, toifa mosligi va xilma-xillik | [train_vision.py](train_vision.py), [nets.py](nets.py) |

## Tajriba natijalari

O‘qitish bir xil boshlang‘ich urug‘ bilan CPU’da bajarildi. ANN, CNN, matn va prognoz modellarida validatsiya yo‘qotishi eng kichik bo‘lgan vaznlar tiklandi. Natijalar [models](models) papkasidagi JSON fayllaridan olingan.

| Vazifa | O‘qitish / validatsiya / test | Test natijasi |
|---|---|---|
| Kiyim toifasi | 54 000 / 6 000 / 10 000 rasm | ANN 87,64%, CNN 90,79% |
| 7 kunlik prognoz | 6 030 / 1 300 / 1 310 oyna | Normallashtirilgan MAE — RNN 0,210, LSTM 0,224, GRU 0,222, oldingi hafta 0,265 |
| Izoh kayfiyati | 1 598 / 255 / 459 izoh | Oddiy NLP 92,59%, Transformer 89,54% |
| Yashirilgan so‘z | 1 080 / 108 / 108 misol | MLM 91,67% |
| GAN | 54 000 o‘quv rasmi, 35 epoxa | 500 eskizdan 401 tasi CNN bo‘yicha so‘ralgan toifaga mos, piksel standart og‘ishi 0,172 |

MAE — mutlaq farqlarning o‘rtachasi. Tajribada har oynadagi sonlar oldingi 28 kun o‘rtachasiga bo‘linadi, maxraj kamida 1 bo‘ladi. Ilova sotuvni yana donaga aylantiradi. Har kun yaxlitlangach, buyurtma **max(0, 7 kunlik prognoz yig‘indisi − qoldiq)** bo‘ladi. Izohlar ogohlantirish uchun ishlatiladi. Ularning talabga ta’siri ushbu to‘plamda o‘lchanmagan.

## Ma’lumot va chegaralar

- Tasvirlar [Zalando Fashion-MNIST](https://github.com/zalandoresearch/fashion-mnist) to‘plamidan. 28 × 28 kulrang piksel, 10 toifa. [Litsenziya](data/Fashion-MNIST-LICENSE.txt). Namuna tasvirlari va o‘quv fayllari arxivga kiritilgan. Oddiy telefon fotosuratlari boshqa taqsimotga ega. Fonda bir nechta buyum bo‘lsa, aniqlik pasayishi mumkin.
- [Savdo tarixi](data/sales.csv) haftalik va mavsumiy o‘zgarishlar bilan yaratilgan 910 kunlik **sun’iy** qator. Sinov oynalari qisman ustma-ust tushadi, maqsad sanalari bo‘limlar orasida kesishmaydi. Savdoni talabga teng deb olish, ayniqsa mahsulot tugagan kunlarda, xato keltiradi. Chegirma, yetkazish muddati, yo‘ldagi buyurtma va xavfsizlik zaxirasi alohida hisoblanmagan.
- [Izohlar](data/reviews.csv) mualliflik iboralaridan sun’iy tuzilgan. Izoh tasnifida iboralar bo‘yicha ajratilgan, bir ibora takrorlari mustaqil mijozlarni anglatmaydi. MLM sinovida tanish iboralarning mahsulot bilan yangi juftliklari tekshiriladi. Foizlar real mijozlarda kafolatlangan natija emas.
- GAN natijasi kichik eskiz. CNN bilan moslik va tasvirlar xilma-xilligi estetik bahoni to‘liq ifodalamaydi. Studiyada ko‘rsatilgan foiz tanlangan toifaning softmax qiymati, nom esa eng yuqori qiymatli sinf.
- Sahifa [Manrope](https://fontsource.org/fonts/manrope) shriftidan foydalanadi. [OFL](static/Manrope-OFL.txt). Lokal Flask serveri bitta kompyuterda namoyish va o‘qish uchun mo‘ljallangan.

## Qayta o‘qitish va tekshirish

Qayta o‘qitish shu nomdagi vaznlar va yaratiladigan CSV fayllarni yangilaydi. Dastlabki natijani saqlamoqchi bo‘lsangiz, arxivdan alohida nusxa oching. Serverni to‘xtatib, Python 3.12 muhitida bajaring.

```powershell
uv pip install -r requirements-lock.txt
.venv\Scripts\python.exe train_ann.py
.venv\Scripts\python.exe train_vision.py
.venv\Scripts\python.exe train_store.py
.venv\Scripts\python.exe train_mlm.py
.venv\Scripts\python.exe -m unittest -v
```

TensorFlow ANN vaznlarini Keras hamda NPZ formatida saqlaydi. Ilova Dense → ReLU → Dense hisobini NumPy orqali bajaradi, shu sabab tayyor loyihani ishlatish uchun TensorFlow shart emas. Boshqa modellar PyTorch’da ishlaydi. Brauzer sinovi uchun serverni ishga tushiring, Chrome o‘rnatilgan muhitda `uv pip install playwright` va `.venv\Scripts\python.exe check_ui.py` buyruqlarini bajaring.

[Himoya ssenariysi va savollar](HIMOYA.md)

