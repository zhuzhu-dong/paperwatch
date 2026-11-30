from fastapi.testclient import TestClient
from paperwatch.web import create_app


def test_local_workspace_and_model_settings(tmp_path):
    from paperwatch.tools import Model
    path = tmp_path / "local.sqlite"
    config = {"url": "https://example.com/v1/chat/completions", "name": "research-model",
              "api_key": "local-test-secret", "input_rate": "0.3", "output_rate": "1.2"}
    with TestClient(create_app(path, require_login=False)) as client:
        assert client.get("/api/account/status").json()["local_mode"]
        assert client.get("/api/topics").status_code == 200
        assert client.put("/api/model-settings", json=config).status_code == 200
        visible = client.get("/api/model-settings")
        assert "local-test-secret" not in visible.text
        assert Model.from_store(client.app.state.service.store).key == "local-test-secret"
        assert client.put("/api/model-settings", json={**config, "api_key": "", "name": "new-model"}).status_code == 200
        assert Model.from_store(client.app.state.service.store).key == "local-test-secret"
        assert client.put("/api/model-settings", json={**config, "url": "http://example.com"}).status_code == 503
    with TestClient(create_app(path, require_login=False)) as client:
        model = Model.from_store(client.app.state.service.store)
        assert model.name == "new-model" and model.key == "local-test-secret"


def test_schedule_remains_due_when_start_fails(tmp_path):
    import json
    from datetime import UTC, datetime, timedelta
    from pathlib import Path
    from paperwatch.domain import Topic
    from paperwatch.storage import Store
    from paperwatch.tools import Auth
    from paperwatch.web import due_topics, start_scheduled

    store = Store(tmp_path / "schedule.sqlite")
    config = json.loads(Path("fixtures/prm-smoke-topic.json").read_text(encoding="utf-8"))
    config["interval_minutes"] = 60
    saved = store.save_topic(Topic.model_validate(config))
    now = datetime.now(UTC)
    store.advance_schedule(saved["topic_id"], saved["revision_id"], 60, now - timedelta(hours=2))
    class Service:
        def __init__(self):
            self.store = store
            self.fail = True
        def start(self, topic_id, mode, revision=None):
            if self.fail:
                raise Auth("missing model")
            return "run"
    service = Service()
    assert not start_scheduled(service, saved["topic_id"], saved["revision_id"], 60, now)
    assert due_topics(store, now)
    service.fail = False
    assert start_scheduled(service, saved["topic_id"], saved["revision_id"], 60, now)
    assert not due_topics(store, now)


def test_stop_tracking_preserves_active_run_and_rejects_stale_settings(tmp_path):
    import json
    from pathlib import Path
    config = json.loads(Path("fixtures/prm-smoke-topic.json").read_text(encoding="utf-8"))
    config["interval_minutes"] = 60
    with TestClient(create_app(tmp_path / "tracking.sqlite", require_login=False)) as client:
        saved = client.post("/api/topics", json=config).json()
        tid, revision = saved["topic_id"], saved["revision_id"]
        store = client.app.state.service.store
        store.execute("INSERT INTO runs(id,topic,revision,mode,status) VALUES(?,?,?,'live','running')", ("active", tid, revision))
        current = client.get("/api/topics").json()[0]
        assert current["config"]["interval_minutes"] == 60 and current["active_run"]["id"] == "active"
        assert client.post(f"/api/topics/{tid}/tracking/stop", json={"expected_revision": "stale"}).status_code == 409
        assert client.post(f"/api/topics/{tid}/tracking/stop", json={"expected_revision": revision}).status_code == 200
        current = client.get("/api/topics").json()[0]
        assert current["config"]["interval_minutes"] is None
        assert current["active_run"]["id"] == "active"
        assert store.rows("SELECT status,cancel FROM runs WHERE id='active'")[0]["cancel"] == 0
        store.execute("UPDATE runs SET status='completed' WHERE id='active'")


def test_owner_sessions(tmp_path):
    path = tmp_path / "workspace.sqlite"
    credentials = {"email": "reader@example.org", "password": "abc123"}
    with TestClient(create_app(path)) as client:
        assert client.get("/api/topics").status_code == 401
        assert client.post("/api/account/register", json={**credentials,"password":"abc12"}).status_code == 422
        assert client.post("/api/account/register", json=credentials).status_code == 200
        assert client.get("/api/topics").status_code == 200
        assert client.post("/api/account/register", json=credentials).status_code == 409
        assert client.post("/api/account/logout", json={}).status_code == 200
        assert client.get("/api/topics").status_code == 401
    with TestClient(create_app(path)) as client:
        assert client.get("/api/account/status").json()["registered"]
        assert client.post("/api/account/login", json={**credentials,"password":"invalid-password"}).status_code == 401
        assert client.post("/api/account/login", json=credentials).status_code == 200


def test_frontend_deep_links_and_assets(tmp_path):
    with TestClient(create_app(tmp_path / "routes.sqlite")) as client:
        for path in ["/login", "/register", "/home", "/topics/new", "/library", "/monitor",
                     "/topics/example/edit", "/topics/example/library/notes", "/topics/example/monitor"]:
            response = client.get(path)
            assert response.status_code == 200
            assert '/assets/app.js' in response.text
        assert client.get("/assets/app.js").status_code == 200
        assert ".table-wrap" in client.get("/assets/style.css").text
        assert client.get("/api/topics").status_code == 401


def test_profile_and_account_deletion(tmp_path):
    import json
    from pathlib import Path
    with TestClient(create_app(tmp_path / "profile.sqlite")) as c:
        assert c.get("/api/account/profile").status_code == 401
        credentials = {"email": "reader@example.org", "password": "123456"}
        assert c.post("/api/account/register", json=credentials).status_code == 200
        assert c.get("/api/account/profile").json()["nickname"] == ""
        assert c.put("/api/account/profile", json={"nickname":" Reader "}).json()["nickname"] == "Reader"
        assert c.post("/api/topics", json=json.loads(Path("fixtures/prm-smoke-topic.json").read_text())).status_code == 201
        assert c.request("DELETE","/api/account",json={"password":"wrong-password"}).status_code == 403
        assert c.get("/api/topics").json()
        assert c.request("DELETE","/api/account",json={"password":"123456"}).status_code == 200
        assert c.get("/api/topics").status_code == 401
        assert not c.get("/api/account/status").json()["registered"]
        assert c.post("/api/account/register", json=credentials).status_code == 200
        assert c.get("/api/topics").json() == []


def test_password_change_revokes_other_sessions(tmp_path):
    with TestClient(create_app(tmp_path / "password.sqlite")) as c:
        owner = {"email":"owner@example.org","password":"123456"}
        change = {"current_password":"123456","new_password":"654321"}
        assert c.put("/api/account/password", json=change).status_code == 401
        c.post("/api/account/register", json=owner).raise_for_status()
        old_session = c.cookies.get("pw_session")
        c.post("/api/account/login", json=owner).raise_for_status()
        assert c.put("/api/account/password", json={**change,"current_password":"xxxxxx"}).status_code == 403
        assert c.put("/api/account/password", json={**change,"new_password":"12345"}).status_code == 422
        c.put("/api/account/password", json=change).raise_for_status()
        c.get("/api/account/profile").raise_for_status()
        assert c.get("/api/account/profile", headers={"Cookie":"pw_session="+old_session}).status_code == 401
        assert c.post("/api/account/login", json=owner).status_code == 401
        c.post("/api/account/login", json={**owner,"password":change["new_password"]}).raise_for_status()
