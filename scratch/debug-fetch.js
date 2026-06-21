const SHEET_ID = '11Ra2_gzewBqAhs-5lo1cPBXI_RAy-YUMLmrJNu_Ufc8';
const csvUrl = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv`;

function normKey(s) {
  return s
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
}

function parseCsv(csvText) {
  const lines = []
  let currentLine = ""
  let inQuotes = false
  
  for (let i = 0; i < csvText.length; i++) {
    const char = csvText[i]
    const nextChar = csvText[i + 1]
    
    if (char === '"') {
      currentLine += '"'
      if (inQuotes && nextChar === '"') {
        currentLine += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
    } else if (char === '\n' || char === '\r') {
      if (inQuotes) {
        currentLine += char
      } else {
        if (char === '\r' && nextChar === '\n') {
          i++
        }
        lines.push(currentLine)
        currentLine = ""
      }
    } else {
      currentLine += char
    }
  }
  if (currentLine) {
    lines.push(currentLine)
  }
  
  const nonEmptyLines = lines.map(l => l.trim()).filter(Boolean)
  if (nonEmptyLines.length === 0) return []
  
  const headers = parseCsvLine(nonEmptyLines[0]).map(h => h.trim())
  const results = []
  for (let i = 1; i < nonEmptyLines.length; i++) {
    const values = parseCsvLine(nonEmptyLines[i])
    const row = {}
    headers.forEach((header, index) => {
      row[header] = values[index] !== undefined ? values[index].trim() : ""
    })
    results.push(row)
  }
  return { headers, results };
}

function parseCsvLine(lineText) {
  const result = []
  let currentVal = ""
  let inQuotes = false
  
  for (let i = 0; i < lineText.length; i++) {
    const char = lineText[i]
    const nextChar = lineText[i + 1]
    
    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        currentVal += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
    } else if (char === ',') {
      if (inQuotes) {
        currentVal += char
      } else {
        result.push(currentVal)
        currentVal = ""
      }
    } else {
      currentVal += char
    }
  }
  result.push(currentVal)
  return result
}

async function debug() {
  try {
    const res = await fetch(csvUrl);
    const text = await res.text();
    const { headers, results } = parseCsv(text);
    
    // Find the business "centro Ecoturístico los nichos"
    const sample = results.find(r => {
      const name = r['Nombre comercial del negocio:'] || '';
      return name.toLowerCase().includes("nichos");
    });
    
    if (sample) {
      console.log("\nFOUND MATCHING ROW:");
      Object.entries(sample).forEach(([k, v]) => {
        console.log(`  ${k}: "${v}"`);
      });
    }
  } catch (err) {
    console.error(err);
  }
}

debug();
