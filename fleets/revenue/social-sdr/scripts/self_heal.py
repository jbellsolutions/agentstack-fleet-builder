"""
Self-Healing Framework for Social SDR
Two-layer architecture: Preflight checks + Auto-fix loop

Adapted from self-healing-template (52 operational rules).
Targets 95%+ self-healing success rate.
"""

import json
import logging
import time
import sqlite3
from datetime import datetime, timedelta
from pathlib import Path
from enum import Enum

log = logging.getLogger("self_heal")

BASE_DIR = Path(__file__).parent.parent
STATE_DIR = BASE_DIR / "state"
DB_PATH = STATE_DIR / "social_sdr.db"


class ErrorType(Enum):
    TRANSIENT = "transient"        # Network timeout, page load failure
    ENVIRONMENTAL = "environmental" # Browser crash, session expired
    DATA = "data"                  # Invalid profile, missing field
    LOGIC = "logic"                # Unexpected page state
    RESOURCE = "resource"          # Rate limited, daily cap hit


class CircuitState(Enum):
    CLOSED = "closed"     # Normal operation
    OPEN = "open"         # Paused due to errors
    HALF_OPEN = "half_open"  # Testing recovery


class CircuitBreaker:
    """Per-channel circuit breaker."""

    def __init__(self, channel: str, max_failures: int = 3, pause_minutes: int = 60):
        self.channel = channel
        self.max_failures = max_failures
        self.pause_minutes = pause_minutes
        self.state = CircuitState.CLOSED
        self.failure_count = 0
        self.last_failure = None
        self.opened_at = None
        self.recovery_speed = 1.0  # Multiplier for delays

    def record_failure(self, error_type: ErrorType):
        self.failure_count += 1
        self.last_failure = datetime.now()
        log.warning(f"[{self.channel}] Failure #{self.failure_count}: {error_type.value}")

        if self.failure_count >= self.max_failures:
            self.trip()

    def record_success(self):
        if self.state == CircuitState.HALF_OPEN:
            self.state = CircuitState.CLOSED
            self.failure_count = 0
            self.recovery_speed = 1.0
            log.info(f"[{self.channel}] Circuit CLOSED — fully recovered")
        elif self.state == CircuitState.CLOSED:
            self.failure_count = max(0, self.failure_count - 1)

    def trip(self):
        self.state = CircuitState.OPEN
        self.opened_at = datetime.now()
        log.error(f"[{self.channel}] Circuit OPEN — paused for {self.pause_minutes} min")

    def can_proceed(self) -> bool:
        if self.state == CircuitState.CLOSED:
            return True
        if self.state == CircuitState.OPEN:
            elapsed = (datetime.now() - self.opened_at).total_seconds() / 60
            if elapsed >= self.pause_minutes:
                self.state = CircuitState.HALF_OPEN
                self.recovery_speed = 0.5  # Resume at 50% speed
                log.info(f"[{self.channel}] Circuit HALF_OPEN — testing recovery at 50% speed")
                return True
            return False
        return True  # HALF_OPEN allows through

    def get_delay_multiplier(self) -> float:
        return 1.0 / self.recovery_speed if self.recovery_speed < 1.0 else 1.0


class HealthChecker:
    """Preflight health checks before every session."""

    def __init__(self):
        self.checks_passed = []
        self.checks_failed = []

    def check_database(self) -> bool:
        try:
            conn = sqlite3.connect(str(DB_PATH))
            conn.execute("SELECT 1")
            conn.close()
            self.checks_passed.append("database")
            return True
        except Exception as e:
            self.checks_failed.append(("database", str(e)))
            log.error(f"Database check failed: {e}")
            return False

    def check_daily_limits(self, platform: str, action: str, current_count: int, max_count: int) -> bool:
        if current_count >= max_count:
            self.checks_failed.append((f"{platform}_{action}_limit", f"{current_count}/{max_count}"))
            log.warning(f"Daily limit reached: {platform} {action} = {current_count}/{max_count}")
            return False
        self.checks_passed.append(f"{platform}_{action}_limit")
        return True

    def check_api_key(self, key_name: str, key_value: str) -> bool:
        if not key_value or key_value.startswith("${"):
            self.checks_failed.append((f"api_key_{key_name}", "missing or placeholder"))
            log.error(f"API key missing: {key_name}")
            return False
        self.checks_passed.append(f"api_key_{key_name}")
        return True

    def run_all_preflight(self) -> dict:
        results = {
            "timestamp": datetime.now().isoformat(),
            "passed": len(self.checks_passed),
            "failed": len(self.checks_failed),
            "details_passed": self.checks_passed,
            "details_failed": self.checks_failed,
            "ready": len(self.checks_failed) == 0,
        }
        if results["ready"]:
            log.info(f"Preflight: ALL {results['passed']} checks passed")
        else:
            log.warning(f"Preflight: {results['failed']} checks FAILED: {self.checks_failed}")
        return results


def classify_error(exception: Exception) -> ErrorType:
    """Classify an error to determine the right recovery strategy."""
    error_msg = str(exception).lower()

    # Transient errors
    transient_keywords = ["timeout", "connection reset", "temporary", "503", "502", "retry"]
    if any(kw in error_msg for kw in transient_keywords):
        return ErrorType.TRANSIENT

    # Environmental errors
    env_keywords = ["session", "browser", "crash", "disconnected", "closed", "expired"]
    if any(kw in error_msg for kw in env_keywords):
        return ErrorType.ENVIRONMENTAL

    # Resource errors
    resource_keywords = ["rate limit", "too many", "quota", "blocked", "restricted", "slow down"]
    if any(kw in error_msg for kw in resource_keywords):
        return ErrorType.RESOURCE

    # Data errors
    data_keywords = ["not found", "invalid", "missing", "null", "none", "empty"]
    if any(kw in error_msg for kw in data_keywords):
        return ErrorType.DATA

    # Default to logic error
    return ErrorType.LOGIC


def auto_fix(error_type: ErrorType, context: dict) -> dict:
    """Attempt automatic fix based on error classification."""
    fix_result = {"attempted": True, "success": False, "action": "none"}

    if error_type == ErrorType.TRANSIENT:
        fix_result["action"] = "retry_after_delay"
        fix_result["delay_seconds"] = 30
        fix_result["success"] = True  # Will retry

    elif error_type == ErrorType.ENVIRONMENTAL:
        fix_result["action"] = "restart_browser_session"
        fix_result["success"] = True  # Will restart

    elif error_type == ErrorType.DATA:
        fix_result["action"] = "skip_and_continue"
        fix_result["success"] = True  # Skip bad data

    elif error_type == ErrorType.RESOURCE:
        fix_result["action"] = "pause_channel"
        fix_result["pause_minutes"] = 120
        fix_result["success"] = True  # Will pause

    elif error_type == ErrorType.LOGIC:
        fix_result["action"] = "screenshot_and_escalate"
        fix_result["success"] = False  # Needs human review

    log.info(f"Auto-fix: {error_type.value} → {fix_result['action']}")
    return fix_result


# Global circuit breakers
breakers = {
    "facebook": CircuitBreaker("facebook", max_failures=3, pause_minutes=60),
    "instagram": CircuitBreaker("instagram", max_failures=3, pause_minutes=60),
    "linkedin": CircuitBreaker("linkedin", max_failures=3, pause_minutes=60),
    "email": CircuitBreaker("email", max_failures=5, pause_minutes=30),
}
