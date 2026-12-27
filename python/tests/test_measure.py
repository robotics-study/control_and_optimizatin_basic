import pytest

from copt import measure


@pytest.mark.parametrize("table", [t for t in measure.TABLES if t is not measure.balancing])
def test_tables_print(
    table: measure.Callable[[], None], capsys: pytest.CaptureFixture[str]
) -> None:
    measure.main([table.__name__])
    assert len(capsys.readouterr().out.splitlines()) >= 3


def test_balancing_reports_every_horizon(
    monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str]
) -> None:
    monkeypatch.setattr(measure, "ANGLES", [0.0])
    monkeypatch.setattr(measure, "RATES", [0.0])
    assert measure.recoveries(0).startswith("saturated LQR | 0.6 | 1 | 1")
    assert measure.recoveries(5).startswith("5 | 0.6 | 1 | 1")
    measure.balancing()
    assert len(capsys.readouterr().out.splitlines()) == 10
