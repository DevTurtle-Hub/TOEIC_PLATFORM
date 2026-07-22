import { useState } from 'react';
import { X, Download, Check, AlertTriangle, FileSpreadsheet } from 'lucide-react';
import { toast } from 'sonner';
import type { ExamGroup, SubQuestion } from './types';

interface ImportQuestionsDialogProps {
  partNum: number;
  isOpen: boolean;
  onClose: () => void;
  onImportConfirm: (importedGroups: ExamGroup[]) => void;
}

export default function ImportQuestionsDialog({
  partNum,
  isOpen,
  onClose,
  onImportConfirm
}: ImportQuestionsDialogProps) {
  const [step, setStep] = useState<number>(1);
  const [pastedData, setPastedData] = useState<string>('');
  const [parsedRows, setParsedRows] = useState<any[]>([]);

  if (!isOpen) return null;

  // Derive template headers
  const getTemplateHeaders = (): string[] => {
    switch (partNum) {
      case 1:
        return ['image_filename', 'audio_filename', 'option_a_transcript', 'option_b_transcript', 'option_c_transcript', 'option_d_transcript', 'correct_answer', 'explanation', 'difficulty'];
      case 2:
        return ['audio_filename', 'question_text', 'option_a_transcript', 'option_b_transcript', 'option_c_transcript', 'correct_answer', 'explanation', 'difficulty'];
      case 3:
      case 4:
        return ['group_code', 'audio_filename', 'transcript', 'question_text', 'option_a', 'option_b', 'option_c', 'option_d', 'correct_answer', 'explanation', 'difficulty'];
      case 5:
        return ['question_text', 'option_a', 'option_b', 'option_c', 'option_d', 'correct_answer', 'explanation', 'difficulty', 'knowledge_type', 'grammar_tag'];
      case 6:
        return ['group_code', 'passage_text', 'question_type', 'option_a', 'option_b', 'option_c', 'option_d', 'correct_answer', 'explanation', 'difficulty'];
      case 7:
        return ['group_code', 'passage_type', 'passage_text', 'question_text', 'option_a', 'option_b', 'option_c', 'option_d', 'correct_answer', 'explanation', 'difficulty', 'question_type'];
      default:
        return ['question_text', 'option_a', 'option_b', 'option_c', 'option_d', 'correct_answer'];
    }
  };

  const headers = getTemplateHeaders();

  // Helper mock template row generator
  const getMockTemplateRow = (): string => {
    switch (partNum) {
      case 1:
        return 'photo_01.jpg,audio_01.mp3,A man is sitting at a desk.,A man is writing on a whiteboard.,A man is drinking from a cup.,A man is typing on a computer.,A,The photo shows a man working at his PC.,MEDIUM';
      case 2:
        return 'audio_q1.mp3,Where is the meeting room?,On the second floor.,At 3:00 PM.,Yes I met him.,A,On the second floor answers Where.,EASY';
      case 3:
        return 'c_set1,conversation_01.mp3,"Speaker A: When will the report be done?\\nSpeaker B: It should be ready by noon.","What are the speakers discussing?,The budget report,The marketing campaign,The office schedule,The new employee,A,The speaker asks when the report will be done.,EASY';
      case 5:
        return 'The manager will ____ the final proposal tomorrow.,review,reviews,reviewed,reviewing,A,After modal verb will we use bare infinitive.,EASY,grammar,verb_tense';
      case 6:
        return 'p6_set1,"We are writing to announce that [1] will receive a free upgrade...","word_phrase","all customers","some customers","no customers","few customers","A","Fits the context of the announcement.",MEDIUM';
      case 7:
        return 'r7_set1,single,"Dear members\\nWe are pleased to invite you to our annual seminar...","What is the main purpose of the letter?,To invite members to a seminar,To announce a new product,To request membership fees,To register a copyright,A,The opening sentence says We are pleased to invite you...,EASY,purpose';
      default:
        return 'Question text,A,B,C,D,A';
    }
  };

  // Mock template file download
  const handleDownloadTemplate = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(',') + '\n'
      + getMockTemplateRow();
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `toeic_part${partNum}_template.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Đã tải xuống file mẫu thành công!');
  };

  // CSV/Tab paste parser
  const handleParseData = () => {
    if (!pastedData.trim()) {
      toast.error('Vui lòng dán dữ liệu CSV hoặc Tab-separated từ bảng tính.');
      return;
    }

    const lines = pastedData.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    const newRows: any[] = [];

    // Parse each line (naive split by comma or tab)
    lines.forEach((line, index) => {
      // Skip header row if it contains headers
      if (index === 0 && (line.toLowerCase().includes('question') || line.toLowerCase().includes('audio') || line.toLowerCase().includes('option'))) {
        return;
      }

      // RegEx parser for quotes in CSV
      const regex = /(".*?"|[^",\t]+)(?=\s*[,|\t]\s*|\s*$)/g;
      const matches = (line.match(regex) || []).map(m => m.replace(/^"|"$/g, '').trim());

      // If matches length is less than template headers, pad it
      const rowData: Record<string, string> = {};
      headers.forEach((h, hIdx) => {
        rowData[h] = matches[hIdx] || '';
      });

      // Simple validation for each row
      const errorsList: string[] = [];
      
      // Part specific validation rules
      if (partNum === 1) {
        if (!rowData['image_filename']) errorsList.push('Thiếu hình ảnh');
        if (!rowData['audio_filename']) errorsList.push('Thiếu audio');
      } else if (partNum === 2) {
        if (!rowData['audio_filename']) errorsList.push('Thiếu audio');
        if (!rowData['question_text']) errorsList.push('Thiếu transcript câu hỏi');
      } else if ([3, 4].includes(partNum)) {
        if (!rowData['group_code']) errorsList.push('Thiếu mã nhóm (group_code)');
        if (!rowData['transcript']) errorsList.push('Thiếu transcript');
        if (!rowData['question_text']) errorsList.push('Thiếu câu hỏi');
      } else if (partNum === 5) {
        if (!rowData['question_text']) errorsList.push('Thiếu câu hỏi');
      }

      // Validate A-D choices and correct choice
      const correctAns = rowData['correct_answer'] || '';
      if (!['A', 'B', 'C', 'D'].includes(correctAns.toUpperCase())) {
        errorsList.push('Đáp án đúng phải là A, B, C, hoặc D');
      }

      newRows.push({
        id: `row-${Date.now()}-${index}`,
        data: rowData,
        errors: errorsList,
        isValid: errorsList.length === 0
      });
    });

    setParsedRows(newRows);
    setStep(2); // Go to Preview & Edit step
  };

  const handleRowDataChange = (rowId: string, headerKey: string, val: string) => {
    setParsedRows(prev => prev.map(row => {
      if (row.id === rowId) {
        const newData = { ...row.data, [headerKey]: val };
        
        // Re-validate row
        const errorsList: string[] = [];
        if (partNum === 1) {
          if (!newData['image_filename']) errorsList.push('Thiếu hình ảnh');
          if (!newData['audio_filename']) errorsList.push('Thiếu audio');
        } else if (partNum === 2) {
          if (!newData['audio_filename']) errorsList.push('Thiếu audio');
          if (!newData['question_text']) errorsList.push('Thiếu transcript câu hỏi');
        } else if ([3, 4].includes(partNum)) {
          if (!newData['group_code']) errorsList.push('Thiếu mã nhóm (group_code)');
          if (!newData['transcript']) errorsList.push('Thiếu transcript');
          if (!newData['question_text']) errorsList.push('Thiếu câu hỏi');
        }
        
        const correctAns = newData['correct_answer'] || '';
        if (!['A', 'B', 'C', 'D'].includes(correctAns.toUpperCase())) {
          errorsList.push('Đáp án đúng phải là A, B, C, hoặc D');
        }

        return {
          ...row,
          data: newData,
          errors: errorsList,
          isValid: errorsList.length === 0
        };
      }
      return row;
    }));
  };

  // Convert parsed rows into hierarchical ExamGroups
  const handleImportConfirm = () => {
    const validRows = parsedRows.filter(r => r.isValid);
    if (validRows.length === 0) {
      toast.error('Không có dòng dữ liệu hợp lệ nào để import.');
      return;
    }

    const importedGroups: ExamGroup[] = [];

    // Grouping logic for sets (Part 3, 4, 6, 7) vs single questions (Part 1, 2, 5)
    const isSingleMode = [1, 2, 5].includes(partNum);

    if (isSingleMode) {
      validRows.forEach((row, idx) => {
        const d = row.data;
        const optionsCount = partNum === 2 ? 3 : 4;
        
        const correctLetter = (d['correct_answer'] || 'A').toUpperCase();
        const correctIdx = correctLetter.charCodeAt(0) - 65; // A=0, B=1...
        
        const optionsList = Array.from({ length: optionsCount }).map((_, oIdx) => {
          const optLetter = String.fromCharCode(65 + oIdx).toLowerCase();
          const key = partNum === 2 ? `option_${optLetter}_transcript` : `option_${optLetter}`;
          return {
            optionText: d[key] || d[`option_${optLetter}_transcript`] || d[`option_${optLetter}`] || `Phương án ${optLetter.toUpperCase()}`,
            isCorrect: oIdx === correctIdx
          };
        });

        const newSubQuestion: SubQuestion = {
          id: `q-import-${Date.now()}-${idx}`,
          content: d['question_text'] || '',
          difficulty: (d['difficulty'] || 'MEDIUM').toUpperCase() as any,
          explanation: d['explanation'] || '',
          options: optionsList,
          knowledgeType: d['knowledge_type'] || undefined,
          grammarTag: d['grammar_tag'] || undefined
        };

        const imgUrl = d['image_url'] || d['imageUrl'] || '';
        const audUrl = d['audio_url'] || d['audioUrl'] || '';

        importedGroups.push({
          id: `g-import-${Date.now()}-${idx}`,
          toeicPart: partNum,
          imageUrl: imgUrl || undefined,
          imageFileName: d['image_filename'] || undefined,
          audioUrl: audUrl || undefined,
          audioFileName: d['audio_filename'] || undefined,
          questions: [newSubQuestion]
        });
      });
    } else {
      // Group sets by group_code
      const groupsMap = new Map<string, any[]>();
      validRows.forEach(row => {
        const code = row.data['group_code'] || `set-${Date.now()}`;
        if (!groupsMap.has(code)) {
          groupsMap.set(code, []);
        }
        groupsMap.get(code)!.push(row.data);
      });

      groupsMap.forEach((rowsList, code) => {
        const firstRow = rowsList[0];
        const subQuestions: SubQuestion[] = rowsList.map((d, idx) => {
          const correctLetter = (d['correct_answer'] || 'A').toUpperCase();
          const correctIdx = correctLetter.charCodeAt(0) - 65;

          const optionsList = Array.from({ length: 4 }).map((_, oIdx) => {
            const optLetter = String.fromCharCode(65 + oIdx).toLowerCase();
            return {
              optionText: d[`option_${optLetter}`] || `Phương án ${optLetter.toUpperCase()}`,
              isCorrect: oIdx === correctIdx
            };
          });

          return {
            id: `q-import-sub-${Date.now()}-${code}-${idx}`,
            content: d['question_text'] || '',
            difficulty: (d['difficulty'] || 'MEDIUM').toUpperCase() as any,
            explanation: d['explanation'] || '',
            questionType: d['question_type'] || undefined,
            options: optionsList
          };
        });

        // For Part 7 passage types:
        let docs = undefined;
        if (partNum === 7) {
          const type = firstRow['passage_type'] || 'single';
          const docsCount = type === 'single' ? 1 : type === 'double' ? 2 : 3;
          docs = Array.from({ length: docsCount }).map((_, dIdx) => ({
            id: `doc-import-${Date.now()}-${code}-${dIdx}`,
            docType: 'article',
            content: firstRow['passage_text'] || 'Nội dung tài liệu đọc hiểu...'
          }));
        }

        const groupAudioUrl = firstRow['audio_url'] || firstRow['audioUrl'] || '';
        const groupImageUrl = firstRow['image_url'] || firstRow['imageUrl'] || '';

        importedGroups.push({
          id: `g-import-group-${Date.now()}-${code}`,
          toeicPart: partNum,
          groupCode: code,
          audioUrl: groupAudioUrl || undefined,
          audioFileName: firstRow['audio_filename'] || undefined,
          imageUrl: groupImageUrl || undefined,
          imageFileName: firstRow['image_filename'] || undefined,
          passageText: partNum === 6 ? firstRow['passage_text'] : ([3, 4].includes(partNum) ? firstRow['transcript'] : undefined),
          talkType: partNum === 4 ? firstRow['talk_type'] : undefined,
          documents: docs,
          questions: subQuestions
        });
      });
    }

    onImportConfirm(importedGroups);
    toast.success(`Đã nhập thành công ${validRows.length} câu hỏi vào Part ${partNum}!`);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-4xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden text-left animate-scaleUp">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between shrink-0">
          <div>
            <span className="text-[10px] font-black uppercase text-indigo-600 tracking-wider">
              Hệ thống nhập dữ liệu tự động
            </span>
            <h4 className="text-[14px] font-black text-slate-800 mt-0.5">
              Import Câu hỏi TOEIC Part {partNum}
            </h4>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 flex items-center justify-center cursor-pointer transition active:scale-95"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Steps navigation header */}
        <div className="px-6 py-2 border-b border-slate-100 bg-indigo-50/15 flex items-center gap-4 text-[11.5px] font-bold text-slate-500 shrink-0">
          <span className={`${step === 1 ? 'text-indigo-600 font-extrabold' : 'text-slate-400'}`}>Bước 1: Tải lên dữ liệu</span>
          <span className="text-slate-300">/</span>
          <span className={`${step === 2 ? 'text-indigo-600 font-extrabold' : 'text-slate-400'}`}>Bước 2: Preview & Sửa lỗi</span>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-grow bg-slate-50/20">
          
          {/* STEP 1: Paste CSV or Spreadsheet */}
          {step === 1 && (
            <div className="space-y-5">
              
              {/* Info grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                {/* Instruction */}
                <div className="md:col-span-2 space-y-2 bg-slate-50 border border-slate-200/60 rounded-xl p-4 text-left">
                  <h6 className="text-[11.5px] font-bold text-slate-800 flex items-center gap-1.5">
                    <FileSpreadsheet className="w-4 h-4 text-indigo-600" />
                    Hướng dẫn chuẩn bị dữ liệu
                  </h6>
                  <p className="text-[11px] text-slate-500 leading-normal">
                    1. File tải lên cần chứa các cột đúng theo thứ tự và tên gọi cột mẫu.<br/>
                    2. Nếu sử dụng chức năng Paste, bạn hãy copy trực tiếp toàn bộ các ô từ Google Sheets/Excel bao gồm cả hàng tiêu đề rồi dán vào khung văn bản.<br/>
                    3. Đối với các câu hỏi nhóm (Part 3, 4, 6, 7), các câu hỏi có cùng mã <code className="text-indigo-600 font-bold">group_code</code> sẽ tự động gộp chung thành một nhóm đề.
                  </p>
                </div>

                {/* Template download action */}
                <div className="bg-indigo-50/40 border border-indigo-100 rounded-xl p-4 text-center flex flex-col items-center justify-center gap-2">
                  <Download className="w-6 h-6 text-indigo-600" />
                  <div>
                    <h6 className="text-[11.5px] font-bold text-indigo-900">File CSV Mẫu</h6>
                    <p className="text-[9.5px] text-indigo-700/70 mt-0.5">Mẫu chuẩn hóa cho Part {partNum}</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleDownloadTemplate}
                    className="mt-1 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[10.5px] font-bold transition active:scale-95 cursor-pointer shadow-sm flex items-center gap-1"
                  >
                    Tải file mẫu
                  </button>
                </div>
              </div>

              {/* Paste box Area */}
              <div className="space-y-1.5 text-left">
                <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block">
                  Dán nội dung bảng tính Excel / CSV tại đây
                </label>
                <textarea
                  value={pastedData}
                  onChange={(e) => setPastedData(e.target.value)}
                  placeholder={`Dán các hàng dữ liệu tại đây...\nVí dụ:\n${headers.join(',')}\n${getMockTemplateRow()}`}
                  rows={8}
                  className="w-full bg-white border border-slate-200 rounded-xl p-3 text-slate-700 font-mono text-[10.5px] focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none placeholder-slate-400 min-h-[160px] leading-relaxed"
                />
              </div>

            </div>
          )}

          {/* STEP 2: Preview grid and inline error correction */}
          {step === 2 && (
            <div className="space-y-4">
              
              {/* Parse stats */}
              <div className="flex items-center gap-4 bg-slate-50 border border-slate-200/60 rounded-xl px-4 py-3 text-[11.5px] font-bold">
                <span className="text-slate-700">Tổng cộng: {parsedRows.length} dòng dữ liệu</span>
                <span className="text-slate-300">|</span>
                <span className="text-emerald-700 flex items-center gap-1">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                  Hợp lệ: {parsedRows.filter(r => r.isValid).length} dòng
                </span>
                <span className="text-slate-300">|</span>
                <span className="text-rose-700 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Lỗi: {parsedRows.filter(r => !r.isValid).length} dòng
                </span>
              </div>

              {/* Data Editor Table Grid */}
              <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm">
                <div className="overflow-x-auto w-full max-h-[45vh] text-[11px]">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-left">
                        <th className="px-3 py-2 border-r border-slate-250 w-24 shrink-0">Trạng thái</th>
                        {headers.map(h => (
                          <th key={h} className="px-3 py-2 border-r border-slate-250 min-w-[150px]">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {parsedRows.map((row) => {
                        const isValid = row.isValid;
                        return (
                          <tr key={row.id} className={isValid ? 'hover:bg-slate-50/40' : 'bg-rose-50/20 hover:bg-rose-50/40'}>
                            {/* Status and Error description */}
                            <td className="px-3 py-2 border-r border-slate-150 font-bold text-left shrink-0">
                              {isValid ? (
                                <span className="text-emerald-700 flex items-center gap-0.5">
                                  <Check className="w-3 h-3 stroke-[3]" /> Hợp lệ
                                </span>
                              ) : (
                                <span className="text-rose-700 flex flex-col gap-0.5" title={row.errors.join(', ')}>
                                  <span className="flex items-center gap-0.5"><AlertTriangle className="w-3 h-3 shrink-0" /> Lỗi</span>
                                  <span className="text-[8.5px] font-medium text-rose-500 truncate max-w-[80px] leading-none">{row.errors[0]}</span>
                                </span>
                              )}
                            </td>
                            {/* Inline inputs for each column cells */}
                            {headers.map(h => (
                              <td key={h} className="px-2 py-1.5 border-r border-slate-150">
                                <input
                                  type="text"
                                  value={row.data[h]}
                                  onChange={(e) => handleRowDataChange(row.id, h, e.target.value)}
                                  className={`w-full bg-transparent border-b border-transparent focus:border-indigo-400 outline-none font-medium text-slate-800 ${
                                    !isValid && !row.data[h] ? 'bg-rose-100/30' : ''
                                  }`}
                                />
                              </td>
                            ))}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="text-left text-[10px] text-slate-400 italic leading-tight">
                👉 Nhấp đúp chuột hoặc click vào các ô lưới ở trên để sửa trực tiếp lỗi nội dung mà không cần tải lại file. Hệ thống sẽ tự động Re-validate dòng.
              </div>

            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between shrink-0">
          {step === 2 && (
            <button
              type="button"
              onClick={() => setStep(1)}
              className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-slate-700 rounded-xl text-[12px] font-semibold transition active:scale-95 cursor-pointer"
            >
              Quay lại Bước 1
            </button>
          )}

          <div className="flex gap-2.5 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-500 rounded-xl text-[12px] font-semibold transition active:scale-95 cursor-pointer"
            >
              Hủy bỏ
            </button>
            
            {step === 1 ? (
              <button
                type="button"
                onClick={handleParseData}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-[12px] font-bold transition active:scale-95 cursor-pointer shadow-md shadow-indigo-600/10"
              >
                Tiếp tục & Preview
              </button>
            ) : (
              <button
                type="button"
                onClick={handleImportConfirm}
                className="px-5.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-[12px] font-bold transition active:scale-[0.97] cursor-pointer shadow-md shadow-indigo-600/10"
              >
                Nhập ({parsedRows.filter(r => r.isValid).length} câu hợp lệ)
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
