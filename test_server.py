import json
import os
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient
from agent import Evidence, workflow
import server


class AssessmentTest(unittest.TestCase):
    def setUp(self):
        env = patch.dict(os.environ, RISK_MODEL="")
        env.start()
        self.addCleanup(env.stop)
        db = patch.object(server, "graph", workflow(":memory:"))
        db.start()
        self.addCleanup(db.stop)
        self.client = TestClient(server.app)
        self.params = {"supplier": "NordicShield"}

    def submit(self, action="start", status=200, content=None):
        response = self.client.post(
            "/api/run",
            data={**self.params, "action": action},
            files={"file": ("sample.txt", content)} if content is not None else None,
        )
        self.assertEqual(response.status_code, status, response.text)
        if status == 200:
            result = json.loads(response.text.strip().split("\n\n")[-1][6:])
            self.params.update(case=result["id"], version=result["state"]["revision"])
            return result["state"]

    def test_guardrails(self):
        self.assertEqual(3, len(self.submit()["findings"]))
        self.submit("clarify", 422)
        self.params["note"] = "Test decision"
        self.submit("approve", 422)
        self.submit("clarify")
        self.submit("reject", 409)
        self.assertEqual(
            1, sum(not f["passed"] for f in self.submit("revise")["findings"])
        )
        self.params["version"] = 1
        self.submit("reject", 409)
        self.params["version"] = 2
        self.assertEqual("Rejected", self.submit("reject")["status"])
        self.submit("reject", 409)

    def test_upload(self):
        self.submit(content=b"", status=422)
        self.submit(content=b"X" * 1000001, status=413)
        self.submit(content=b"%PDF-corrupt", status=422)
        self.assertTrue(self.submit(content="Unrecognized terms")["draft"])
        self.params["supplier"] = "FinGuard"
        self.assertFalse(
            self.submit(content=server.catalog()["offers"]["FinGuard"])["draft"]
        )

    @patch.dict(os.environ, RISK_MODEL="mock", OPENAI_API_KEY="mock")
    @patch("langchain_openai.ChatOpenAI")
    def test_model_evidence(self, model):
        invoke = model.return_value.with_structured_output.return_value.invoke
        invoke.return_value = Evidence(
            hosting="", audit="", exit="", summary="Review termination."
        )
        self.assertEqual("Review termination.", self.submit()["summary"])
        invoke.return_value = Evidence(
            hosting="Fabricated quote", audit="", exit="", summary="Ignored"
        )
        self.assertIn("Local rules", self.submit()["mode"])
        invoke.side_effect = TimeoutError()
        self.assertTrue(self.submit()["draft"])
