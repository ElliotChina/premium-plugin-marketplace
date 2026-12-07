"""综合分测试：估值分映射、四项加权几何与 check 的综合分块核对。"""

from __future__ import annotations

import sys
import tempfile
import unittest
from decimal import Decimal
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts" / "valuation"))

import _fixtures as fx  # noqa: E402
import company_run  # noqa: E402
import scoring_consensus as sc  # noqa: E402
import test_valuation as tv  # noqa: E402
import valuation_consensus as vc  # noqa: E402

METHOD_ID = "multiple-eps-fy"


def _valuation(price: str | None = "30", fallback: bool = False) -> tuple[dict, dict]:
    """主方法 PE 三情景价格：保守 20–26、中性 26–34、乐观 34–42。"""
    data = tv._input([tv._price_method()], price=price or "30")
    if price is None:
        del data["market"]["current_price"]
        data["valuation_input_hash"] = vc.valuation_input_hash(data)
    result = tv._aggregate(data, {METHOD_ID: tv._price_scenarios()},
                           primary=METHOD_ID, fallback=fallback)
    calculation = result.pop("_calculation")
    return result, calculation


class ValuationScoreTest(unittest.TestCase):
    """估值分 = 100 ×（乐观上界 − 现价）÷（乐观上界 − 保守下界），截断到 0–100。"""

    def test_price_inside_full_range(self):
        self.assertEqual(vc.valuation_score(*_valuation("30")), (Decimal("54.5"), None))

    def test_price_outside_full_range_is_clipped(self):
        self.assertEqual(vc.valuation_score(*_valuation("50"))[0], Decimal("0"))
        self.assertEqual(vc.valuation_score(*_valuation("15"))[0], Decimal("100"))

    def test_missing_price_gives_null(self):
        self.assertEqual(vc.valuation_score(*_valuation(None)), (None, "无可核验股价"))

    def test_low_confidence_gives_null(self):
        self.assertEqual(vc.valuation_score(*_valuation("30", fallback=True)),
                         (None, "估值精度 low-confidence，区间不具备方向判断力"))


class OverallScoreTest(unittest.TestCase):
    """综合分 = Q^0.35 × 估值分^0.30 × 公司成长性^0.20 × 行业分^0.15。"""

    def _run_dir(self, **card_options) -> Path:
        tmp = tempfile.TemporaryDirectory(prefix="overall-score-")
        self.addCleanup(tmp.cleanup)
        run_dir = Path(tmp.name).resolve() / "run"
        (run_dir / "analysis" / "scoring").mkdir(parents=True)
        scoring_input = fx.build_input()
        card = fx.build_card(scoring_input, **card_options)
        fx.write_json(run_dir / "analysis" / "scoring" / "input.json", scoring_input)
        fx.write_json(run_dir / "analysis" / "scoring" / "consensus.json",
                      sc.aggregate_scorecard(scoring_input, card))
        return run_dir

    def test_block_lists_weighted_components(self):
        block = company_run._overall_markdown(self._run_dir(), *_valuation("30"))
        self.assertTrue(block.startswith(sc.OVERALL_START))
        self.assertTrue(block.endswith(sc.OVERALL_END))
        for row in ("| 公司质量 Q | 75.0 | 35% |", "| 估值分 | 54.5 | 30% |",
                    "| 公司成长性 | 75.0 | 20% |", "| 行业分 | 75.0 | 15% |",
                    "| 综合分 | 68.1 | — |"):
            self.assertIn(row, block)

    def test_restricted_risk_withholds_overall(self):
        run_dir = self._run_dir(rules=[fx.rule_item("confirmed-material-misstatement", "triggered")])
        block = company_run._overall_markdown(run_dir, *_valuation("30"))
        self.assertIn("| 综合分 | null（风险状态 restricted） | — |", block)

    def test_null_components_withhold_overall_without_renormalizing(self):
        run_dir = self._run_dir(bands={"historical-growth-quality": None})
        block = company_run._overall_markdown(run_dir, *_valuation(None))
        self.assertIn("| 估值分 | null | 30% |", block)
        self.assertIn("| 公司成长性 | null | 20% |", block)
        self.assertIn("| 综合分 | null（估值分为空：无可核验股价；公司成长性为空） | — |", block)

    def test_report_block_must_match_exactly_once(self):
        run_dir = self._run_dir()
        valuation, calculation = _valuation("30")

        def errors(body: str) -> list[str]:
            return company_run._overall_consistency(run_dir, valuation, calculation, body)[1]

        block = company_run._overall_markdown(run_dir, valuation, calculation)
        self.assertEqual(errors(f"# 报告\n\n{block}\n"), [])
        self.assertIn("恰好一个", errors("# 报告\n\n没有综合分块\n")[0])
        self.assertIn("恰好一个", errors(f"{block}\n\n{block}\n")[0])
        tampered = block.replace("| 综合分 | 68.1 |", "| 综合分 | 90.0 |")
        self.assertIn("不一致", errors(tampered)[0])

    def test_block_text_does_not_satisfy_valuation_disclosure(self):
        valuation, calculation = _valuation("30", fallback=True)
        block = company_run._overall_markdown(self._run_dir(), valuation, calculation)
        self.assertIn("区间不具备方向判断力", block)
        errors = company_run._valuation_report_consistency(
            valuation, calculation, f"# 报告\n\n参考区间 26–34 元\n\n{block}\n")
        self.assertIn("估值精度为 low-confidence；报告必须声明“区间不具备方向判断力”", errors)


if __name__ == "__main__":
    unittest.main()
