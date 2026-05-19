import { useState, useRef, useCallback } from 'react';
import * as XLSX from 'xlsx';
import { X, Upload, AlertCircle, CheckCircle } from 'lucide-react';
import { createPortal } from 'react-dom';

export const ImportModal = ({ isOpen, onClose, onImport, minCount }) => {
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [allNames, setAllNames] = useState([]);
  const [preview, setPreview] = useState([]);
  const [errors, setErrors] = useState([]);
  const [warnings, setWarnings] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef(null);

  const resetState = useCallback(() => {
    setFile(null);
    setAllNames([]);
    setPreview([]);
    setErrors([]);
    setWarnings([]);
    setIsProcessing(false);
  }, []);

  const handleClose = () => {
    resetState();
    onClose();
  };

  const parseFile = useCallback(async (file) => {
    setIsProcessing(true);
    setErrors([]);
    setWarnings([]);

    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data, { type: 'array' });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(firstSheet, { header: 1, defval: '' });

      if (!Array.isArray(jsonData) || jsonData.length === 0) {
        setErrors(['文件内容为空']);
        setIsProcessing(false);
        return;
      }

      const names = [];
      const nameSet = new Set();
      const duplicates = [];
      let emptyRows = 0;

      jsonData.forEach((row, index) => {
        if (!Array.isArray(row) || row.length < 2) {
          emptyRows++;
          return;
        }

        const name = String(row[1]).trim();

        if (!name) {
          emptyRows++;
          return;
        }

        if (nameSet.has(name)) {
          duplicates.push({ name, row: index + 1 });
        } else {
          nameSet.add(name);
          names.push(name);
        }
      });

      if (duplicates.length > 0) {
        setWarnings([`发现 ${duplicates.length} 个重名：${duplicates.map(d => d.name).join('、')}，已自动去重`]);
      }

      if (emptyRows > 0) {
        setWarnings(prev => [...prev, `已过滤 ${emptyRows} 行空数据`]);
      }

      if (names.length === 0) {
        setErrors(['未提取到有效姓名数据，请检查文件第2列']);
        setIsProcessing(false);
        return;
      }

      if (names.length < minCount) {
        setErrors([`有效人数 ${names.length} 人，少于总中奖名额 ${minCount} 人`]);
        setIsProcessing(false);
        return;
      }

      setAllNames(names);
      setPreview(names.slice(0, 20));
      setFile(file);
    } catch (err) {
      console.error('Parse error:', err);
      setErrors(['文件解析失败，请确保文件格式正确']);
    } finally {
      setIsProcessing(false);
    }
  }, [minCount]);

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      parseFile(selectedFile);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      parseFile(droppedFile);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleConfirm = () => {
    if (file && allNames.length > 0) {
      onImport(allNames, file.name);
      handleClose();
    }
  };

  if (!isOpen) return null;

  const totalPrizeCount = minCount;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={handleClose} />

      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-800">导入花名册</h2>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-6">
          {errors.length > 0 && (
            <div className="mb-4 p-4 bg-red-50 rounded-lg border border-red-200">
              {errors.map((err, i) => (
                <div key={i} className="flex items-center gap-2 text-red-600 text-sm">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{err}</span>
                </div>
              ))}
            </div>
          )}

          {warnings.length > 0 && (
            <div className="mb-4 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
              {warnings.map((warn, i) => (
                <div key={i} className="flex items-center gap-2 text-yellow-700 text-sm">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{warn}</span>
                </div>
              ))}
            </div>
          )}

          {!file ? (
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all duration-200 ${
                isDragging
                  ? 'border-cny-gold bg-cny-gold/5'
                  : 'border-gray-300 hover:border-cny-gold hover:bg-gray-50'
              }`}
            >
              <Upload className={`w-12 h-12 mx-auto mb-4 ${isDragging ? 'text-cny-gold' : 'text-gray-400'}`} />
              <p className="text-gray-600 font-medium mb-2">点击或拖拽文件到此处</p>
              <p className="text-gray-400 text-sm">支持 .xlsx / .xls / .csv 格式</p>
              <p className="text-gray-400 text-sm mt-1">将自动读取第2列作为抽奖姓名</p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>
          ) : (
            <div>
              <div className="flex items-center gap-3 mb-4 p-3 bg-green-50 rounded-lg border border-green-200">
                <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-green-700 font-medium truncate">{file.name}</p>
                  <p className="text-green-600 text-sm">
                    成功提取 {allNames.length} 个姓名
                    {allNames.length >= totalPrizeCount && (
                      <span className="text-green-500">（满足最少 {totalPrizeCount} 人要求）</span>
                    )}
                  </p>
                </div>
                <button
                  onClick={resetState}
                  className="text-gray-400 hover:text-gray-600 text-sm"
                >
                  重新选择
                </button>
              </div>

              <div className="mb-4">
                <p className="text-sm text-gray-500 mb-2">姓名预览（最多显示20个）：</p>
                <div className="max-h-48 overflow-y-auto p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex flex-wrap gap-2">
                    {preview.map((name, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 bg-white rounded-full text-sm text-gray-700 border border-gray-200 shadow-sm"
                      >
                        {name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={resetState}
                  className="flex-1 px-4 py-3 rounded-xl font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={handleConfirm}
                  className="flex-1 px-4 py-3 rounded-xl font-medium text-cny-red bg-cny-gold hover:bg-yellow-300 transition-colors"
                >
                  确认导入
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
