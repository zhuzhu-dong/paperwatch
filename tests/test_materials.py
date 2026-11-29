import base64
import io
import json
from pathlib import Path

from fastapi.testclient import TestClient
from pypdf import PdfWriter
from pypdf.generic import DecodedStreamObject, DictionaryObject, NameObject

from paperwatch.materials import reading_preview
from paperwatch.tools import Gateway
from paperwatch.web import create_app


def text_pdf():
    writer = PdfWriter()
    page = writer.add_blank_page(width=200, height=200)
    font = DictionaryObject({NameObject(k): NameObject(v) for k, v in
                             [("/Type", "/Font"), ("/Subtype", "/Type1"), ("/BaseFont", "/Helvetica")]})
    page[NameObject("/Resources")] = DictionaryObject({
        NameObject("/Font"): DictionaryObject({NameObject("/F1"): writer._add_object(font)})})
    stream = DecodedStreamObject()
    stream.set_data(b"BT /F1 12 Tf (Local PDF evidence) Tj ET")
    page[NameObject("/Contents")] = writer._add_object(stream)
    result = io.BytesIO()
    writer.write(result)
    return result.getvalue()


def test_topic_material_import(tmp_path, monkeypatch):
    seen = []

    async def answer(self, stage, instruction, data, schema):
        seen.append(data["numbered_lines"])
        return schema(summary=[dict(text="摘要", start=1, end=1, rq_ids=[])], questions=[], observations=[])

    monkeypatch.setattr(Gateway, "ask", answer)
    with TestClient(create_app(tmp_path / "store.sqlite", require_login=False)) as client:
        config = json.loads(Path("fixtures/prm-smoke-topic.json").read_text())
        topic = client.post("/api/topics", json=config).json()["topic_id"]
        root = f"/api/topics/{topic}"
        for name, raw in [("snapshot.html", b'<p>Visible</p><img alt="alt note"><footer hidden>hidden words</footer><script>ignored()</script>'),
                          ("paper.pdf", text_pdf())]:
            content = base64.b64encode(raw).decode() if name.endswith(".pdf") else raw.decode()
            payload = dict(filename=name, content=content, budget="0.02")
            result = client.post(root+"/documents", json=payload)
            assert result.is_success, result.text
            path = root+"/documents/"+result.json()["id"]
            assert client.get(path+"/original").content == raw
            doc = client.get(path).json()
            assert doc["analyses"][0]["status"] == "completed"
            if name.endswith(".html"):
                assert len(doc["analyses"][0]["result"]["observations"]) == 2
                assert "ignored()" not in doc["content"]
                assert "hidden words" not in str(seen[-1])
            else:
                assert "Local PDF evidence" in doc["content"]
            assert client.post(root+"/documents", json=payload).json()["duplicate"]

        payload = {"filename": "list.json", "content": '{"items":[{"title":"ok"},{"title":"future","year":9999},{"title":'}
        preview = client.post(root+"/reading-list/preview", json=payload).json()
        assert preview["issues"] and preview["items"][1]["errors"]
        assert len(client.get(root+"/documents").json()) == 2
        assert client.post(root+"/reading-list", json={**payload, "selected":[1]}).status_code == 422
        ids = client.post(root+"/reading-list", json={**payload, "selected":[0]}).json()["ids"]
        assert client.post(root+"/reading-list", json={**payload, "selected":[0]}).json()["ids"] == ids
        assert client.get(root+"/documents/"+ids[0]).json()["kind"] == "reading"
        imported = root+"/documents/"+ids[0]
        assert client.request("DELETE", imported, json={}).status_code == 204
        assert client.get(imported).status_code == 404
        assert len(client.get(root+"/documents").json()) == 2


def test_duplicate_ids_and_invalid_year_are_reported():
    preview = reading_preview('[{"id":"a","title":"A","year":"20O4"},{"id":"a","title":"B"}]')
    assert not preview["issues"]
    assert len(preview["items"][0]["errors"]) == 2
    assert preview["items"][1]["errors"] == ["重复 ID"]
