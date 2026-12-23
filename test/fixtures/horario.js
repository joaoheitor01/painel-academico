// Fixture FICTÍCIO no formato da aba "Locais e Horários de Aula" do SUAP
// (GET /edu/aluno/<matrícula>/?tab=locais_aula_aluno).
//
// A tabela "Diários" tem uma linha por disciplina. As colunas são identificadas
// por FORMATO no parser, não por posição — por isso o fixture inclui uma coluna
// extra de sala, que o SUAP mostra em algumas versões da página.

const LINHAS = [
  ["91479", "Normal.7433 - Análise e Projeto de Sistemas Computacionais - Graduação [68 h/80 Aulas]", "Bruno Cesar Ferreira",         "2V34 / 3V12"],
  ["91481", "Normal.3010 - Laboratório de Circuitos Elétricos II - Graduação [34 h/40 Aulas]",        "Pedro Henrique Costa de Moura",  "2V12"],
  ["91482", "Normal.1367 - Redes de Computadores - Graduação [68 h/80 Aulas]",                        "Joana Fernandes Alves",          "3V56 / 5V56"],
  ["91570", "Normal.3009 - Circuitos Elétricos II - Graduação [68 h/80 Aulas]",                       "Renato Marcelo Mendes",            "4V1234"],
  ["91576", "Normal.2095 - Eletrônica I - Graduação [68 h/80 Aulas]",                                 "Andre Willian Macedo",      "5N2456"],
  ["92785", "Normal.0935 - Homem, Cultura e Sociedade - Graduação [34 h/40 Aulas]",                   "Sergio Aparecido Lima dos Reis", "2N34"],
];

export const PAGINA_HORARIO_2026_2 = `
<h4>Diários</h4>
<table class="diarios">
  <thead>
    <tr><th>Diário</th><th>Componente</th><th>Professor</th><th>Horário</th><th>Local</th></tr>
  </thead>
  <tbody>
    ${LINHAS.map(
      ([diario, comp, prof, hor]) =>
        `<tr><td>${diario}</td><td><a href="#">${comp}</a></td><td>${prof}</td><td>${hor}</td><td>Bloco C</td></tr>`
    ).join("\n    ")}
  </tbody>
</table>
`;

// Mesmo período, já no formato que o Worker devolve — entrada de buildSchedule
// e buildAttendanceMeta nos testes que não dependem do parsing de HTML.
export const HORARIO_2026_2 = [
  { diario: "91479", codigo: "Normal.7433", encId: "ENC-37", nome: "Análise e Projeto de Sistemas Computacionais", professor: "Bruno Cesar Ferreira",        cargaHoraria: 80, blocos: [{ dia: 2, turno: "V", slots: [3,4] }, { dia: 3, turno: "V", slots: [1,2] }] },
  { diario: "91481", codigo: "Normal.3010", encId: "ENC-55", nome: "Laboratório de Circuitos Elétricos II",        professor: "Pedro Henrique Costa de Moura", cargaHoraria: 40, blocos: [{ dia: 2, turno: "V", slots: [1,2] }] },
  { diario: "91482", codigo: "Normal.1367", encId: "ENC-42", nome: "Redes de Computadores",                        professor: "Joana Fernandes Alves",         cargaHoraria: 80, blocos: [{ dia: 3, turno: "V", slots: [5,6] }, { dia: 5, turno: "V", slots: [5,6] }] },
  { diario: "91570", codigo: "Normal.3009", encId: "ENC-39", nome: "Circuitos Elétricos II",                       professor: "Renato Marcelo Mendes",           cargaHoraria: 80, blocos: [{ dia: 4, turno: "V", slots: [1,2,3,4] }] },
  { diario: "91576", codigo: "Normal.2095", encId: "ENC-40", nome: "Eletrônica I",                                 professor: "Andre Willian Macedo",     cargaHoraria: 80, blocos: [{ dia: 5, turno: "N", slots: [2,4,5,6] }] },
  { diario: "92785", codigo: "Normal.0935", encId: "ENC-56", nome: "Homem, Cultura e Sociedade",                   professor: "Sergio Aparecido Lima dos Reis", cargaHoraria: 40, blocos: [{ dia: 2, turno: "N", slots: [3,4] }] },
];

// ─── Layout de 2026/2 (capturado em 19/08/2026) ────────────────────────────
// O SUAP reescreveu a página: a coluna "Professor" sumiu, o professor foi
// para DENTRO da célula do componente num <dl> rotulado, e "Local" passou a
// vir ANTES de "Horário". Depois de remover as tags, cada célula de componente
// vira "Componente: Normal.1654 - Equações… [68 h/80 Aulas] Professor: Julio…"
// — e o código deixou de estar no começo do texto, que era onde o parser
// antigo o procurava. Resultado: as 8 linhas eram descartadas em silêncio.

