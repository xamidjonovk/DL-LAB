# DL-LAB · Biznes mashqlari

Har mavzuda **Biznes** bo‘limini oching. Avval jadvaldan bir namunani tanlang. Ballni o‘qib qaror bering, so‘ng chegarani o‘zgartiring. Bu 5 qatordan olingan xulosani butun bozorga ko‘chirmang. Kompaniyaning haqiqiy daromadini o‘lchash uchun alohida nazorat guruhi, xarajatlar va yetarli kuzatuv davri kerak.

| Mavzu | O‘quv vazifasi | Sinfda sinab ko‘ring |
|---|---|---|
| A1 | [Reklama](https://research.google/pubs/ad-click-prediction-a-view-from-the-trenches/) · sigmoid | Bosish chegarasini 10% dan 5% ga tushiring. Nechta e’lon qo‘shildi? |
| A2 | [Ma’lumot tayyorlash](https://developers.google.com/machine-learning/crash-course/numerical-data/normalization) · kuryer vaqti | Nega bo‘sh yozuv 24 daqiqa bo‘ldi? 72 daqiqa uchun normallangan qiymat nega 1 dan oshdi? |
| A3 | [Tavsiya](https://research.google/pubs/wide-deep-learning-for-recommender-systems/) · ANN | 60% chegarada nechta ilova qoldi? 50% da qanday o‘zgaradi? |
| A4 | [Hujjat o‘qish](https://gwern.net/doc/ai/nn/cnn/1998-lecun.pdf) · CNN | 1424-rasmda 8 raqami 9 deb o‘qildi. Chegarani 50% ga tushiring. Xato avtomatik qabul qilindimi? |
| A5 | [Energiya talabi](https://docs.aws.amazon.com/sagemaker/latest/dg/deepar.html) · RNN, LSTM, GRU | Bir xil besh soatda o‘rtacha mutlaq xato va yetishmagan soatlarni taqqoslang. |
| A6 | [Aloqa markazi](https://docs.cloud.google.com/gemini-enterprise-cx/insights/sentiment-analysis?hl=en) · NLP | “Mos emas” xabarini o‘zingiz baholang. Model qarori siznikiga mosmi? |
| A7 | [Qidiruv](https://blog.google/products-and-platforms/products/search/search-language-understanding-bert/) · Transformer | Birinchi ikki yo‘nalishni solishtiring. Bir xil so‘zlardan boshqa manzil chiqishiga nima sabab? |
| A8 | [Generativ dizayn](https://blogs.nvidia.com/blog/what-is-gaugan-ai-art-demo/) · GAN | CNN ishonchi yuqori eskizni tanlang. Nega dizayner ham tekshirishi kerak? |

## Ma’lumot va cheklovlar

- A1–A3, A6 va A7 misollari sun’iy. A7 da besh shahar orasidagi 20 yo‘nalish o‘qitishda ishlatilgan. A2 alohida modelga kirishdan oldingi qadamni ko‘rsatadi.
- A4 da [UCI Optical Recognition of Handwritten Digits](https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits) (E. Alpaydin va C. Kaynak) ma’lumotining [scikit-learn nusxasi](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_digits.html) ishlatiladi. 1 797 ta 8 × 8 rasm. Dastlabki 1 400 tasi mashq uchun. Tanlangan 5 misolda xato va noaniq holatlar ataylab bor.
- A5 da [UCI Individual Household Electric Power Consumption](https://archive.ics.uci.edu/dataset/235/individualhouseholdelectricpowerconsumption) (G. Hebrail va A. Berard) ma’lumotining 2006-12-16 17:24 dan boshlangan birinchi 120 kuni ishlatiladi. Har 60 yozuvning Global_active_power o‘rtachasi kW da olindi. 9 ta bo‘sh qiymat hisobdan tashqarida. 100 kun mashq uchun, keyingi 5 soat namoyish uchun. Bu bir xonadonning tarixiy kuzatuvi.
- Ikkala UCI manbasi [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) shartlarida. A8 uchun Fashion-MNIST asosida o‘qitilgan mahalliy GAN ishlatiladi. Litsenziya data/Fashion-MNIST-LICENSE.txt ichida.
- Ovoz [Gapiring by Gapi](https://huggingface.co/islomov/gapi-uz-gapiring-v2), Kyutai Pocket TTS asosida, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). DL-LAB uchun Large v2 yordamida sintezlangan nutq birlashtirildi va ovoz balandligi tekislandi.
- Sanoat manbalari qo‘llanish yo‘nalishiga misol. O‘quv modellari DL-LAB uchun alohida qurilgan. Har sahifada oldindan hisoblangan ballar ko‘rsatiladi, qaror va sanash brauzerda bajariladi. Natijalarni qayta hisoblash uchun loyiha muhitida `python build_cases.py` ni ishga tushiring.
