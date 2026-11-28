from fastapi.testclient import TestClient
from paperwatch.web import create_app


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
        assert "function restorePage" in client.get("/assets/app.js").text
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
