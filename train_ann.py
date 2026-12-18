import os

os.environ["TF_CPP_MIN_LOG_LEVEL"] = "2"
import json

import numpy as np
import tensorflow as tf

from dataset import MODELS, fashion

tf.config.threading.set_intra_op_parallelism_threads(4)
tf.keras.utils.set_random_seed(42)
data = [(x.astype("float32").reshape(-1, 784) / 255, y) for x, y in fashion()]
(x, y), val, test = data
net = tf.keras.Sequential(
    [
        tf.keras.Input((784,)),
        tf.keras.layers.Dense(128, activation="relu"),
        tf.keras.layers.Dropout(0.2),
        tf.keras.layers.Dense(10),
    ]
)
net.compile(
    "adam",
    tf.keras.losses.SparseCategoricalCrossentropy(from_logits=True),
    metrics=["accuracy"],
)
save = tf.keras.callbacks.EarlyStopping(
    monitor="val_loss", patience=3, restore_best_weights=True
)
h = net.fit(
    x, y, validation_data=val, epochs=15, batch_size=256, verbose=2, callbacks=[save]
).history
net.save(MODELS / "ANN.keras")
np.savez(MODELS / "ANN.npz", *net.get_weights())
scores = {
    "counts": [len(b) for a, b in data],
    "history": list(zip(h["loss"], h["val_loss"], h["val_accuracy"])),
    "test": net.evaluate(*test, verbose=0)[1],
    "validation": net.evaluate(*val, verbose=0)[1],
}
(MODELS / "ANN.json").write_text(json.dumps(scores), encoding="utf8")
print(scores)
