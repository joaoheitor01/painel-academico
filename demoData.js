// Dados FICTÍCIOS da demonstração. Nunca são gravados no navegador.
import { DEFAULT_SUBJECTS } from "./curriculumData";

const CURSANDO = {
  // id: [carga horária, dia (2=seg), início, nº de aulas, faltas, P1, média]
  "ENC-31": [80, 2, 13, 4, 6, "7.5", "7.5"],
  "ENC-34": [80, 3, 13, 4, 16, "8.0", "8.0"],
  "ENC-29": [80, 4, 13, 4, 4, "5.0", "5.0"],
  "ENC-30": [60, 5, 13, 3, 2, "9.0", "9.0"],
  "ENC-24": [60, 6, 13, 3, 15, "3.5", "3.5"],
};

export function demoData() {
  const statusOverrides = {};
  for (const s of DEFAULT_SUBJECTS) {
    if (s.sem <= 4) statusOverrides[s.id] = "done";
    else if (s.sem === 6) statusOverrides[s.id] = "next";
  }
  const faltas = {}, notas = {}, horario = [];
  for (const [id, [ch, dia, hora, aulas, f, p1, media]] of Object.entries(CURSANDO)) {
    statusOverrides[id] = "current";
    faltas[id] = f;
    notas[id] = { p1, media, af: "-", mfd: "-" };
    const periodos = Array.from({ length: aulas }, (_, i) => {
      const ini = hora * 60 + i * 55 + (i >= 2 ? 15 : 0);
      return [ini, ini + 50];
    });
    const nome = DEFAULT_SUBJECTS.find((s) => s.id === id).name;
    horario.push({ encId: id, nome, cargaHoraria: ch, blocos: [{ dia, periodos }] });
  }
  return { faltas, statusOverrides, notas, horario, horarioMeta: null };
}
