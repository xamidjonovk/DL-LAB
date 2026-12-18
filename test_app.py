import unittest
from base64 import b64decode
from datetime import date, timedelta
from io import BytesIO

from app import app, scores
from features import tokens


class StoreTests(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()

    def post(self, url, **data):
        return self.client.post("/api/" + url, data=data)

    def upload(self, n=35, amount=0, extra=""):
        rows = ["date,sales"] + [
            f"{date(2025, 1, 1) + timedelta(days=i)},{amount}" for i in range(n)
        ]
        return self.post(
            "plan",
            item=0,
            stock=0,
            file=(BytesIO(("\n".join(rows) + extra).encode()), "test.csv"),
        )

    def test_sales(self):
        for i in range(10):
            for model in ("RNN", "GRU", "LSTM"):
                p = self.post("plan", item=i, stock=70, model=model).json
                self.assertEqual(len(p["forecast"]), 7)
                self.assertEqual(len(p["dates"]), 35)
                self.assertEqual(p["order"], max(0, sum(p["forecast"]) - 70))
                self.assertEqual(p["check"]["days"], 56)

    def test_custom(self):
        p = self.upload(28).json
        self.assertFalse(p["demo"])
        self.assertEqual(p["order"], 0)
        self.assertIsNone(p["check"])
        self.assertEqual(self.upload(35, 8).json["check"]["naive"], 0)

    def test_invalid_files(self):
        for response in [
            self.upload(27),
            self.upload(extra="\n2025-01-01,15"),
            self.upload(amount=-2),
            self.upload(extra="\n2025-03-10,3"),
            self.post("image", file=(BytesIO(b"bad"), "photo.png")),
        ]:
            self.assertEqual(response.status_code, 400)

    def test_input_limits(self):
        self.assertEqual(self.post("plan", item=10, stock=0).status_code, 400)
        self.assertEqual(self.post("plan", item=1, stock=-1).status_code, 400)
        self.assertEqual(self.post("review", text="").status_code, 400)
        self.assertEqual(
            self.post("plan", item=1, stock=0, model="bad").status_code, 400
        )

    def test_language(self):
        self.assertEqual(tokens("Zo‘r!"), tokens("ZO'R"))
        rows = self.post(
            "review", text="Menga yoqdi\nNarxi qancha?\nSifatsiz\nxyz"
        ).json
        for model in ("NLP", "Transformer"):
            self.assertEqual(
                [r[model]["label"] for r in rows],
                ["Ijobiy", "Betaraf", "Salbiy", "Noaniq"],
            )

    def test_word(self):
        pred = self.post("word", text="Krossovka narxi _ turadi")
        self.assertEqual(pred.json[0]["word"], "qancha")
        self.assertEqual(self.post("word", text="_ _").status_code, 400)

    def test_image(self):
        p = self.post("image", item=7).json
        for model in ("CNN", "ANN"):
            self.assertEqual(p[model][0]["item"], 7)
        photo = BytesIO(b64decode(p["image"].split(",")[1]))
        self.assertEqual(
            self.post("image", file=(photo, "sample.png")).status_code, 200
        )

    def test_generator(self):
        a, b = [self.post("design", item=2).json for i in range(2)]
        self.assertEqual(len(a), 8)
        self.assertNotEqual(a[0]["image"], b[0]["image"])
        self.assertTrue(all(0 <= x["score"] <= 1 for x in a))

    def test_experiments(self):
        self.assertGreater(scores["CNN"]["test"], scores["ANN"]["test"])
        self.assertLess(scores["RNN"]["test"], scores["seasonal"]["test"])
        for name in ["ANN", "CNN", "RNN", "LSTM", "GRU", "NLP", "Transformer", "GAN"]:
            self.assertGreater(len(scores[name]["history"]), 1)


if __name__ == "__main__":
    unittest.main()
