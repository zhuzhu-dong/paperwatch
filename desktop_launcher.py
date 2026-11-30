"""Windows desktop entry point with an embedded WebView2 window."""
import os
import socket
import sys
import threading
import time
from pathlib import Path


def message(text):
    if sys.platform == "win32":
        import ctypes
        ctypes.windll.user32.MessageBoxW(None, text, "PaperWatch", 0x10)
    else:
        print(text, file=sys.stderr)


def main():
    if len(sys.argv) > 1 and sys.argv[1] == "--pdf-worker":
        from paperwatch.pdf_worker import main as pdf_main
        del sys.argv[1]
        return pdf_main()

    from dotenv import load_dotenv
    import uvicorn
    import webview
    from paperwatch.web import create_app

    executable_dir = Path(sys.executable).resolve().parent if getattr(sys, "frozen", False) else Path(__file__).resolve().parent
    load_dotenv(executable_dir / ".env")
    workspace = Path(os.environ.get("LOCALAPPDATA") or Path.home()) / "PaperWatch"
    workspace.mkdir(parents=True, exist_ok=True)
    os.environ.setdefault("PAPERWATCH_DB", str(workspace / "paperwatch.sqlite3"))
    # A second service would reconcile and interrupt the first one's runs.
    # Keep a process-owned lock for the lifetime of the server.
    lock = (workspace / "app.lock").open("a+b")
    if sys.platform == "win32":
        import msvcrt
        lock.seek(0, os.SEEK_END)
        if lock.tell() == 0:
            lock.write(b"\0")
            lock.flush()
        lock.seek(0)
        try:
            msvcrt.locking(lock.fileno(), msvcrt.LK_NBLCK, 1)
        except OSError:
            message("PaperWatch 已在运行，请使用已经打开的窗口。\nPaperWatch is already running.")
            return 1

    listener = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    listener.bind(("127.0.0.1", 0))
    listener.listen(128)
    url = f"http://127.0.0.1:{listener.getsockname()[1]}/"
    server = uvicorn.Server(uvicorn.Config(create_app(require_login=False), log_config=None,
                                           access_log=False))
    thread = threading.Thread(target=server.run, kwargs={"sockets": [listener]}, daemon=True)
    thread.start()
    try:
        for _ in range(150):
            if server.started:
                break
            if not thread.is_alive():
                raise RuntimeError("The local service could not start.")
            time.sleep(0.2)
        else:
            raise RuntimeError("The local service did not start in time.")
        webview.settings["ALLOW_DOWNLOADS"] = True
        webview.create_window("PaperWatch", url, width=1440, height=900,
                              min_size=(900, 600), text_select=True)
        webview.start(gui="edgechromium", private_mode=False,
                      storage_path=str(workspace / "webview"))
    finally:
        server.should_exit = True
        thread.join(timeout=20)
    return 0


if __name__ == "__main__":
    if sys.stdout is None:
        sys.stdout = open(os.devnull, "w")
    if sys.stderr is None:
        sys.stderr = open(os.devnull, "w")
    try:
        raise SystemExit(main())
    except Exception as exc:
        message("PaperWatch 启动失败：\n" + str(exc) +
                "\n\n请确认已安装 Microsoft Edge WebView2 Runtime。")
        raise SystemExit(1) from None
