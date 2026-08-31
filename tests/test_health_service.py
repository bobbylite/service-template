from app.services.health_service import HealthStatus, get_health


def test_get_health_reports_ok() -> None:
    result = get_health()

    assert isinstance(result, HealthStatus)
    assert result.status == "ok"
    assert result.uptime_seconds >= 0


def test_get_health_defaults_version_from_settings() -> None:
    from app.core.config import get_settings

    assert get_health().version == get_settings().version


def test_get_health_accepts_explicit_version() -> None:
    assert get_health(version="9.9.9").version == "9.9.9"
