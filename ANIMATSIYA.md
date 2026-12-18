# DL-LAB · animatsiyadan amaliy hisobgacha

Arxivni to‘liq oching va Windows’da **DL-LAB.bat** faylini ishga tushiring. Dastlabki o‘rnatish uchun internet va Python 3.12 yoki uv kerak. O‘rnatilgandan keyin darslar lokal ishlaydi. Ilova bilan birga [DL-LAB](http://127.0.0.1:5178/lab) ochiladi. Oldingi nusxa ishlayotgan bo‘lsa, uni yopib yangi nusxani ishga tushiring.

## Sinfda foydalanish

1. Bir mavzuni oching va **Nazariya** ichidan **Animatsiya**ni tanlang. **Animatsiya** dastlab birinchi sahnaning tayyor ko‘rinishini chiqaradi. ▶ tugmasi bilan boshidan ijro eting. Har darsda to‘rtta bo‘lim bor. Ularning davomiyligi o‘zbekcha izohga mos. Ovoz belgisi orqali nutqni o‘chirib, subtitr bilan davom etish mumkin.
2. **Har bosqichda to‘xtash**ni yoqing. Bosqich nomlari orqali lavhaga qayting. Tezlikni 0.5× dan 2× gacha o‘zgartirish mumkin. Pleerning o‘ng chetidagi ekran tugmasi proyektor uchun qulay.
3. Savolga avval o‘quvchilar javob bersin. **Javobni tekshirish** ochilganda ijro to‘xtaydi. Davom etish uchun ▶ ni bosing. 32 ta savol og‘zaki mashq uchun.
4. **Hisobni ko‘rish** yoki **Amaliy loyiha** orqali beshta namunani oching. Jadvaldan qator tanlang. Keyingi qadamga o‘ting yoki raqamli tugmani bosing. Qatorni almashtirsangiz, qadam saqlanadi.
5. **Koddagi belgilar** o‘zgaruvchilarni izohlaydi. **Shu bosqichgacha bo‘lgan kod** oldingi hisoblarni ham ochadi. Parchalar serverdagi Python funksiyasidan olinadi. Ular tayyor model va tanlangan kirishdan foydalanadi. Mustaqil skript sifatida ishlamaydi.
6. **Tajriba**da parametrni o‘zgartiring. **Nazariya**dagi formulani kuzatuvga bog‘lang. Darsni **Amaliy** ichidagi **Biznes** mashqi bilan yakunlang. O‘qituvchi rejasi va ish varag‘i [DL-LAB qo‘llanmasi](NEUROLAB.md)da tushuntirilgan.

## Birinchi darsda sinab ko‘ring

1. [A1 ovozli dars](http://127.0.0.1:5178/lab#A1-5)da etik tasviridan boshlang. Har bir neyron kirishlardan bitta qiymat hisoblaydi. Ulangan neyronlar bu qiymatlarni keyingi qatlamga uzatadi.
2. **Kirishlar** bo‘limida ikki belgi va 784 pikselni solishtiring. Kirishlar soni qatlam qanday bog‘langaniga qarab belgilanadi. Muayyan o‘qitilgan zich qatlam o‘ziga mos aniq uzunlikdagi kirishni kutadi.
3. [A1 tajribasi](http://127.0.0.1:5178/lab#A1-1)da **Kirishlar soni**ni 2, 3 va 5 ga almashtiring. Har bir yangi kirish bilan bitta vazn qo‘shiladi. Simulyator 1–5 oralig‘ida kichik misollar uchun mo‘ljallangan.
4. Uch signalga qayting. Birinchi hissa 0.80, ikkinchisi −0.20, uchinchisi 0.48. Yig‘indi 1.08. Siljish −0.30 qo‘shilgach 0.78 qoladi. Sigmoid taxminan 0.69 beradi. Bu bitta neyron chiqishi. Rasmdagi kiyim toifasi uchun butun tasniflagich ishlaydi.

## Qaysi ma’lumot ishlatiladi?

| Mavzu | Kirish | Amaliy kuzatuv |
|---|---|---|
| [A1](http://127.0.0.1:5178/lab#A1-5) | 2 belgi, 784 piksel va 3 signal bilan hisob, amalda Fashion-MNIST test rasmlari | Bitta neyronni tushunib, TensorFlow’da o‘qitilgan ANN va PyTorch CNN natijalarini qiyoslang. ANN hisobida eksport qilingan vaznlar ishlatiladi. |
| [A2](http://127.0.0.1:5178/lab#A2-5) | Testdagi 28 × 28 rasmlar | 4 × 4 bo‘lakni 255 ga bo‘lib, CNN kirish o‘lchamini tekshiring. |
| [A3](http://127.0.0.1:5178/lab#A3-5) | O‘qitish to‘plamidagi rasmlar | Oxirgi qatlam nusxasida gradient bo‘yicha bir qadam tashlang. Bir misoldagi xatoni umumiy aniqlikdan ajrating. |
| [A4](http://127.0.0.1:5178/lab#A4-5) | Test rasmlari | Oyna, yadro, 9 ta ko‘paytma, siljish, ReLU, maksimum va sinfni kuzating. |
| [A5](http://127.0.0.1:5178/lab#A5-5) | Sun’iy Krossovka savdosining dastlabki 5 ta test oynasi | 28 kundan 7 kunni bashorat qiling. RNN, LSTM va GRU mutlaq xatolarini solishtiring. |
| [A6](http://127.0.0.1:5178/lab#A6-5) | Sun’iy izohlar testidan 5 qator | Token ID, vektor, o‘rtacha, xom ball va sinf ulushlarini kuzating. |
| [A7](http://127.0.0.1:5178/lab#A7-5) | Bitta so‘zi yashirilgan 5 sun’iy test jumlasi | Bitta boshning diqqat vaznlarini to‘liq modelning so‘z taxminidan ajrating. Animatsiya uchun 2-qator tanlangan. |
| [A8](http://127.0.0.1:5178/lab#A8-5) | Test yorlig‘i va takrorlanuvchi shovqin | Generator asl rasmni ko‘rmaydi. Diskriminator va CNN turli vazifalarni bajaradi. |

**head(5)** tanlangan to‘plamdagi birinchi besh namunani beradi. A5 va A6 da asl CSV boshini ham alohida ochish mumkin. A2–A6 va A8 sahnalari birinchi namunaga asoslanadi. A5 oynalari qisman ustma-ust tushadi. Ko‘rsatilgan natijalar ta’lim uchun. Jadvaldagi qiymatlar yaxlitlangan, hisoblar asl aniqlikda bajariladi.

## Texnik ma’lumot

- `lab_trace.py` ichidagi funksiyalar model fayllarini o‘zgartirmaydi. `/api/lab/head/4` kabi manzillar hisoblangan natijalarni qaytaradi. Birinchi so‘rovdan keyin ma’lumot server xotirasida saqlanadi.
- `static/films/a1` dan `a8` gacha HyperFrames HTML loyihalari joylashgan. HyperFrames Player, GSAP va Prism fayllari `static/vendor` ichida. Brauzerga video xizmati yoki Node.js kerak emas.
- Animatsiyalar namuna va o‘qitilgan modellar asosida oldindan tuziladi. Model yoki dataset yangilansa, `.venv\Scripts\python.exe build_movies.py` bilan qayta yarating. Izohlar va `static/prompts.js` savollarini yangi natijalar bilan solishtiring, keyin serverni qayta ishga tushiring.
- Tekshiruv uchun `.venv\Scripts\python.exe -m unittest -q` ishlating. Server ochiq bo‘lsa, Playwright va Chrome bilan `check_movies.py`, `check_lab.py`, `check_ui.py` fayllarini ham ishga tushirish mumkin. Playwright faqat ishlab chiqish sinovlariga kerak.
- HyperFrames CLI 0.10.1 bilan alohida darsni tekshirish namunasi — `npx hyperframes@0.10.1 lint static/films/a4`. Har bir jumlaning vaqt belgisi `static/films/chapters.json` ichidagi `cues` ro‘yxatida.



## Ovoz va harakat

- Sakkiz darsda 128 ta jumla bor. Har dars 70–91 soniya davom etadi. Izohlar o‘zbek tilida [Gapiring Large v2](https://huggingface.co/islomov/gapi-uz-gapiring-v2) modelining m1 diktor ovozida yozilgan. Ijro vaqtida ovoz yaratish xizmatiga ulanilmaydi.
- `motion/stage.js` fazoviy koordinatalarni ekranga proyeksiyalaydi. Hajmli piksellar, neyronlar, impulslar va ikki o‘lchovli grafiklar brauzerda vaqt bo‘yicha chiziladi. Katta qatlamlarda barcha bog‘lanishlar o‘rniga namuna ko‘rsatiladi.
- HyperFrames MP3 ovozini va GSAP animatsiyasini bitta vaqt chizig‘ida boshqaradi. `voice.json` har jumlaning boshlanish vaqtini va ovoz balandligi qiymatlarini saqlaydi.
- Tayyor fayllarni ko‘rish uchun FFmpeg yoki ovoz kutubxonasi kerak emas. Faqat matn o‘zgarsa, `motion/teacher.txt`ni tahrirlang. Har bo‘limda to‘rtta jumla qoldiring. FFmpeg va ffprobe o‘rnatilgan muhitda `uv run --python 3.12 --with gapiring==0.2.1 --with tokenizers==0.22.2 motion/voice.py` buyrug‘i kerak. Og‘irliklar ilk ishga tushirishda yuklanadi. Sintez kompyuterda ishlaydi. Keyin loyiha Python muhitida `python build_movies.py` va `python render_lessons.py` ni bajaring. Render uchun Node 22+, HyperFrames CLI va FFmpeg kerak. Videolar static/videos ichiga yoziladi.

Har bir darsdagi **MP4 yuklash** tugmasi videoni yuklaydi. **Biznes** bo‘limida alohida [8 ta qaror mashqi](BIZNES.md) bor. Ovoz litsenziyasi va dataset manbalari ham shu qo‘llanmada.
