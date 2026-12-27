"""Basic structural validation and forbidden secret field screening (not a DLP scanner)."""
import json
import sys

STATUS = {"pending", "in_progress", "completed", "blocked", "failed", "skipped"}
FORBIDDEN = {"password", "passwords", "apikey", "apikeyvalue", "token", "oauthtoken",
             "accesstoken", "refreshtoken", "otp", "cookie", "cookies", "sessiontoken", "recoverycode", "secret"}
def validate(state):
    def walk(value):
        if isinstance(value, dict):
            for k, v in value.items():
                normalized = "".join(ch for ch in k.lower() if ch.isalnum())
                if normalized in FORBIDDEN:
                    raise ValueError("Forbidden secret field in state")
                walk(v)
        elif isinstance(value, list):
            for item in value:
                walk(item)
    walk(state)
    required = {"schema_version", "brand_slug", "target_email", "brave_profile", "updated_at", "last_checkpoint",
                "approvals", "phases", "accounts", "buffer", "attempts", "blockers", "research"}
    if not required <= state.keys() or state["schema_version"] != 4:
        raise ValueError("Missing fields or unsupported schema")
    for k in ("approvals", "phases", "accounts", "buffer", "research"):
        if not isinstance(state[k], dict):
            raise ValueError("Expected object: " + k)
    for k in ("attempts", "blockers"):
        if not isinstance(state[k], list):
            raise ValueError("Expected list: " + k)
    email = state["target_email"]
    if email is not None and (not isinstance(email, str) or email.count("@") != 1 or not email.endswith("@gmail.com") or not email.split("@")[0] or any(c.isspace() for c in email)):
        raise ValueError("Expected target Gmail")
    statuses = list(state["phases"].values()) + [a.get("status") for a in state["accounts"].values()] + [state["buffer"].get("status"), state["buffer"].get("api_key_status")] + list(state["buffer"].get("channels", {}).values())
    if any(s not in STATUS for s in statuses):
        raise ValueError("Invalid status")
    return True

if __name__ == "__main__":
    try:
        with open(sys.argv[1], encoding="utf-8") as f:
            validate(json.load(f))
    except Exception:
        sys.exit("State validation failed; inspect privately without printing contents.")
    print("Basic state validation passed; manually audit free-text for secrets.")
