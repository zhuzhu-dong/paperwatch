from fastapi.testclient import TestClient

from paperwatch.i18n import workspace_language
from paperwatch.web import create_app


def test_language_preference_across_login_and_restart(tmp_path):
    path = tmp_path / "workspace.sqlite3"
    with TestClient(create_app(path)) as client:
        store = client.app.state.service.store
        assert 'lang="zh-CN"' in client.get("/settings").text
        assert client.put("/api/account/language", json={"language": "en"}).is_success
        assert workspace_language(store) == "zh-CN"
        assert 'lang="en"' in client.get("/login").text
        assert client.get("/api/topics").json()["detail"] == "Please sign in."
        assert client.post("/api/account/register", json={
            "email": "reader@example.org", "password": "reader123"
        }).is_success
        assert workspace_language(store) == "en"

    with TestClient(create_app(path)) as fresh_browser:
        assert 'lang="en"' in fresh_browser.get("/settings").text
        assert fresh_browser.put("/api/account/language", json={"language": "fr"}).status_code == 422
        assert fresh_browser.put("/api/account/language", json={"language": "zh-CN"}).is_success
        assert fresh_browser.get("/api/topics").json()["detail"] == "请先登录"
        assert workspace_language(fresh_browser.app.state.service.store) == "en"
