const { readFile, mkdir, rename, writeFile } = require("node:fs/promises");
const path = require("node:path");

const ROOT = __dirname;
const CSV_PATH = path.resolve(ROOT, process.argv[2] || "lotofacil-download-resultados.csv");
const OUTPUT_DIRECTORY = path.join(ROOT, "dados");
const OUTPUT_PATH = path.join(OUTPUT_DIRECTORY, "lotofacil.json");
const TEMP_PATH = `${OUTPUT_PATH}.tmp`;

function parseCsv(contents) {
  const lines = contents.replace(/^\uFEFF/, "").trimEnd().split(/\r?\n/);
  const header = lines.shift().split(",").map(value =>
    value.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  );
  if (header[0] !== "Concurso" || header[1] !== "Data" || header[2] !== "Numeros") {
    throw new Error("Cabeçalho CSV inválido. Esperado: Concurso,Data,Números.");
  }

  const contests = [];
  const seenNumbers = new Set();
  for (let index = 0; index < lines.length; index += 1) {
    const columns = lines[index].split(",");
    const number = Number(columns[0]);
    const date = columns[1];
    const numbers = columns.slice(2);
    if (
      columns.length !== 17 ||
      !Number.isSafeInteger(number) ||
      number < 1 ||
      seenNumbers.has(number) ||
      !/^\d{2}\/\d{2}\/\d{4}$/.test(date) ||
      numbers.length !== 15 ||
      numbers.some(value => !/^(0[1-9]|1[0-9]|2[0-5])$/.test(value)) ||
      new Set(numbers).size !== 15
    ) {
      throw new Error(`Registro inválido na linha ${index + 2}.`);
    }

    seenNumbers.add(number);
    contests.push({
      numero: number,
      dataApuracao: date,
      listaDezenas: numbers
    });
  }

  contests.sort((a, b) => a.numero - b.numero);
  for (let index = 0; index < contests.length; index += 1) {
    if (contests[index].numero !== index + 1) {
      throw new Error(`Falta o concurso ${index + 1}; não foi gerado um histórico incompleto.`);
    }
  }
  if (contests.length === 0) {
    throw new Error("O CSV não contém resultados.");
  }

  return contests;
}

async function main() {
  const csv = await readFile(CSV_PATH, "utf8");
  const contests = parseCsv(csv);
  const database = {
    atualizadoEm: new Date().toISOString(),
    fonteArquivo: path.basename(CSV_PATH),
    totalConcursos: contests.length,
    primeiroConcurso: contests[0].numero,
    ultimoConcurso: contests[contests.length - 1].numero,
    concursos: contests
  };

  await mkdir(OUTPUT_DIRECTORY, { recursive: true });
  const json = [
    "{",
    `  "atualizadoEm": ${JSON.stringify(database.atualizadoEm)},`,
    `  "fonteArquivo": ${JSON.stringify(database.fonteArquivo)},`,
    `  "totalConcursos": ${database.totalConcursos},`,
    `  "primeiroConcurso": ${database.primeiroConcurso},`,
    `  "ultimoConcurso": ${database.ultimoConcurso},`,
    '  "concursos": [',
    ...contests.map((contest, index) =>
      `    ${JSON.stringify(contest)}${index < contests.length - 1 ? "," : ""}`
    ),
    "  ]",
    "}",
    ""
  ].join("\n");
  await writeFile(TEMP_PATH, json, "utf8");
  await rename(TEMP_PATH, OUTPUT_PATH);
  console.log(
    `Base atualizada: ${contests.length} concursos ` +
    `(nº ${database.primeiroConcurso} ao ${database.ultimoConcurso}) em dados/lotofacil.json.`
  );
}

main().catch(error => {
  console.error(`Não foi possível gerar a base: ${error.message}`);
  process.exitCode = 1;
});
