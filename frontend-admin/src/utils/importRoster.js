import * as XLSX from 'xlsx';

const ACCEPTED_EXTENSIONS = ['.xlsx', '.xls', '.csv'];
const ACCEPTED_MIME_TYPES = [
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-excel',
  'text/csv',
  'application/csv',
];

function getFileExtension(name) {
  return '.' + name.split('.').pop().toLowerCase();
}

function isValidFile(file) {
  const ext = getFileExtension(file.name);
  if (!ACCEPTED_EXTENSIONS.includes(ext)) {
    return { valid: false, error: `不支持的文件格式: ${ext}，仅支持 ${ACCEPTED_EXTENSIONS.join(' / ')}` };
  }
  return { valid: true };
}

function parseFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });
        resolve(jsonData);
      } catch (err) {
        reject(new Error('文件解析失败，请检查文件是否损坏'));
      }
    };
    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsArrayBuffer(file);
  });
}

function extractNames(rows) {
  const names = [];
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (!Array.isArray(row) || row.length < 2) continue;
    const name = String(row[1]).trim();
    if (name.length === 0) continue;
    if (i === 0 && isLikelyHeader(name)) continue;
    names.push(name);
  }
  return names;
}

function isLikelyHeader(value) {
  const headers = ['姓名', '名字', 'name', '员工姓名', '人员姓名', '昵称'];
  return headers.includes(value.toLowerCase());
}

function findDuplicates(names) {
  const seen = new Map();
  const duplicates = [];
  names.forEach((name, idx) => {
    if (seen.has(name)) {
      duplicates.push({ name, firstIndex: seen.get(name), duplicateIndex: idx });
    } else {
      seen.set(name, idx);
    }
  });
  return duplicates;
}

export async function importRoster(file, totalPrizeCount) {
  const extCheck = isValidFile(file);
  if (!extCheck.valid) {
    return { success: false, error: extCheck.error };
  }

  let rows;
  try {
    rows = await parseFile(file);
  } catch (err) {
    return { success: false, error: err.message };
  }

  if (!rows || rows.length === 0) {
    return { success: false, error: '文件内容为空' };
  }

  const names = extractNames(rows);

  if (names.length === 0) {
    return { success: false, error: '第2列未找到有效姓名，请检查文件格式' };
  }

  const duplicates = findDuplicates(names);
  if (duplicates.length > 0) {
    const dupNames = [...new Set(duplicates.map(d => d.name))].slice(0, 5);
    return {
      success: false,
      error: `发现重复姓名: ${dupNames.join('、')}${duplicates.length > 5 ? '等' : ''}，请检查花名册`,
      duplicates,
    };
  }

  if (names.length < totalPrizeCount) {
    return {
      success: false,
      error: `候选人数(${names.length})少于总中奖名额(${totalPrizeCount})，无法导入`,
    };
  }

  return { success: true, names, count: names.length };
}
