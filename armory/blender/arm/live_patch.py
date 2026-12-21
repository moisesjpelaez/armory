"""Live patch was removed, logic nodes still call these."""
from typing import Any


def send_event(event_id: str, opt_data: Any = None):
    pass


def patch_export():
    pass
