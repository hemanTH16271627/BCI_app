"""
Locust Performance & Load Testing Suite for TieUP India (BCI).
Simulates concurrent Entrepreneur, Investor, and Partner traffic patterns.
"""
from locust import HttpUser, task, between

class TieUpLoadUser(HttpUser):
    wait_time = between(0.1, 0.5)

    @task(5)
    def test_health_check(self):
        self.client.get("/api/health")

    @task(4)
    def test_get_businesses(self):
        self.client.get("/api/businesses?category=AgriTech")

    @task(3)
    def test_get_investors(self):
        self.client.get("/api/investors")

    @task(3)
    def test_get_resources(self):
        self.client.get("/api/resources")

    @task(3)
    def test_get_jobs(self):
        self.client.get("/api/jobs")

    @task(2)
    def test_get_deal_room(self):
        self.client.get("/api/deal-rooms/dr_001")

    @task(2)
    def test_get_verification_status(self):
        self.client.get("/api/verification/status/00000000-0000-0000-0000-000000000001")

    @task(1)
    def test_ai_advisor(self):
        self.client.post("/api/ai/chat", json={
            "prompt": "Evaluate AgriTech unit economics for Series A pitch deck"
        })
