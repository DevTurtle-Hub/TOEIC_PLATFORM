import { useState } from 'react';
import { Plus, HelpCircle } from 'lucide-react';
import type { ExamGroup, ValidationError, SubQuestion, ExamDocument } from '../types';
import QuestionAccordion from '../common/QuestionAccordion';
import PassageEditor from '../common/PassageEditor';
import AnswerOptionEditor from '../common/AnswerOptionEditor';
import DifficultySelector from '../common/DifficultySelector';
import ExplanationEditor from '../common/ExplanationEditor';
import { toast } from 'sonner';

interface Part7ReadingEditorProps {
  groups: ExamGroup[];
  onAddGroup: () => void;
  onRemoveGroup: (gId: string) => void;
  onUpdateGroup: (gId: string, fields: Partial<ExamGroup>) => void;
  onMoveGroupUp: (gId: string) => void;
  onMoveGroupDown: (gId: string) => void;
  errors: ValidationError[];
}

export default function Part7ReadingEditor({
  groups,
  onAddGroup,
  onRemoveGroup,
  onUpdateGroup,
  onMoveGroupUp,
  onMoveGroupDown,
  errors
}: Part7ReadingEditorProps) {
  const [openId, setOpenId] = useState<string | null>(groups[0]?.id || null);

  const readingQuestionTypes = [
    { key: 'main_idea', label: 'Ý chính (Main idea)' },
    { key: 'purpose', label: 'Mục đích (Purpose)' },
    { key: 'detail', label: 'Chi tiết (Detail)' },
    { key: 'inference', label: 'Suy luận (Inference)' },
    { key: 'vocab_context', label: 'Từ vựng ngữ cảnh (Vocabulary in context)' },
    { key: 'reference', label: 'Tham chiếu (Reference)' },
    { key: 'sentence_insertion', label: 'Chèn câu (Sentence insertion)' },
    { key: 'cross_doc', label: 'Thông tin chéo (Cross-document)' },
    { key: 'other', label: 'Khác (Other)' }
  ];

  const handleSubQuestionFieldChange = (g: ExamGroup, qId: string, fields: Partial<SubQuestion>) => {
    const updatedQs = g.questions.map(q => q.id === qId ? { ...q, ...fields } : q);
    onUpdateGroup(g.id, { questions: updatedQs });
  };

  const handleOptionTextChange = (g: ExamGroup, qId: string, oIdx: number, val: string) => {
    const updatedQs = g.questions.map(q => {
      if (q.id === qId) {
        const newOpts = [...q.options];
        newOpts[oIdx] = { ...newOpts[oIdx], optionText: val };
        return { ...q, options: newOpts };
      }
      return q;
    });
    onUpdateGroup(g.id, { questions: updatedQs });
  };

  const handleCorrectSelect = (g: ExamGroup, qId: string, oIdx: number) => {
    const updatedQs = g.questions.map(q => {
      if (q.id === qId) {
        const newOpts = q.options.map((opt, idx) => ({
          ...opt,
          isCorrect: idx === oIdx
        }));
        return { ...q, options: newOpts };
      }
      return q;
    });
    onUpdateGroup(g.id, { questions: updatedQs });
  };

  const handleAddQuestionToGroup = (g: ExamGroup) => {
    const newQ: SubQuestion = {
      id: `q-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      content: '',
      difficulty: 'MEDIUM',
      explanation: '',
      questionType: 'detail',
      evidenceDocIndex: 0,
      options: [
        { optionText: '', isCorrect: true },
        { optionText: '', isCorrect: false },
        { optionText: '', isCorrect: false },
        { optionText: '', isCorrect: false }
      ]
    };
    onUpdateGroup(g.id, { questions: [...g.questions, newQ] });
    toast.success('Đã thêm câu hỏi đọc hiểu con!');
  };

  const handleRemoveQuestionFromGroup = (g: ExamGroup, qId: string) => {
    if (g.questions.length <= 1) {
      toast.error('Nhóm đọc hiểu phải có ít nhất 1 câu hỏi.');
      return;
    }
    const filtered = g.questions.filter(q => q.id !== qId);
    onUpdateGroup(g.id, { questions: filtered });
  };

  const handlePassageTypeChange = (g: ExamGroup, type: 'single' | 'double' | 'triple') => {
    const docsCount = type === 'single' ? 1 : type === 'double' ? 2 : 3;
    const currentDocs = g.documents || [];
    
    // Initialize or adjust documents list
    const newDocs: ExamDocument[] = [];
    for (let i = 0; i < docsCount; i++) {
      if (currentDocs[i]) {
        newDocs.push(currentDocs[i]);
      } else {
        newDocs.push({
          id: `doc-${Date.now()}-${i}`,
          docType: 'article',
          title: '',
          content: ''
        });
      }
    }
    onUpdateGroup(g.id, { 
      passageType: type === 'single' ? 'text' : undefined, // reset single specific properties
      documents: newDocs 
    });
    toast.success(`Đã chuyển đổi sang ${type === 'single' ? 'Đoạn đơn (Single)' : type === 'double' ? 'Đoạn đôi (Double)' : 'Đoạn ba (Triple)'}`);
  };

  const handleDocumentFieldChange = (g: ExamGroup, docIdx: number, fields: Partial<ExamDocument>) => {
    const currentDocs = g.documents ? [...g.documents] : [];
    if (!currentDocs[docIdx]) {
      currentDocs[docIdx] = { id: `doc-${Date.now()}-${docIdx}`, docType: 'article', content: '' };
    }
    currentDocs[docIdx] = { ...currentDocs[docIdx], ...fields };
    onUpdateGroup(g.id, { documents: currentDocs });
  };

  return (
    <div className="space-y-4">
      {/* List items */}
      <div className="space-y-3">
        {groups.map((g, gIdx) => {
          const docs = g.documents || [];
          const passageCountLabel = docs.length <= 1 ? "Đoạn đơn" : docs.length === 2 ? "Đoạn đôi" : "Đoạn ba";
          const correctAnswers = g.questions.map(q => {
            const idx = q.options.findIndex(o => o.isCorrect);
            return idx !== -1 ? String.fromCharCode(65 + idx) : '?';
          });
          
          const groupErrors = errors.filter(e => e.groupId === g.id);

          return (
            <QuestionAccordion
              key={g.id}
              id={g.id}
              index={gIdx + 1}
              title={`Bài đọc Part 7 #${gIdx + 1} (${passageCountLabel})`}
              snippet={docs[0]?.content ? `Văn bản: "${docs[0].content.slice(0, 50)}..."` : g.passageText ? `Văn bản: "${g.passageText.slice(0, 50)}..."` : "Chưa nhập nội dung bài đọc..."}
              questionsCount={g.questions.length}
              correctAnswers={correctAnswers}
              errorCount={groupErrors.length}
              isOpen={openId === g.id}
              onToggle={() => setOpenId(openId === g.id ? null : g.id)}
              onDelete={() => onRemoveGroup(g.id)}
              onMoveUp={() => onMoveGroupUp(g.id)}
              onMoveDown={() => onMoveGroupDown(g.id)}
              isFirst={gIdx === 0}
              isLast={gIdx === groups.length - 1}
            >
              {/* Part 7 Set Details */}
              <div className="space-y-5">
                
                {/* Passage Type Selector */}
                <div className="flex flex-wrap items-center gap-4 bg-indigo-50/30 border border-indigo-100 rounded-xl p-3.5 text-left">
                  <span className="text-[11px] font-bold text-indigo-900 uppercase tracking-wider">Cấu trúc bài đọc (Passage Type):</span>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { key: 'single', label: 'Đoạn đơn (Single)' },
                      { key: 'double', label: 'Đoạn đôi (Double)' },
                      { key: 'triple', label: 'Đoạn ba (Triple)' }
                    ].map(p => {
                      const isActive = (p.key === 'single' && docs.length <= 1) ||
                                     (p.key === 'double' && docs.length === 2) ||
                                     (p.key === 'triple' && docs.length === 3);
                      return (
                        <button
                          key={p.key}
                          type="button"
                          onClick={() => handlePassageTypeChange(g, p.key as any)}
                          className={`px-3 py-1 rounded-lg border text-[11.5px] font-semibold transition active:scale-95 cursor-pointer ${
                            isActive 
                              ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm' 
                              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {p.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Main Content Area */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  
                  {/* Left Column: Passage Editors Stack */}
                  <div className="lg:col-span-5 space-y-4">
                    {docs.length <= 1 ? (
                      // Handle Single Passage compatibility (using g.passageText or docs[0])
                      <PassageEditor
                        docType={docs[0]?.docType || 'article'}
                        title={docs[0]?.title || ''}
                        content={docs[0]?.content || g.passageText || ''}
                        passageType={g.passageType}
                        imageUrl={g.imageUrl}
                        imageFileName={g.imageFileName}
                        onFieldChange={(fields) => {
                          // update both structures for compatibility
                          if (fields.content !== undefined) {
                            onUpdateGroup(g.id, { passageText: fields.content });
                          }
                          if (fields.passageType !== undefined) {
                            onUpdateGroup(g.id, { passageType: fields.passageType });
                          }
                          if (fields.imageUrl !== undefined) {
                            onUpdateGroup(g.id, { imageUrl: fields.imageUrl, imageFileName: fields.imageFileName });
                          }
                          handleDocumentFieldChange(g, 0, fields as any);
                        }}
                        showPassageTypeSelector={true}
                      />
                    ) : (
                      // Handle Double/Triple Passages
                      docs.map((doc, dIdx) => (
                        <PassageEditor
                          key={doc.id || dIdx}
                          docIndex={dIdx}
                          docType={doc.docType}
                          title={doc.title}
                          content={doc.content}
                          onFieldChange={(fields) => handleDocumentFieldChange(g, dIdx, fields as any)}
                          showPassageTypeSelector={false}
                        />
                      ))
                    )}
                  </div>

                  {/* Right Column: Questions Editor */}
                  <div className="lg:col-span-7 space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <span className="text-[11.5px] font-bold text-slate-800 uppercase flex items-center gap-1.5">
                        <HelpCircle className="w-4 h-4 text-indigo-500" />
                        Danh sách câu hỏi con ({g.questions.length} câu)
                      </span>
                      <button
                        type="button"
                        onClick={() => handleAddQuestionToGroup(g)}
                        className="px-2.5 py-1 text-[10.5px] font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition active:scale-95 cursor-pointer shadow-sm"
                      >
                        + Thêm câu hỏi đọc hiểu
                      </button>
                    </div>

                    <div className="space-y-4">
                      {g.questions.map((q, qIdx) => {
                        const qError = errors.find(e => e.groupId === g.id && e.questionId === q.id);

                        return (
                          <div key={q.id} className="relative bg-slate-50/20 border border-slate-200 rounded-xl p-4 space-y-3.5 text-left">
                            
                            {/* Remove button */}
                            {g.questions.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleRemoveQuestionFromGroup(g, q.id)}
                                className="absolute top-3 right-3 text-rose-500 hover:text-rose-700 text-[10.5px] font-medium hover:bg-rose-50 px-2 py-0.5 rounded border border-transparent hover:border-rose-100 transition"
                              >
                                Xóa câu hỏi
                              </button>
                            )}

                            {/* Question Header */}
                            <div className="flex items-center gap-2">
                              <span className="w-5 h-5 rounded-full bg-slate-700 text-white font-mono text-[10.5px] flex items-center justify-center font-bold">
                                {qIdx + 1}
                              </span>
                              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                                Nội dung câu hỏi #{qIdx + 1} <span className="text-rose-500">*</span>
                              </label>
                            </div>

                            <input
                              type="text"
                              value={q.content}
                              onChange={(e) => handleSubQuestionFieldChange(g, q.id, { content: e.target.value })}
                              placeholder="VD: According to the advertisement, what is true about the product?"
                              className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-[12px] text-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
                            />

                            {/* Options Editor */}
                            <AnswerOptionEditor
                              options={q.options}
                              onOptionTextChange={(oIdx, val) => handleOptionTextChange(g, q.id, oIdx, val)}
                              onCorrectSelect={(oIdx) => handleCorrectSelect(g, q.id, oIdx)}
                            />

                            {/* Question Metadata: Type, Evidence Source */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-slate-50/50 border border-slate-100 rounded-xl p-3 text-[11.5px] text-slate-700">
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                                  Thể loại câu hỏi đọc hiểu
                                </label>
                                <select
                                  value={q.questionType || 'detail'}
                                  onChange={(e) => handleSubQuestionFieldChange(g, q.id, { questionType: e.target.value })}
                                  className="w-full bg-white border border-slate-200 rounded px-2.5 py-1 text-[11px] outline-none cursor-pointer"
                                >
                                  {readingQuestionTypes.map(t => (
                                    <option key={t.key} value={t.key}>{t.label}</option>
                                  ))}
                                </select>
                              </div>

                              {docs.length > 1 && (
                                <div className="space-y-1">
                                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                                    Nguồn tài liệu chứa đáp án
                                  </label>
                                  <select
                                    value={q.evidenceDocIndex !== undefined ? q.evidenceDocIndex : 0}
                                    onChange={(e) => handleSubQuestionFieldChange(g, q.id, { evidenceDocIndex: Number(e.target.value) })}
                                    className="w-full bg-white border border-slate-200 rounded px-2.5 py-1 text-[11px] outline-none cursor-pointer"
                                  >
                                    {docs.map((doc, docIdx) => (
                                      <option key={docIdx} value={docIdx}>Tài liệu #{docIdx + 1} ({doc.docType})</option>
                                    ))}
                                    <option value={-1}>Nhiều tài liệu chéo (Multiple docs)</option>
                                  </select>
                                </div>
                              )}

                              <div className="space-y-1 md:col-span-2">
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                                  Đoạn văn trích dẫn làm bằng chứng (Evidence)
                                </label>
                                <input
                                  type="text"
                                  value={q.grammarTag || ''} // borrow grammarTag for evidence
                                  onChange={(e) => handleSubQuestionFieldChange(g, q.id, { grammarTag: e.target.value })}
                                  placeholder="VD: Paragraph 2, line 3: 'We are pleased to offer...'"
                                  className="w-full bg-white border border-slate-200 rounded px-2.5 py-1 text-[11px]"
                                />
                              </div>
                            </div>

                            {/* Details */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                              <DifficultySelector
                                value={q.difficulty}
                                onChange={(val) => handleSubQuestionFieldChange(g, q.id, { difficulty: val })}
                              />

                              <ExplanationEditor
                                value={q.explanation || ''}
                                onChange={(val) => handleSubQuestionFieldChange(g, q.id, { explanation: val })}
                              />
                            </div>

                            {qError && (
                              <div className="bg-rose-50 border border-rose-100 rounded-lg px-3 py-1.5 text-[11px] text-rose-700 font-medium animate-fadeIn">
                                ⚠️ {qError.message}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>

              </div>
            </QuestionAccordion>
          );
        })}
      </div>

      {groups.length === 0 && (
        <div className="text-center py-8 bg-white border border-slate-200 rounded-2xl text-[12.5px] italic text-slate-400">
          Chưa soạn bài đọc hiểu Part 7 nào. Nhấn "+ Thêm bài đọc" để bắt đầu.
        </div>
      )}

      {/* Add group button */}
      <button
        type="button"
        onClick={() => {
          onAddGroup();
          // Timeout to wait for parent state update and focus
          setTimeout(() => {
            if (groups.length > 0) {
              setOpenId(groups[groups.length - 1].id);
            }
          }, 50);
        }}
        className="w-full py-3 bg-white border border-dashed border-indigo-200 hover:border-indigo-500 rounded-xl text-[12px] font-bold text-indigo-600 hover:bg-indigo-50/5 flex items-center justify-center gap-1.5 transition cursor-pointer select-none"
      >
        <Plus className="w-4 h-4" />
        Thêm bài đọc hiểu (Part 7)
      </button>
    </div>
  );
}
