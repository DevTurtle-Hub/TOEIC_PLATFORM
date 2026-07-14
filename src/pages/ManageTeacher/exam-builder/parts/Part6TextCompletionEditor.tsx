import { useState } from 'react';
import { Plus, HelpCircle } from 'lucide-react';
import type { ExamGroup, ValidationError, SubQuestion } from '../types';
import QuestionAccordion from '../common/QuestionAccordion';
import PassageEditor from '../common/PassageEditor';
import AnswerOptionEditor from '../common/AnswerOptionEditor';
import DifficultySelector from '../common/DifficultySelector';
import ExplanationEditor from '../common/ExplanationEditor';
import { toast } from 'sonner';

interface Part6TextCompletionEditorProps {
  groups: ExamGroup[];
  onAddGroup: () => void;
  onRemoveGroup: (gId: string) => void;
  onUpdateGroup: (gId: string, fields: Partial<ExamGroup>) => void;
  onMoveGroupUp: (gId: string) => void;
  onMoveGroupDown: (gId: string) => void;
  errors: ValidationError[];
}

export default function Part6TextCompletionEditor({
  groups,
  onAddGroup,
  onRemoveGroup,
  onUpdateGroup,
  onMoveGroupUp,
  onMoveGroupDown,
  errors
}: Part6TextCompletionEditorProps) {
  const [openId, setOpenId] = useState<string | null>(groups[0]?.id || null);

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
      questionType: 'word_phrase', // 'word_phrase' or 'sentence'
      options: [
        { optionText: '', isCorrect: true },
        { optionText: '', isCorrect: false },
        { optionText: '', isCorrect: false },
        { optionText: '', isCorrect: false }
      ]
    };
    onUpdateGroup(g.id, { questions: [...g.questions, newQ] });
    toast.success('Đã thêm ô trống thành công!');
  };

  const handleRemoveQuestionFromGroup = (g: ExamGroup, qId: string) => {
    if (g.questions.length <= 1) {
      toast.error('Nhóm đoạn văn phải có ít nhất 1 câu hỏi.');
      return;
    }
    const filtered = g.questions.filter(q => q.id !== qId);
    onUpdateGroup(g.id, { questions: filtered });
  };

  return (
    <div className="space-y-4">
      {/* List items */}
      <div className="space-y-3">
        {groups.map((g, gIdx) => {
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
              title={`Đoạn văn điền từ Part 6 #${gIdx + 1}`}
              snippet={g.passageText ? `Passage: "${g.passageText.slice(0, 55)}..."` : "Chưa nhập nội dung đoạn văn..."}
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
              {/* Part 6 Editor Content */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                
                {/* Left Area: Passage editor */}
                <div className="lg:col-span-5">
                  <PassageEditor
                    docType={g.passageType === 'image' ? 'other' : 'email'} // temporary mapping
                    content={g.passageText || ''}
                    onFieldChange={(fields) => {
                      if (fields.content !== undefined) {
                        onUpdateGroup(g.id, { passageText: fields.content });
                      }
                    }}
                    showPassageTypeSelector={false}
                  />
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 mt-3 text-left">
                    <span className="text-[9px] font-bold text-indigo-600 uppercase tracking-wider block mb-1">Mẹo soạn thảo Part 6</span>
                    <p className="text-[11px] text-slate-500 leading-normal">
                      Hãy nhập đoạn văn ở trên. Sử dụng các ký hiệu đánh dấu ô trống như <strong className="text-slate-800">[1]</strong>, <strong className="text-slate-800">[2]</strong> tương ứng với các câu hỏi con bên phải để học viên dễ theo dõi.
                    </p>
                  </div>
                </div>

                {/* Right Area: List of Blank Questions */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="text-[11.5px] font-bold text-slate-800 uppercase flex items-center gap-1.5">
                      <HelpCircle className="w-4 h-4 text-indigo-500" />
                      Danh sách ô trống ({g.questions.length} câu)
                    </span>
                    <button
                      type="button"
                      onClick={() => handleAddQuestionToGroup(g)}
                      className="px-2.5 py-1 text-[10.5px] font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition active:scale-95 cursor-pointer shadow-sm"
                    >
                      + Thêm ô trống mới
                    </button>
                  </div>

                  <div className="space-y-4">
                    {g.questions.map((q, qIdx) => {
                      const qError = errors.find(e => e.groupId === g.id && e.questionId === q.id);
                      const isSentenceType = q.questionType === 'sentence';

                      return (
                        <div key={q.id} className="relative bg-slate-50/20 border border-slate-200 rounded-xl p-4 space-y-3.5 text-left">
                          
                          {/* Remove button */}
                          {g.questions.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveQuestionFromGroup(g, q.id)}
                              className="absolute top-3 right-3 text-rose-500 hover:text-rose-700 text-[10.5px] font-medium hover:bg-rose-50 px-2 py-0.5 rounded border border-transparent hover:border-rose-100 transition"
                            >
                              Xóa ô trống
                            </button>
                          )}

                          {/* Header of Blank */}
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                              <span className="w-5 h-5 rounded-full bg-slate-700 text-white font-mono text-[10.5px] flex items-center justify-center font-bold">
                                {qIdx + 1}
                              </span>
                              <span className="text-[11px] font-bold text-slate-700">Ô trống số {qIdx + 1}</span>
                            </div>

                            <div className="flex items-center gap-3 ml-auto mr-16">
                              <label className="text-[10px] font-bold text-slate-400 uppercase">Loại câu hỏi:</label>
                              <div className="flex items-center gap-2">
                                <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700 cursor-pointer">
                                  <input 
                                    type="radio" 
                                    name={`q-type-${q.id}`} 
                                    checked={!isSentenceType}
                                    onChange={() => handleSubQuestionFieldChange(g, q.id, { questionType: 'word_phrase' })}
                                    className="text-indigo-600 focus:ring-indigo-500"
                                  />
                                  Từ/Cụm từ
                                </label>
                                <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700 cursor-pointer">
                                  <input 
                                    type="radio" 
                                    name={`q-type-${q.id}`} 
                                    checked={isSentenceType}
                                    onChange={() => handleSubQuestionFieldChange(g, q.id, { questionType: 'sentence' })}
                                    className="text-indigo-600 focus:ring-indigo-500"
                                  />
                                  Chèn câu
                                </label>
                              </div>
                            </div>
                          </div>

                          {/* Options Editor */}
                          <AnswerOptionEditor
                            options={q.options}
                            onOptionTextChange={(oIdx, val) => handleOptionTextChange(g, q.id, oIdx, val)}
                            onCorrectSelect={(oIdx) => handleCorrectSelect(g, q.id, oIdx)}
                            isTextarea={isSentenceType}
                            placeholderPrefix={isSentenceType ? "Câu chèn" : "Đáp án"}
                          />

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
            </QuestionAccordion>
          );
        })}
      </div>

      {groups.length === 0 && (
        <div className="text-center py-8 bg-white border border-slate-200 rounded-2xl text-[12.5px] italic text-slate-400">
          Chưa soạn đoạn văn Part 6 nào. Nhấn "+ Thêm đoạn văn" để bắt đầu.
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
        Thêm đoạn văn điền từ (Part 6)
      </button>
    </div>
  );
}
