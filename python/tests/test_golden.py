import json
from pathlib import Path

import numpy as np
import pytest

from copt import export_golden


def test_committed_reference_values_are_current(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    committed = json.loads(export_golden.OUTPUT.read_text())
    monkeypatch.setattr(export_golden, "OUTPUT", tmp_path / "golden.json")
    export_golden.main()
    fresh = json.loads((tmp_path / "golden.json").read_text())
    assert fresh.keys() == committed.keys()
    for name, values in fresh.items():
        assert np.allclose(values, committed[name], rtol=1e-5, atol=1e-5), name