const LINHAS_ROTULADAS = [
  ["91479", "Normal.7433 - Análise e Projeto de Sistemas Computacionais - Graduação [68 h/80 Aulas] ", "Bruno Cesar Ferreira",          "-",                                                                     "2V34 / 3V12"],
  ["91481", "Normal.3010 - Laboratório de Circuitos Elétricos II - Graduação [34 h/40 Aulas] ",        "Pedro Henrique Costa de Moura",   "-",                                                                     "2V12"],
  ["91482", "Normal.1367 - Redes de Computadores - Graduação [68 h/80 Aulas] ",                        "Joana Fernandes Alves",           "-",                                                                     "3V56 / 5V56"],
  ["91570", "Normal.3009 - Circuitos Elétricos II - Graduação [68 h/80 Aulas] ",                       "Renato Marcelo Mendes",             "-",                                                                     "4V1234"],
  ["91576", "Normal.2095 - Eletrônica I - Graduação [68 h/80 Aulas] ",                                 "Andre Willian Macedo",       "-",                                                                     "5N2456"],
  ["92785", "Normal.0935 - Homem, Cultura e Sociedade - Graduação [34 h/40 Aulas] ",                   "Sergio Aparecido Lima dos Reis",  "-",                                                                     "2N34"],
  ["91480", "Normal.1465 - Inteligência Artificial - Graduação [68 h/80 Aulas] ",                      "Joana Fernandes Alves",           "-",                                                                     "3V34 / 5V23"],
  ["91998", "Normal.1654 - Equações Diferenciais - Graduação [68 h/80 Aulas] ",                        "Julio Mauricio Junqueira Moraes", "B111 - SALA DE AULA - BLOCO B - Salas de Aulas e Departamentos (CBA)", "6N2456"],
];

export const PAGINA_HORARIO_2026_2_ROTULADA = `
<h4>Diários</h4>
<table>
  <thead>
    <tr><th>Diário</th><th>Componente</th><th>Local</th><th>Horário</th></tr>
  </thead>
  <tbody>
    ${LINHAS_ROTULADAS.map(
      ([diario, comp, prof, local, hor]) =>
        `<tr><td> ${diario} </td>` +
        `<td><dl><dt class="visually-hidden">Componente:</dt><dd>${comp}</dd>` +
        `<dt>Professor:</dt><dd> ${prof}</dd></dl></td>` +
        `<td class="text-center">${local}</td>` +
        `<td class="text-center">${hor}</td></tr>`
    ).join("\n    ")}
  </tbody>
</table>
`;

// As 8 disciplinas de 2026/2 no shape que o Worker devolve. As duas últimas
// são as que o aluno cursa FORA da turma principal (DCOM 7844.6): Homem,
// Cultura e Sociedade na 7844.9 e Equações Diferenciais com a Eng. Civil.
export const HORARIO_2026_2_COMPLETO = [
  { diario: "91479", codigo: "Normal.7433", encId: "ENC-37", nome: "Análise e Projeto de Sistemas Computacionais", professor: "Bruno Cesar Ferreira",          cargaHoraria: 80, blocos: [{ dia: 2, turno: "V", slots: [3,4] }, { dia: 3, turno: "V", slots: [1,2] }] },
  { diario: "91481", codigo: "Normal.3010", encId: "ENC-55", nome: "Laboratório de Circuitos Elétricos II",        professor: "Pedro Henrique Costa de Moura",   cargaHoraria: 40, blocos: [{ dia: 2, turno: "V", slots: [1,2] }] },
  { diario: "91482", codigo: "Normal.1367", encId: "ENC-42", nome: "Redes de Computadores",                        professor: "Joana Fernandes Alves",           cargaHoraria: 80, blocos: [{ dia: 3, turno: "V", slots: [5,6] }, { dia: 5, turno: "V", slots: [5,6] }] },
  { diario: "91570", codigo: "Normal.3009", encId: "ENC-39", nome: "Circuitos Elétricos II",                       professor: "Renato Marcelo Mendes",             cargaHoraria: 80, blocos: [{ dia: 4, turno: "V", slots: [1,2,3,4] }] },
  { diario: "91576", codigo: "Normal.2095", encId: "ENC-40", nome: "Eletrônica I",                                 professor: "Andre Willian Macedo",       cargaHoraria: 80, blocos: [{ dia: 5, turno: "N", slots: [2,4,5,6] }] },
  { diario: "92785", codigo: "Normal.0935", encId: "ENC-56", nome: "Homem, Cultura e Sociedade",                   professor: "Sergio Aparecido Lima dos Reis",  cargaHoraria: 40, blocos: [{ dia: 2, turno: "N", slots: [3,4] }] },
  { diario: "91480", codigo: "Normal.1465", encId: "ENC-43", nome: "Inteligência Artificial",                      professor: "Joana Fernandes Alves",           cargaHoraria: 80, blocos: [{ dia: 3, turno: "V", slots: [3,4] }, { dia: 5, turno: "V", slots: [2,3] }] },
  { diario: "91998", codigo: "Normal.1654", encId: "ENC-22", nome: "Equações Diferenciais",                        professor: "Julio Mauricio Junqueira Moraes", cargaHoraria: 80, blocos: [{ dia: 6, turno: "N", slots: [2,4,5,6] }] },
];
