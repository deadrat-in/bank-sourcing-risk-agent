import io
import json
import os
from pathlib import Path
from threading import Lock
from uuid import UUID, uuid4
from typing import Literal

from fastapi import FastAPI, HTTPException, UploadFile, Form
from fastapi.responses import StreamingResponse
from fastapi.staticfiles import StaticFiles
from langgraph.types import Command
from pypdf import PdfReader

from agent import workflow, INVENTORY, SUPPLIERS

app = FastAPI()
graph = workflow(os.getenv("RISK_DB", "cases.sqlite"))
guard = Lock()
samples = Path("samples")


def config(case):
    return {"configurable": {"thread_id": str(case)}}


@app.get("/api/catalog")
def catalog():
    return dict(
        model=bool(os.getenv("RISK_MODEL") and os.getenv("OPENAI_API_KEY")),
        inventory=INVENTORY,
        offers={s: (samples / f"{s}.txt").read_text() for s in SUPPLIERS},
    )


@app.get("/api/cases/{case}")
def read(case: UUID):
    state = graph.get_state(config(case)).values
    if not state:
        raise HTTPException(404, "Assessment not found")
    return state


@app.get("/api/cases/{case}/roi")
def roi(case: UUID):
    state = read(case)
    findings = {f["policy"]: f for f in state.get("findings", [])}
    provider = state.get("provider") or "Unverified"
    shared = INVENTORY.get(provider, [])
    missing = [
        f"{f['policy']} ({f['title']})"
        for f in state.get("findings", [])
        if not f["passed"]
    ]
    return {
        "arrangement_id": str(case),
        "supplier": state.get("supplier", ""),
        "revision": state.get("revision", 1),
        "function_criticality": state.get("classification", {}).get(
            "tier", "Critical ICT Function"
        ),
        "regulatory_regime": state.get("classification", {}).get(
            "regime", "DORA (EU 2022/2554)"
        ),
        "ict_service": "Fraud detection platform",
        "fourth_party_cloud": provider,
        "shared_critical_services": shared,
        "eu_data_residency_verified": findings.get("DP-07", {}).get("passed", False),
        "audit_rights_verified": findings.get("CT-12", {}).get("passed", False),
        "exit_plan_verified": findings.get("CT-18", {}).get("passed", False),
        "decision_status": state.get("status", ""),
        "human_note": state.get("note", ""),
        "validation_issues": missing,
        "roi_ready": not missing,
    }


def parse(file):
    raw = file.file.read(1_000_001)
    if len(raw) > 1_000_000:
        raise HTTPException(413, "Use a file below 1 MB")
    try:
        if raw.startswith(b"%PDF"):
            reader = PdfReader(io.BytesIO(raw))
            if len(reader.pages) > 10:
                raise ValueError()
            text = "\n".join(p.extract_text() for p in reader.pages)
        else:
            text = raw.decode()
        if not text.strip() or "\x00" in text or len(text) > 20000:
            raise ValueError()
        return text.strip()
    except Exception:
        raise HTTPException(
            422, "Use readable TXT or text PDF, up to 10 pages and 20,000 characters"
        )


@app.post("/api/run")
def run(
    supplier: str = Form(),
    action: Literal[
        "start", "approve", "reject", "clarify", "escalate", "revise"
    ] = Form(),
    case: UUID | None = Form(None),
    note: str = Form("", max_length=500),
    file: UploadFile | None = None,
    version: int = Form(0),
):
    if supplier not in SUPPLIERS:
        raise HTTPException(422, "Unknown supplier")
    document = parse(file) if file else None
    if not guard.acquire(blocking=False):
        raise HTTPException(409, "Assessment in progress. Retry shortly.")
    try:
        if action == "start":
            case = uuid4()
            data = dict(
                supplier=supplier,
                revision=1,
                document=document or catalog()["offers"][supplier],
            )
        else:
            state = read(case) if case else {}
            expected = "Awaiting revision" if action == "revise" else "Review required"
            if (
                state.get("supplier") != supplier
                or state["status"] != expected
                or version != state["revision"]
            ):
                raise HTTPException(409, "Case changed. Reload and try again.")
            if action == "revise":
                if not document:
                    if supplier != "NordicShield":
                        raise HTTPException(422, "Upload a revised offer")
                    document = (samples / "Revised.txt").read_text()
                data = Command(resume=document)
            else:
                if (
                    not note.strip()
                    or (action == "approve" and state["draft"])
                    or (action == "clarify" and not state["draft"])
                ):
                    raise HTTPException(
                        422, "Check open findings and provide a decision reason"
                    )
                data = Command(resume={"action": action, "note": note.strip()})
    except Exception:
        guard.release()
        raise

    def stream():
        try:
            for update in graph.stream(data, config(case), stream_mode="updates"):
                for node, changes in update.items():
                    if node != "__interrupt__":
                        yield (
                            "data: "
                            + json.dumps({"message": changes["log"][-1]["message"]})
                            + "\n\n"
                        )
            yield "data: " + json.dumps({"id": str(case), "state": read(case)}) + "\n\n"
        finally:
            guard.release()

    return StreamingResponse(stream(), media_type="text/event-stream")


app.mount("/samples", StaticFiles(directory="samples"))
app.mount("/", StaticFiles(directory="dist", check_dir=False, html=True))
