import socket
import webbrowser

from werkzeug.serving import make_server

url = "http://127.0.0.1:5178/lab"
with socket.socket() as check:
    check.settimeout(0.4)
    running = check.connect_ex(("127.0.0.1", 5178)) == 0

if running:
    import requests

    if "DL-LAB" not in requests.get(url, timeout=3).text:
        raise RuntimeError("5178 porti band.")
    webbrowser.open(url)
else:
    from app import app

    server = make_server("127.0.0.1", 5178, app, threaded=True)
    print("DL-LAB", url, "  |  Toxtatish uchun Ctrl+C")
    webbrowser.open(url)
    server.serve_forever()
