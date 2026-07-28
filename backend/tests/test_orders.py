from tests.conftest import upload

SMALL_ROW_COUNT = 12


def test_health(client):
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_list_orders_empty_when_nothing_uploaded(client):
    response = client.get("/api/orders")
    assert response.status_code == 200
    body = response.json()
    assert body["total"] == 0
    assert body["items"] == []


def test_upload_populates_orders(client, small_orders_xlsx):
    response = upload(client, small_orders_xlsx)
    assert response.status_code == 200
    assert response.json()["inserted"] == SMALL_ROW_COUNT

    listed = client.get("/api/orders").json()
    assert listed["total"] == SMALL_ROW_COUNT
    assert len(listed["items"]) == SMALL_ROW_COUNT

    first = listed["items"][0]
    assert set(first) == {
        "order_id",
        "customer_name",
        "category",
        "product",
        "amount",
        "status",
        "created_at",
    }


def test_status_filter_matches_manual_count(client, small_orders_xlsx):
    upload(client, small_orders_xlsx)

    everything = client.get("/api/orders", params={"limit": 1000}).json()["items"]
    expected_shipped = [o for o in everything if o["status"] == "shipped"]

    filtered = client.get("/api/orders", params={"status": "shipped", "limit": 1000}).json()
    assert filtered["total"] == len(expected_shipped)
    assert all(o["status"] == "shipped" for o in filtered["items"])


def test_pagination_is_stable_and_non_overlapping(client, small_orders_xlsx):
    upload(client, small_orders_xlsx)

    page1 = client.get("/api/orders", params={"limit": 5, "offset": 0}).json()
    page2 = client.get("/api/orders", params={"limit": 5, "offset": 5}).json()

    assert page1["total"] == SMALL_ROW_COUNT
    assert page2["total"] == SMALL_ROW_COUNT
    assert len(page1["items"]) == 5
    assert len(page2["items"]) == 5

    ids1 = {o["order_id"] for o in page1["items"]}
    ids2 = {o["order_id"] for o in page2["items"]}
    assert ids1.isdisjoint(ids2)


def test_orders_sorted_by_created_at_desc(client, small_orders_xlsx):
    upload(client, small_orders_xlsx)
    items = client.get("/api/orders", params={"limit": 1000}).json()["items"]
    created = [o["created_at"] for o in items]
    assert created == sorted(created, reverse=True)


def test_get_order_by_id(client, small_orders_xlsx):
    upload(client, small_orders_xlsx)
    target = client.get("/api/orders", params={"limit": 1}).json()["items"][0]

    response = client.get(f"/api/orders/{target['order_id']}")
    assert response.status_code == 200
    assert response.json()["order_id"] == target["order_id"]


def test_get_order_not_found_returns_404(client):
    response = client.get("/api/orders/DOES-NOT-EXIST")
    assert response.status_code == 404
    assert response.json()["error_code"] == "NOT_FOUND"


def test_trends_structure_and_ordering(client, small_orders_xlsx):
    upload(client, small_orders_xlsx)
    trends = client.get("/api/orders/trends").json()

    assert "top_items" in trends
    assert "category_breakdown" in trends

    counts = [item["order_count"] for item in trends["top_items"]]
    assert counts == sorted(counts, reverse=True)

    amounts = [c["total_amount"] for c in trends["category_breakdown"]]
    assert amounts == sorted(amounts, reverse=True)


def test_invalid_status_returns_422(client):
    response = client.get("/api/orders", params={"status": "not-a-status"})
    assert response.status_code == 422


def test_upload_rejects_non_spreadsheet(client):
    response = upload(client, b"this is not an excel file")
    assert response.status_code == 400
    assert response.json()["error_code"] == "BAD_REQUEST"
