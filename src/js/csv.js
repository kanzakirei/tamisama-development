function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  let afterQuote = false;

  const finishRow = () => {
    row.push(field);
    if (row.some((value) => value.trim() !== "")) {
      rows.push(row);
    }
    row = [];
    field = "";
    afterQuote = false;
  };

  text = text.replace(/^\uFEFF/, "");

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];

    if (inQuotes) {
      if (character === '"') {
        if (text[index + 1] === '"') {
          field += '"';
          index += 1;
        } else {
          inQuotes = false;
          afterQuote = true;
        }
      } else {
        field += character;
      }
      continue;
    }

    if (afterQuote) {
      if (character === ",") {
        row.push(field);
        field = "";
        afterQuote = false;
      } else if (character === "\r" || character === "\n") {
        finishRow();
        if (character === "\r" && text[index + 1] === "\n") {
          index += 1;
        }
      } else if (character !== " " && character !== "\t") {
        throw new Error("CSV contains unexpected content after a quoted field.");
      }
      continue;
    }

    if (character === '"') {
      if (field !== "") {
        throw new Error("CSV contains a quote inside an unquoted field.");
      }
      inQuotes = true;
    } else if (character === ",") {
      row.push(field);
      field = "";
    } else if (character === "\r" || character === "\n") {
      finishRow();
      if (character === "\r" && text[index + 1] === "\n") {
        index += 1;
      }
    } else {
      field += character;
    }
  }

  if (inQuotes) {
    throw new Error("CSV contains an unclosed quoted field.");
  }
  if (field !== "" || row.length > 0) {
    finishRow();
  }
  if (rows.length === 0) {
    throw new Error("CSV does not contain a header row.");
  }

  const headers = rows[0].map((header) => header.trim());
  if (headers.some((header) => header === "") || new Set(headers).size !== headers.length) {
    throw new Error("CSV headers must be non-empty and unique.");
  }

  return rows.slice(1).map((cells, index) => {
    if (cells.length !== headers.length) {
      throw new Error(`CSV row ${index + 2} has an unexpected number of columns.`);
    }

    return headers.reduce((record, header, headerIndex) => {
      record[header] = cells[headerIndex].trim();
      return record;
    }, Object.create(null));
  });
}

async function loadCsv(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to load CSV (${response.status}): ${url}`);
  }
  return parseCsv(await response.text());
}

window.siteCsv = Object.freeze({ load: loadCsv });
