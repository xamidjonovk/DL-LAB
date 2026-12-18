# DL-LAB · AI va neyron tarmoqlar

DL-LAB ichidagi o‘zbekcha virtual laboratoriya. Windows’da **DL-LAB.bat** ni ikki marta bosing. Server ishlayotgan bo‘lsa, [DL-LAB](http://127.0.0.1:5178/lab) manzilini oching. Savdo ilovasi [DL-LAB](http://127.0.0.1:5178/#savdo) manzilida. Boshqa kompyuterda arxivni to‘liq ochib, Python 3.12 yoki uv bilan birinchi marta ishga tushiring. Birinchi o‘rnatishda paketlar internetdan olinadi. Keyin mashg‘ulotlar lokal ishlaydi.

## Dars olib borish

1. A1–A8 mavzularidan birini tanlang. Telefonda menyu yuqori chapda.
2. **Dars rejasi** tugmasida 20 daqiqalik namoyish rejasi va sinfga savol bor. Avval taxminlarni eshiting. Keyin javobni oching. O‘quvchi ish varag‘i javoblarsiz chop etiladi.
3. **Dars rejimi** katta ekranga mo‘ljallangan. To‘liq ekranga ruxsat bo‘lmaganda ham kattalashtirilgan ko‘rinish ishlaydi. 1–8 bilan mavzuni, ← va → bilan bo‘limni tanlang. Shkalada yoki rasmda turgan bo‘lsangiz, avval bo‘sh joyni bosing. Esc bilan qayting.
4. **Nazariya** ichida **Tushuncha**ni o‘qing, so‘ng **Animatsiya**ni ko‘ring. **Taqqoslash**da bir xil kirishni ikki yoki uch usulga berib, farqini tushuntiring.
5. **Amaliy** ichida **Tajriba**da parametrni o‘zgartiring. **Amaliy loyiha**da ma’lumotning dastlabki beshta qatori, Python kodi va natijalarini ko‘ring. **Biznes**da qaror chegarasini sinang.

## Amaliy laboratoriya

1. [Amaliy mashg‘ulotni oching](http://127.0.0.1:5178/lab#A1-1). Simulyator topshiriq qadamlarini hisoblangan natijaga qarab belgilaydi. Chap menyudan boshqa mavzuni tanlasangiz, amaliy bo‘lim ochiq qoladi.
2. **Qayd etish** tugmasini bosing. Bitta parametrni o‘zgartiring. **Daftar**da tayanch qatorni tanlang. Δ joriy natijadan tayanch qiymatni ayiradi. Foizli ko‘rsatkichlar farqi foiz punktlarida beriladi.
3. **Grafik va kod** ichida sichqoncha yoki shkala bilan nuqtani tekshiring. Grafikni CSV sifatida yuklash mumkin. A4 da ustunni tanlasangiz, simulyatordagi filtr ham almashadi.
4. Python misolini **Ishga tushirish** yoki **Ctrl + Enter** orqali bajaring. Koddagi `qator` ro‘yxatida 2–500 ta son bo‘lsa, indekslar bo‘yicha grafik chiqadi. Kodni tahrirlaganingizda kirish qiymatlari saqlanadi. **Tiklash** tahrirni almashtirib, joriy tajriba qiymatlarini oladi. O‘z kodingizni saqlash uchun darsdan chiqishdan oldin **.py** ni bosing.
5. **Loyiha**da beshta namuna bilan hisoblash zanjirini kuzating. **O‘qitish**da ikkala grafik uchun bitta epoxani tanlang. Saqlangan modelni tanlashda validatsiya xatosi ishlatiladi. GAN uchun oxirgi epoxa ko‘rsatiladi. **Biznes**da chegara grafigi beshta namuna bo‘yicha qaysi qarorlar almashishini ko‘rsatadi.

### Python muhiti

Misollar mahalliy MicroPython WebAssembly orqali alohida brauzer ishchisida bajariladi. Har safar yangi muhit yaratiladi. Vaqt chegarasi 5 soniya. Katta modellar avvalgi hisoblash mexanizmida ishlaydi. Kod oynasi tanlangan tajribadagi qiymatlarni oladi. PyTorch, TensorFlow va NumPy talab qiladigan loyiha kodlari uchun loyihaning to‘liq Python muhitini ishlating.

`static/vendor/micropython.js` va `micropython.wasm` manbasi `@micropython/micropython-webassembly-pyscript@1.29.0-6`. Litsenziya [MicroPython-LICENSE](static/vendor/MicroPython-LICENSE) faylida. WebAssembly fayli o‘zgarishsiz olingan. Oddiy Worker uchun JS faylini npm paketidagi `micropython.mjs` dan quyidagicha yig‘ish mumkin.

```sh
esbuild micropython.mjs --format=iife --platform=browser --define:process=undefined --define:import.meta.url=self.location.href --minify --outfile=micropython.js
```

## Tajriba marshruti

| Dars | Sinfga topshiriq | Kutiladigan kuzatuv |
|---|---|---|
| [A1 kutubxonalar](http://127.0.0.1:5178/lab#A1-3) | Har qadamni ikkala kodda solishtiring. | TensorFlow va PyTorch bir xil qoida bilan narxni 2 mingdan 5,75 ming so‘mgacha aniqlashtiradi. |
| [A1](http://127.0.0.1:5178/lab#A1-1) | Dastlabki qiymatlarda z ni hisoblang. Siljishni −1.1 ga tushiring. | z dastlab 0.78, keyin −0.02. Sigmoid 0.5 ga yaqinlashadi. ReLU nolga tushadi. |
| [A2](http://127.0.0.1:5178/lab#A2-1) | Pikselni tanlang. Validatsiya ulushini 20% qiling. | 48 000 o‘quv, 12 000 validatsiya va o‘zgarishsiz 10 000 test. |
| [A3](http://127.0.0.1:5178/lab#A3-1) | Yashirin qatlamsiz va 4 neyronli variantda +500 ni bosing. | Dastlabki η = 0.3 da 4 neyronli model 4 nuqtani ajratadi. Chiziqli chegara XORni yecha olmaydi. |
| [A4](http://127.0.0.1:5178/lab#A4-1) | Krossovka rasmini bosing. 1–24 filtrlardan birini tanlang. | Yadro va belgi xaritasi almashadi. 2 × 2 maksimum o‘lchamni yarmiga tushiradi. |
| [A5](http://127.0.0.1:5178/lab#A5-1) | Bir xil sinov haftasida 28-kun sotuvini almashtiring. | Keyingi 7 kunning asl qatori saqlanadi. Prognoz va kunlik MAE o‘zgaradi. |
| [A6](http://127.0.0.1:5178/lab#A6-1) | “Sifati yaxshi emas” va teskari tartibni solishtiring. | O‘rtacha vektor o‘zgarmaydi. Pozitsiyali model ballari o‘zgarishi mumkin. |
| [A7](http://127.0.0.1:5178/lab#A7-1) | “Krossovka narxi _ turadi” uchun diqqat boshini almashtiring. | Jadval o‘zgaradi. “Qancha” taxmini to‘liq modeldan olingani uchun bir xil qoladi. |
| [A8](http://127.0.0.1:5178/lab#A8-1) | A va B vektorlarini 0%, 50%, 100% da aralashtiring. | Chegaralarda A va B tasviri qaytadi. Oraliqda generator yangi tasvirni hisoblaydi. |

## Nimalar saqlanadi?

- Dastlab tungi rejim ochiladi. Oy yoki quyosh belgisini bosib ranglarni almashtiring. Brauzer tanlangan rejimni saqlaydi.
- Tajriba sozlamalari dars qismini almashtirganda qayta boshlanadi. «Qayd etish» orqali har bir darsda 20 tagacha o‘lchovni yozing. Shu brauzer varag‘ida sahifani yangilasangiz ham qaydlar va izohlar qoladi. Varaqni yopishdan oldin daftarni CSV qilib yuklang.
- A1 va A3 kichik, brauzerda hisoblanadigan tajribalar. A2 ulush shkalasi yangi bo‘linishni hisoblaydi. A4–A8 DL-LABning saqlangan model parametrlarini ishlatadi. A4 konvolyutsiyani shu vaznlar bilan brauzerda hisoblaydi. O‘qitish grafiklari avval saqlangan natijalardan olinadi.
- Fashion-MNIST tasvirlari 28 × 28. Savdo tarixi va izohlar sun’iy. Diqqat xaritalari modeldagi aralashish vaznlarini ko‘rsatadi. Ular sabab-oqibat isboti bo‘la olmaydi.
- Server faqat 127.0.0.1 manzilida ishlaydi. Auditoriyada proyektor yoki har kompyuterda arxivning alohida nusxasidan foydalaning.

## Tekshirish

`.venv\Scripts\python.exe -m unittest -v` API va hisoblarni tekshiradi. Server ochiq holatda, Chrome va Playwright o‘rnatilgan muhitda `check_practice.py`, `check_classroom.py`, `check_comparisons.py`, `check_lab.py` hamda `check_ui.py` fayllarini Python orqali ishga tushiring. [Modellar va o‘qitish](README.md) · [Vizual manba](VISUAL.md).

