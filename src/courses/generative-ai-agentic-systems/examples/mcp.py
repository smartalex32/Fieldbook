"""Small in-memory MCP message simulation for a fictional read-only record.

It shows version negotiation, discovery, dispatch and validation without a
transport, credentials, service calls or shell tool.
"""

import json

VERSION = "2025-11-25"
SOURCE = {"id": "CAL-17@2", "text": "Inspect every 30 days at North Bench."}
TOOL = {
    "name": "lookup_record",
    "description": "Read the fictional North Bench inspection interval.",
    "inputSchema": {
        "type": "object",
        "properties": {"recordId": {"type": "string", "enum": ["CAL-17"]}},
        "required": ["recordId"],
        "additionalProperties": False,
    },
}


def exchange(request, *, allowed_ids, state):
    method = request["method"]
    params = request.get("params", {})
    if "id" not in request:
        if method == "notifications/initialized" and isinstance(params, dict) and state.get("offered"):
            state["ready"] = True
        return None

    response = {"jsonrpc": "2.0", "id": request["id"]}
    if not isinstance(params, dict):
        return {**response, "error": {"code": -32602, "message": "Invalid parameters"}}
    if method == "initialize":
        if not isinstance(params.get("protocolVersion"), str):
            return {**response, "error": {"code": -32602, "message": "Expected a protocol version"}}
        state["offered"] = True
        result = {
            "protocolVersion": VERSION,
            "capabilities": {"tools": {}},
            "serverInfo": {"name": "bench-fixture", "version": "1.0"},
        }
    elif method == "tools/list" and state.get("ready"):
        result = {"tools": [TOOL]}
    elif method == "tools/call" and state.get("ready"):
        args = params.get("arguments")
        valid = params.get("name") == TOOL["name"] and args == {"recordId": "CAL-17"}
        if not valid:
            return {**response, "error": {"code": -32602, "message": "Invalid tool or arguments"}}
        permitted = args["recordId"] in allowed_ids
        text = json.dumps(SOURCE) if permitted else "The record is unavailable."
        result = {"content": [{"type": "text", "text": text}], "isError": not permitted}
    else:
        return {**response, "error": {"code": -32601, "message": "Method unavailable"}}
    return {**response, "result": result}


def demo(allowed_ids):
    state = {}

    def send(method, params=None, request_id=None):
        request = {"jsonrpc": "2.0", "method": method}
        if params is not None:
            request["params"] = params
        if request_id is not None:
            request["id"] = request_id
        return exchange(request, allowed_ids=allowed_ids, state=state)

    hello = send("initialize", {
        "protocolVersion": VERSION,
        "capabilities": {},
        "clientInfo": {"name": "bench-lesson", "version": "1.0"},
    }, 1)
    if hello["result"]["protocolVersion"] not in {VERSION}:
        raise RuntimeError("No mutually supported revision")
    assert send("notifications/initialized") is None
    available = send("tools/list", request_id=2)["result"]["tools"]
    assert available[0]["name"] == "lookup_record"
    return send("tools/call", {"name": "lookup_record", "arguments": {"recordId": "CAL-17"}}, 3)


if __name__ == "__main__":
    state = {}
    invalid = exchange(
        {"id": 1, "method": "initialize", "params": None}, allowed_ids=set(), state=state
    )
    assert invalid["error"]["code"] == -32602
    assert exchange({"method": "notifications/initialized"}, allowed_ids=set(), state=state) is None
    assert not state.get("ready")
    offer = exchange(
        {"id": 2, "method": "initialize", "params": {"protocolVersion": "older"}},
        allowed_ids=set(), state=state,
    )
    assert offer["result"]["protocolVersion"] == VERSION and not state.get("ready")
    allowed = demo({"CAL-17"})
    denied = demo(set())
    assert allowed["result"]["isError"] is False
    assert denied["result"]["isError"] is True
    print(json.dumps({"allowed": allowed, "denied": denied}, indent=2))
