import numpy as np
import pytest

from copt.convex import polytope as pt
from copt.convex.polytope import Polytope, box

SQUARE = box(-np.ones(2), np.ones(2))


def test_vertices_and_area() -> None:
    assert pt.area(SQUARE) == pytest.approx(4)
    assert {tuple(v) for v in pt.vertices(SQUARE).round(9)} == {(1, 1), (1, -1), (-1, 1), (-1, -1)}
    triangle = Polytope(np.array([[-1.0, 0], [0, -1], [1, 2]]), np.array([0.0, 0, 2]))
    assert pt.area(triangle) == pytest.approx(1)


def test_redundant_rows_disappear() -> None:
    extra = pt.intersection(
        SQUARE, Polytope(np.array([[1.0, 1], [2, 0], [0, 0], [1, 1]]), np.array([2.0, 2, 1, 3])))
    kept = pt.reduced(extra)
    assert len(kept.h) == 4
    assert pt.area(kept) == pytest.approx(4)
    rng = np.random.default_rng(0)
    for x in rng.uniform(-2, 2, (100, 2)):
        assert kept.contains(x) == extra.contains(x)


def test_reduction_keeps_the_set_of_random_rows() -> None:
    rng = np.random.default_rng(1)
    for _ in range(20):
        many = pt.intersection(SQUARE, Polytope(rng.normal(size=(12, 2)), rng.uniform(0.2, 2, 12)))
        few = pt.reduced(many)
        assert np.allclose(np.linalg.norm(few.G, axis=1), 1)
        assert pt.subset(few, many) and pt.subset(many, few)
        # Every remaining row is active at an edge: without it the set is larger.
        for i in range(len(few.h)):
            rest = Polytope(np.delete(few.G, i, 0), np.delete(few.h, i))
            wide = pt.intersection(rest, box(-9 * np.ones(2), 9 * np.ones(2)))
            assert pt.area(wide) > pt.area(few)


def test_empty_flat_and_unbounded_sets() -> None:
    assert len(pt.vertices(pt.intersection(
        SQUARE, Polytope(np.array([[1.0, 0]]), np.array([-2.0]))))) == 0
    assert len(pt.vertices(Polytope(np.zeros((1, 2)), np.array([-1.0])))) == 0
    with pytest.raises(ValueError, match="interior"):
        pt.reduced(Polytope(np.vstack([SQUARE.G, [[1.0, 0]]]), np.append(SQUARE.h, -3.0)))
    with pytest.raises(ValueError, match="bounded"):
        pt.vertices(Polytope(np.array([[1.0, 0]]), np.ones(1)))


def test_preimage_of_a_singular_matrix() -> None:
    a = np.array([[1.0, 1], [0, 0]])
    s = pt.preimage(SQUARE, a)
    assert s.contains(np.array([5.0, -5])) and not s.contains(np.array([1.0, 0.5]))


def test_elimination_is_the_shadow_of_the_set() -> None:
    # The octahedron |x| + |y| + |z| <= 1 has the shadow |x| + |y| <= 1.
    signs = np.array([[i, j, k] for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)], dtype=float)
    shadow = pt.eliminate(Polytope(signs, np.ones(8)))
    assert pt.area(shadow) == pytest.approx(2)
    assert len(pt.reduced(shadow).h) == 4
