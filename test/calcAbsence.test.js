import test from "node:test";
import assert from "node:assert/strict";
import { calcAbsence } from "../curriculumData.js";

const meta = { cargaHoraria: 80, aulasPorDia: 4 };

test("usar exatamente 25% das aulas é alerta máximo, mas ainda não reprova", () => {
  const a = calcAbsence(meta, 20);
  assert.equal(a.state, "danger");
  assert.equal(a.rf, false);
});

test("passar de 25% reprova por falta", () => {
  assert.equal(calcAbsence(meta, 21).rf, true);
});
