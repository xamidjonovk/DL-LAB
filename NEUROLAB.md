# DL-LAB · AI va neyron tarmoqlar

DL-LAB ichidagi o‘zbekcha virtual laboratoriya. Windows’da **DL-LAB.bat** ni ikki marta bosing. Server ishlayotgan bo‘lsa, [DL-LAB](http://127.0.0.1:5178/lab) manzilini oching. Savdo ilovasi [DL-LAB](http://127.0.0.1:5178/#savdo) manzilida. Boshqa kompyuterda arxivni to‘liq ochib, Python 3.12 yoki uv bilan birinchi marta ishga tushiring. Birinchi o‘rnatishda paketlar internetdan olinadi. Keyin mashg‘ulotlar lokal ishlaydi.

## Dars olib borish

1. A1–A8 mavzularidan birini tanlang. Telefonda menyu yuqori chapda.
2. **Dars rejasi** tugmasida 20 daqiqalik namoyish rejasi va sinfga savol bor. Avval taxminlarni eshiting. Keyin javobni oching. O‘qituvchi nusxasida javob kaliti bor. O‘quvchi ish varag‘i javoblarsiz chop etiladi.
3. **Dars rejimi** katta ekranga mo‘ljallangan. To‘liq ekranga ruxsat bo‘lmaganda ham kattalashtirilgan ko‘rinish ishlaydi. 1–8 bilan mavzuni, ← va → bilan bo‘limni tanlang. Shkalada yoki rasmda turgan bo‘lsangiz, avval bo‘sh joyni bosing. Esc bilan qayting.
4. **Tajriba**da bir parametrni o‘zgartiring. **Nazariya**da bloklarni bosib izohni oching. **Amaliy loyiha**da Python kodini hamda saqlangan epoxa grafigini tahlil qiling. **Bilim sinovi**da 3 savol bor. Har tanlovdan keyin izoh chiqadi.
5. **Taqqoslash**da bitta kirishni bir necha usulda hisoblang. Birinchi natijani ko‘rib, ikkinchi misolda qaysi natija o‘zgarishini oldindan ayting. Usul tanlovini asoslang va haqiqiy loyiha manbasini oching. **Biznes** bo‘limida qaror chegarasini sinang.

## Tajriba marshruti

| Dars | Sinfga topshiriq | Kutiladigan kuzatuv |
|---|---|---|
| [A1](http://127.0.0.1:5178/lab#A1-1) | Dastlabki qiymatlarda z ni hisoblang. Siljishni −1.1 ga tushiring. | z dastlab 0.78, keyin −0.02. Sigmoid 0.5 ga yaqinlashadi. ReLU nolga tushadi. |
| [A2](http://127.0.0.1:5178/lab#A2-1) | Pikselni tanlang. Validatsiya ulushini 20% qiling. | 48 000 o‘quv, 12 000 validatsiya va o‘zgarishsiz 10 000 test. |
| [A3](http://127.0.0.1:5178/lab#A3-1) | Yashirin qatlamsiz va 4 neyronli variantda +500 ni bosing. | Dastlabki η = 0.3 da 4 neyronli model 4 nuqtani ajratadi. Chiziqli chegara XORni yecha olmaydi. |
| [A4](http://127.0.0.1:5178/lab#A4-1) | Krossovka rasmini bosing. 1–24 filtrlardan birini tanlang. | Yadro va belgi xaritasi almashadi. 2 × 2 maksimum o‘lchamni yarmiga tushiradi. |
| [A5](http://127.0.0.1:5178/lab#A5-1) | Bir xil sinov haftasida 28-kun sotuvini almashtiring. | Keyingi 7 kunning asl qatori saqlanadi. Prognoz va kunlik MAE o‘zgaradi. |
| [A6](http://127.0.0.1:5178/lab#A6-1) | “Sifati yaxshi emas” va teskari tartibni solishtiring. | O‘rtacha vektor o‘zgarmaydi. Pozitsiyali model ballari o‘zgarishi mumkin. |
| [A7](http://127.0.0.1:5178/lab#A7-1) | “Krossovka narxi _ turadi” uchun diqqat boshini almashtiring. | Jadval o‘zgaradi. “Qancha” taxmini to‘liq modeldan olingani uchun bir xil qoladi. |
| [A8](http://127.0.0.1:5178/lab#A8-1) | A va B vektorlarini 0%, 50%, 100% da aralashtiring. | Chegaralarda A va B tasviri qaytadi. Oraliqda generator yangi tasvirni hisoblaydi. |

## Nimalar saqlanadi?

- Javoblar joriy brauzerning lokal xotirasida saqlanadi. Bir xil profilni bir necha talaba ishlatsa, natijalar umumiy bo‘ladi. “Qayta ishlash” joriy mavzuni tozalaydi. Baholar serverga yuborilmaydi.
- Tajriba sozlamalari dars qismini almashtirganda qayta boshlanadi. Taqqoslash uchun ish varag‘iga o‘lchovlarni yozing.
- A1 va A3 kichik, brauzerda hisoblanadigan tajribalar. A2 ulush shkalasi yangi bo‘linishni hisoblaydi. A4–A8 DL-LABning saqlangan model parametrlarini ishlatadi. A4 konvolyutsiyani shu vaznlar bilan brauzerda hisoblaydi. O‘qitish grafiklari avval saqlangan natijalardan olinadi.
- Fashion-MNIST tasvirlari 28 × 28. Savdo tarixi va izohlar sun’iy. Diqqat xaritalari modeldagi aralashish vaznlarini ko‘rsatadi. Ular sabab-oqibat isboti bo‘la olmaydi.
- Server faqat 127.0.0.1 manzilida ishlaydi. Auditoriyada proyektor yoki har kompyuterda arxivning alohida nusxasidan foydalaning.

## Tekshirish

`.venv\Scripts\python.exe -m unittest -v` API va hisoblarni tekshiradi. Server ochiq holatda, Chrome va Playwright o‘rnatilgan muhitda `check_lab.py` hamda `check_ui.py` fayllarini Python orqali ishga tushiring. [Modellar va o‘qitish](README.md) · [Vizual manba](VISUAL.md).

