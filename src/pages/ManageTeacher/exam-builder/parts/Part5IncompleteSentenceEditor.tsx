import { useState } from 'react';
import { Plus, Tag } from 'lucide-react';
import type { ExamGroup, ValidationError, SubQuestion } from '../types';
import QuestionAccordion from '../common/QuestionAccordion';
import AnswerOptionEditor from '../common/AnswerOptionEditor';
import DifficultySelector from '../common/DifficultySelector';
import ExplanationEditor from '../common/ExplanationEditor';

interface Part5IncompleteSentenceEditorProps {
  groups: ExamGroup[];
  onAddGroup: () => void;
  onRemoveGroup: (gId: string) => void;
  onUpdateGroup: (gId: string, fields: Partial<ExamGroup>) => void;
  onMoveGroupUp: (gId: string) => void;
  onMoveGroupDown: (gId: string) => void;
  errors: ValidationError[];
}

export default function Part5IncompleteSentenceEditor({
  groups,
  onAddGroup,
  onRemoveGroup,
  onUpdateGroup,
  onMoveGroupUp,
  onMoveGroupDown,
  errors
}: Part5IncompleteSentenceEditorProps) {
  const [openId, setOpenId] = useState<string | null>(groups[0]?.id || null);

  const knowledgeTypes = [
    { key: 'grammar', label: 'Ngữ pháp (Grammar)' },
    { key: 'vocabulary', label: 'Từ vựng (Vocabulary)' },
    { key: 'word_form', label: 'Từ loại (Word Form)' },
    { key: 'preposition', label: 'Giới từ (Preposition)' },
    { key: 'conjunction', label: 'Liên từ (Conjunction)' },
    { key: 'collocation', label: 'Cụm từ cố định (Collocation)' },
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

  // Helper to insert "____" at cursor or append
  const insertBlank = (g: ExamGroup, q: SubQuestion, inputId: string) => {
    const input = document.getElementById(inputId) as HTMLInputElement;
    if (input) {
      const start = input.selectionStart || 0;
      const end = input.selectionEnd || 0;
      const text = q.content;
      const before = text.substring(0, start);
      const after = text.substring(end, text.length);
      const newText = before + " ____ " + after;
      handleSubQuestionFieldChange(g, q.id, { content: newText });
      // Restore focus & cursor position after render
      setTimeout(() => {
        input.focus();
        const newCursorPos = start + 6; // length of " ____ "
        input.setSelectionRange(newCursorPos, newCursorPos);
      }, 50);
    } else {
      handleSubQuestionFieldChange(g, q.id, { content: q.content + " ____ " });
    }
  };

  return (
    <div className="space-y-4">
      {/* List items */}
      <div className="space-y-3">
        {groups.map((g, gIdx) => {
          const firstQ = g.questions[0];
          const correctOpt = firstQ?.options.findIndex(o => o.isCorrect);
          const correctAnswers = correctOpt !== -1 && correctOpt !== undefined ? [String.fromCharCode(65 + correctOpt)] : [];
          
          const groupErrors = errors.filter(e => e.groupId === g.id);

          return (
            <QuestionAccordion
              key={g.id}
              id={g.id}
              index={gIdx + 1}
              title={`Câu điền từ Part 5 #${gIdx + 1}`}
              snippet={firstQ?.content || "Chưa soạn câu hỏi..."}
              difficulty={firstQ?.difficulty}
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
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Left panel: Question input & preview */}
                <div className="lg:col-span-7 space-y-4">
                  
                  {firstQ && (
                    <div className="space-y-2 text-left">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                          Nội dung câu chưa hoàn thành <span className="text-rose-500">*</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => insertBlank(g, firstQ, `q-input-${g.id}`)}
                          className="px-2 py-0.5 text-[9px] font-black text-indigo-600 hover:text-white border border-indigo-200 hover:bg-indigo-600 rounded cursor-pointer transition active:scale-95"
                          title="Chèn nhanh ô trống '____'"
                        >
                          + Chèn "____"
                        </button>
                      </div>

                      <input
                        id={`q-input-${g.id}`}
                        type="text"
                        value={firstQ.content}
                        onChange={(e) => handleSubQuestionFieldChange(g, firstQ.id, { content: e.target.value })}
                        placeholder="VD: The manager will ____ the final report tomorrow."
                        className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-[12.5px] text-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
                      />

                      {/* Question Layout Preview */}
                      <div className="bg-slate-50/50 border border-slate-200/60 rounded-xl p-3.5 mt-2.5 text-left">
                        <span className="text-[8.5px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Xem trước hiển thị thi</span>
                        <div className="space-y-2">
                          <p className="text-[12.5px] font-bold text-slate-800">
                            {gIdx + 1}. {firstQ.content || "..."}
                          </p>
                          <div className="grid grid-cols-2 gap-2 text-[12px] text-slate-600 font-medium">
                            {firstQ.options.map((opt, oIdx) => (
                              <div key={oIdx} className="flex items-center gap-1">
                                <span className="font-extrabold text-slate-400">({String.fromCharCode(65 + oIdx)})</span>
                                <span>{opt.optionText || "_____"}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                </div>

                {/* Right panel: A-D options & Category tags */}
                <div className="lg:col-span-5 space-y-4">
                  {firstQ && (
                    <>
                      <AnswerOptionEditor
                        options={firstQ.options}
                        onOptionTextChange={(oIdx, val) => handleOptionTextChange(g, firstQ.id, oIdx, val)}
                        onCorrectSelect={(oIdx) => handleCorrectSelect(g, firstQ.id, oIdx)}
                        placeholderPrefix="Đáp án lựa chọn"
                      />

                      {/* Knowledge Tag & Grammar Point */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-slate-50/40 border border-slate-100 rounded-xl p-3">
                        <div className="space-y-1.5 text-left">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                            <Tag className="w-3.5 h-3.5 text-slate-400" />
                            Phạm vi kiến thức
                          </label>
                          <select
                            value={firstQ.knowledgeType || 'grammar'}
                            onChange={(e) => handleSubQuestionFieldChange(g, firstQ.id, { knowledgeType: e.target.value })}
                            className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-[11.5px] text-slate-800 outline-none cursor-pointer"
                          >
                            {knowledgeTypes.map(k => (
                              <option key={k.key} value={k.key}>{k.label}</option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1.5 text-left">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Chi tiết cấu trúc (Tag)</label>
                          <input
                            type="text"
                            value={firstQ.grammarTag || ''}
                            onChange={(e) => handleSubQuestionFieldChange(g, firstQ.id, { grammarTag: e.target.value })}
                            placeholder="VD: Gerund / Verb tense"
                            className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-[11.5px] text-slate-800 outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                        <DifficultySelector
                          value={firstQ.difficulty}
                          onChange={(val) => handleSubQuestionFieldChange(g, firstQ.id, { difficulty: val })}
                        />

                        <ExplanationEditor
                          value={firstQ.explanation || ''}
                          onChange={(val) => handleSubQuestionFieldChange(g, firstQ.id, { explanation: val })}
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>
            </QuestionAccordion>
          );
        })}
      </div>

      {groups.length === 0 && (
        <div className="text-center py-8 bg-white border border-slate-200 rounded-2xl text-[12.5px] italic text-slate-400">
          Chưa soạn câu hỏi Part 5 nào. Nhấn "+ Thêm câu hỏi" để bắt đầu.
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
        Thêm câu hỏi hoàn thành câu (Part 5)
      </button>
    </div>
  );
}
