import { useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import Papa from 'papaparse';
import { Upload, RotateCcw, Users, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

const TOTAL_PRIZE_COUNT = 6;

export const RosterUpload = ({ isActive, onImportSuccess, onRestoreDefault, showToast }) => {
  const fileInputRef = useRef(null);
  const [importing, setImporting] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewData, setPreviewData] = useState(null);
  const [lastFileName, setLastFileName] = useState('');

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (isActive) {
      showToast({ type: 'error', text: '抽奖已开始，禁止导入花名册！' });
      e.target.value = '';
      return;
    }

    const lowerName = file.name.toLowerCase();
    const isCSV = lowerName.endsWith('.csv');
    const isExcel = lowerName.endsWith('.xlsx') || lowerName.endsWith('.xls');
    if (!isCSV && !isExcel) {
      showToast({ type: 'error', text: '仅支持 .xlsx / .xls / .csv 文件！' });
      e.target.value = '';
      return;
    }

    setImporting(true);
    try {
      const names = await parseFile(file, isCSV);
      const { validNames, duplicates, emptyCount } = validateNames(names);

      if (validNames.length === 0) {
        showToast({ type: 'error', text: '未解析到任何有效姓名，请检查文件内容！' });
        setImporting(false);
        e.target.value = '';
        return;
      }

      if (validNames.length < TOTAL_PRIZE_COUNT) {
        showToast({
          type: 'error',
          text: `人数不足！最少需要 ${TOTAL_PRIZE_COUNT} 人，当前仅 ${validNames.length} 人`
        });
        setImporting(false);
        e.target.value = '';
        return;
      }

      setPreviewData({
        totalRows: names.length,
        emptyCount,
        validNames,
        duplicates,
        name: file.name
      });
      setLastFileName(file.name);
      setPreviewOpen(true);
    } catch (err) {
      console.error(err);
      showToast({ type: 'error', text: '文件解析失败：' + (err.message || '未知错误') });
    } finally {
      setImporting(false);
      e.target.value = '';
    }
  };

  const handleConfirmImport = () => {
    if (!previewData) return;
    onImportSuccess(previewData.validNames);
    showToast({
      type: 'success',
      text: `导入成功！共 ${previewData.validNames.length} 人${previewData.duplicates > 0 ? `（已去重 ${previewData.duplicates} 人）` : ''}`
    });
    setPreviewOpen(false);
    setPreviewData(null);
  };

  const handleCancelPreview = () => {
    setPreviewOpen(false);
    setPreviewData(null);
  };

  const handleRestoreDefault = () => {
    if (isActive) {
      showToast({ type: 'error', text: '抽奖已开始，无法恢复默认数据！' });
      return;
    }
    onRestoreDefault();
    showToast({ type: 'success', text: '已恢复默认演示数据' });
    setLastFileName('');
  };

  return (
    <>
      <div className="flex items-center gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isActive || importing}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/90 hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed text-gray-700 font-medium border border-gray-300 shadow-sm transition-all duration-200"
          title={isActive ? '抽奖已开始，无法导入' : '导入花名册（.xlsx/.xls/.csv）'}
        >
          <Upload size={16} />
          <span>{importing ? '解析中...' : '导入花名册'}</span>
        </button>
        <button
          onClick={handleRestoreDefault}
          disabled={isActive}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/90 hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed text-gray-700 font-medium border border-gray-300 shadow-sm transition-all duration-200"
          title={isActive ? '抽奖已开始，无法恢复' : '恢复默认演示数据'}
        >
          <RotateCcw size={16} />
          <span>恢复默认</span>
        </button>
        {lastFileName && !isActive && (
          <span className="text-xs text-white/70 ml-2">
            当前文件: {lastFileName}
          </span>
        )}
      </div>

      {previewOpen && previewData && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={handleCancelPreview}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[80vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b bg-gradient-to-r from-cny-red to-red-600">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Users size={20} />
                导入预览确认
              </h3>
              <p className="text-white/80 text-sm mt-1">文件: {previewData.name}</p>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto max-h-[50vh]">
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-blue-50 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-blue-600">{previewData.totalRows}</div>
                  <div className="text-xs text-gray-600">总行数</div>
                </div>
                <div className="bg-gray-50 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-gray-600">{previewData.emptyCount}</div>
                  <div className="text-xs text-gray-600">空行（已过滤）</div>
                </div>
                <div className="bg-green-50 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-green-600">{previewData.validNames.length}</div>
                  <div className="text-xs text-gray-600">有效姓名</div>
                </div>
              </div>

              {previewData.duplicates > 0 && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 flex items-start gap-2">
                  <AlertTriangle size={20} className="text-yellow-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-yellow-800">检测到 {previewData.duplicates} 个重名，已自动去重</div>
                    <div className="text-xs text-yellow-700 mt-1">保留首次出现的姓名</div>
                  </div>
                </div>
              )}

              <div>
                <div className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  <CheckCircle size={14} className="text-green-600" />
                  有效姓名（前 {Math.min(10, previewData.validNames.length)} 个预览）
                </div>
                <div className="bg-gray-50 rounded-lg p-3 max-h-40 overflow-y-auto">
                  <div className="flex flex-wrap gap-2">
                    {previewData.validNames.slice(0, 10).map((name, i) => (
                      <span key={i} className="px-2 py-1 bg-white rounded text-sm text-gray-700 border border-gray-200">
                        {name}
                      </span>
                    ))}
                    {previewData.validNames.length > 10 && (
                      <span className="px-2 py-1 text-sm text-gray-500">
                        ... +{previewData.validNames.length - 10} 人
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="text-xs text-gray-500 bg-gray-50 rounded p-3">
                <div>🎯 总中奖名额: {TOTAL_PRIZE_COUNT} 人（三等奖 3 + 二等奖 2 + 一等奖 1）</div>
                <div>✅ 有效人数 ≥ {TOTAL_PRIZE_COUNT}，满足抽奖条件</div>
              </div>
            </div>

            <div className="p-4 border-t bg-gray-50 flex gap-3 justify-end">
              <button
                onClick={handleCancelPreview}
                className="px-5 py-2 rounded-lg font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-100 transition-all flex items-center gap-1"
              >
                <XCircle size={16} />
                取消
              </button>
              <button
                onClick={handleConfirmImport}
                className="px-5 py-2 rounded-lg font-bold text-white bg-cny-red hover:bg-red-700 transition-all flex items-center gap-1 shadow-lg shadow-red-500/30"
              >
                <CheckCircle size={16} />
                确认导入
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

async function parseFile(file, isCSV) {
  const buffer = await file.arrayBuffer();
  const data = new Uint8Array(buffer);
  if (isCSV) {
    return parseCSV(data);
  } else {
    return parseExcel(data);
  }
}

function parseCSV(data) {
  const text = new TextDecoder('utf-8').decode(data);
  const result = Papa.parse(text, { skipEmptyLines: true });
  const rows = result.data;
  const names = [];
  for (const row of rows) {
    if (row.length >= 2 && row[1] !== undefined && row[1] !== null && String(row[1]).trim()) {
      names.push(String(row[1]).trim());
    }
  }
  return names;
}

function parseExcel(data) {
  const workbook = XLSX.read(data, { type: 'array' });
  const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(firstSheet, { header: 1, defval: '' });
  const names = [];
  for (const row of rows) {
    if (row.length >= 2 && row[1] !== undefined && row[1] !== null && String(row[1]).trim()) {
      names.push(String(row[1]).trim());
    }
  }
  return names;
}

function validateNames(names) {
  const seen = new Set();
  const validNames = [];
  let duplicates = 0;
  let emptyCount = 0;

  for (const name of names) {
    if (!name || !name.trim()) {
      emptyCount++;
      continue;
    }
    const trimmed = name.trim();
    if (seen.has(trimmed)) {
      duplicates++;
    } else {
      seen.add(trimmed);
      validNames.push(trimmed);
    }
  }
  return { validNames, duplicates, emptyCount };
}
