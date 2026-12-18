import unittest

import numpy as np

from app import app


class LabTests(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()

    def data(self, name, **form):
        reply = self.client.post("/api/lab/" + name, data=form)
        self.assertEqual(reply.status_code, 200)
        return reply.json

    def test_lessons(self):
        page = self.client.get("/lab").get_data(as_text=True)
        self.assertIn("DL-LAB", page)
        self.assertIn("train_vision.py", page)

    def test_kernels(self):
        d = self.data("pixels", item=7)
        self.assertEqual(np.shape(d["kernel"]), (24, 3, 3))
        self.assertEqual(np.shape(d["pixels"]), (28, 28))
        self.assertEqual(len(d["bias"]), 24)

    def test_backtest(self):
        d = self.data("series", item=7, offset=3)
        changed = self.data("series", item=7, offset=3, last=99)
        self.assertEqual(d["row"][28:], changed["row"][28:])
        self.assertEqual(changed["row"][27], 99)
        for k in ["RNN", "GRU", "LSTM"]:
            m = d["models"][k]
            self.assertEqual(np.shape(m["hidden"]), (28, 32))
            self.assertAlmostEqual(
                m["mae"], np.abs(np.array(d["row"][28:]) - m["pred"]).mean()
            )

    def test_order(self):
        a = self.data("text", text="Sifati yaxshi emas")
        b = self.data("text", text="Emas yaxshi sifati")
        np.testing.assert_allclose(a["scores"]["NLP"], b["scores"]["NLP"], atol=1.0e-6)
        self.assertEqual(np.shape(a["vectors"]), (3, 32))

    def test_attention(self):
        phrase = "Krossovka narxi _ turadi"
        d = self.data("attention", text=phrase)
        self.assertEqual(d["top"][0][0], "qancha")
        self.assertEqual(np.shape(d["maps"]), (2, 4, 4, 4))
        np.testing.assert_allclose(np.sum(d["maps"], axis=-1), 1, atol=1.0e-5)
        original = self.client.post("/api/word", data={"text": phrase}).json
        self.assertAlmostEqual(d["top"][0][1], original[0]["score"])

    def test_interpolation(self):
        for mix, index in [(0, 0), (100, 2)]:
            d = self.data("latent", seed=17, item=8, mix=mix)
            self.assertEqual(len(d["code"]), 48)
            self.assertEqual(d["images"][index]["src"], d["images"][1]["src"])

    def test_invalid_data(self):
        for endpoint, form in [
            ("attention", {"text": "_ _"}),
            ("pixels", {"item": 15}),
            ("text", {"text": ""}),
            ("series", {"item": 1, "last": 120}),
            ("latent", {"item": 1, "seed": 1, "mix": 101}),
        ]:
            self.assertEqual(
                self.client.post("/api/lab/" + endpoint, data=form).status_code, 400
            )

    def test_dataset_walkthrough(self):
        for unit in range(1, 9):
            response = self.client.get(f"/api/lab/head/{unit}")
            self.assertEqual(response.status_code, 200)
            data = response.json
            self.assertEqual(len(data["rows"]), 5)
            if unit in [5, 6]:
                self.assertEqual(len(data["extra"]["rows"]), 5)
            for r in data["rows"]:
                self.assertEqual(len(r["cells"]), len(data["columns"]))
                self.assertGreaterEqual(len(r["steps"]), 4)
                for s in r["steps"]:
                    self.assertTrue(s["text"] and s["size"] and s["code"])
                    compile(s["code"], "example", "exec")
                    self.assertTrue(
                        set(s)
                        & {
                            "matrix",
                            "bars",
                            "series",
                            "math",
                            "chips",
                            "images",
                            "vector",
                            "heat",
                        }
                    )
        self.assertEqual(self.client.get("/api/lab/head/9").status_code, 400)

    def test_measured_steps(self):
        def examples(i):
            return self.client.get(f"/api/lab/head/{i}").json["rows"]

        for r in examples(2):
            steps = r["steps"]
            np.testing.assert_allclose(
                np.array(steps[0]["matrix"]) / 255, steps[2]["matrix"], atol=1e-5
            )
        for r in examples(4):
            a, b, *_ = r["steps"]
            np.testing.assert_allclose(
                np.multiply(a["matrix"], b["matrix"]), b["second"], atol=2e-5
            )
        for r in examples(5):
            steps = r["steps"]
            self.assertEqual(len(steps[0]["series"][0]), 28)
            self.assertEqual(len(steps[3]["series"][0]), 7)
            np.testing.assert_allclose(
                steps[3]["series"][0], steps[4]["series"][1], atol=1e-4
            )
        for r in examples(7):
            self.assertAlmostEqual(
                sum(p for _, p in r["steps"][2]["bars"]), 1, places=5
            )
            result = self.client.post("/api/word", data={"text": r["cells"][0]}).json
            self.assertAlmostEqual(
                result[0]["score"], r["steps"][3]["bars"][0][1], places=5
            )

    def test_hyperframes(self):
        with self.client.get("/static/films/chapters.json") as response:
            chapters = response.json
        self.assertEqual(len(chapters), 8)
        for unit, scenes in chapters.items():
            self.assertEqual(len(scenes), 4)
            self.assertEqual(scenes[0]["start"], 0)
            for j, scene in enumerate(scenes):
                self.assertEqual(len(scene["phrases"]), 4)
                self.assertEqual(len(scene["cues"]), 4)
                self.assertEqual(scene["start"], scene["cues"][0])
                self.assertLess(scene["cues"][-1], scene["end"])
                if j > 0:
                    self.assertEqual(scene["start"], scenes[j - 1]["end"])
            with self.client.get(f"/static/films/a{unit}/teacher.mp3") as audio:
                self.assertEqual(audio.status_code, 200)
                self.assertGreater(len(audio.get_data()), 100000)
                self.assertEqual(audio.mimetype, "audio/mpeg")
            with self.client.get(f"/static/films/a{unit}/index.html") as res:
                html = res.get_data(as_text=True)
            self.assertIn(f"window.__timelines['a{unit}']=tl", html)
            self.assertIn('src="teacher.mp3"', html)
            self.assertIn('src="stage.js"', html)
            self.assertIn(f'data-duration="{scenes[-1]["end"]}"', html)
            self.assertNotIn('src="https://', html)
