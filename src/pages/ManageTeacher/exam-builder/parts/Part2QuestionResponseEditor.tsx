import { useState } from 'react';
import { Plus } from 'lucide-react';
import type { ExamGroup, ValidationError } from '../types';
import QuestionAccordion from '../common/QuestionAccordion';
import AudioUploader from '../common/AudioUploader';
import AnswerOptionEditor from '../common/AnswerOptionEditor';
import DifficultySelector from '../common/DifficultySelector';
import ExplanationEditor from '../common/ExplanationEditor';

interface Part2QuestionResponseEditorProps {
  groups: ExamGroup[];
  onAddGroup: () => void;
  onRemoveGroup: (gId: string) => void;
  onUpdateGroup: (gId: string, fields: Partial<ExamGroup>) => void;
  onMoveGroupUp: (gId: string) => void;
  onMoveGroupDown: (gId: string) => void;
  errors: ValidationError[];
}

export default function Part2QuestionResponseEditor({
  groups,
  onAddGroup,
  onRemoveGroup,
  onUpdateGroup,
  onMoveGroupUp,
  onMoveGroupDown,
  errors
}: Part2QuestionResponseEditorProps) {
  const [openId, setOpenId] = useState<string | null>(groups[0]?.id || null);

  const handleSubQuestionChange = (g: ExamGroup, qId: string, fields: any) => {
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

  return (
    <div className="space-y-4">
      {/* List items */}
      <div className="space-y-3">
        {groups.map((g, gIdx) => {
          const firstQ = g.questions[0];
          const hasAudio = !!g.audioUrl;
          const correctOpt = firstQ?.options.findIndex(o => o.isCorrect);
          const correctAnswers = correctOpt !== -1 && correctOpt !== undefined ? [String.fromCharCode(65 + correctOpt)] : [];
          
          const groupErrors = errors.filter(e => e.groupId === g.id);

          return (
            <QuestionAccordion
              key={g.id}
              id={g.id}
              index={gIdx + 1}
              title={`Hỏi đáp Part 2 #${gIdx + 1}`}
              snippet={firstQ?.content ? `Q: "${firstQ.content}"` : "Chưa nhập transcript câu hỏi..."}
              hasAudio={hasAudio}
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
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Left panel: Audio & Question transcript */}
                <div className="space-y-4 bg-slate-50/50 p-3 rounded-xl border border-slate-100">
                  <AudioUploader
                    audioUrl={g.audioUrl}
                    audioFileName={g.audioFileName}
                    onChange={(url, name) => onUpdateGroup(g.id, { audioUrl: url, audioFileName: name })}
                    onRemove={() => onUpdateGroup(g.id, { audioUrl: '', audioFileName: '' })}
                    label="File Audio phát đề bài (Bắt buộc)"
                    required={true}
                  />

                  {firstQ && (
                    <div className="space-y-1 text-left">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                        Transcript câu hỏi hoặc phát biểu <span className="text-rose-500">*</span>
                      </label>
                      <textarea
                        value={firstQ.content}
                        onChange={(e) => handleSubQuestionChange(g, firstQ.id, { content: e.target.value })}
                        placeholder="VD: Where is the marketing department located?"
                        rows={2}
                        className="w-full bg-white border border-slate-200 rounded-lg p-2 text-[12px] text-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none resize-none"
                      />
                      <span className="text-[9px] text-slate-400 italic">
                        💡 Transcript được dùng trong quản trị và phần giải thích, không nhất thiết hiển thị trong chế độ thi.
                      </span>
                    </div>
                  )}
                </div>

                {/* Right panel: Transcripts A-C & details */}
                <div className="space-y-4">
                  {firstQ && (
                    <>
                      <AnswerOptionEditor
                        options={firstQ.options}
                        onOptionTextChange={(oIdx, val) => handleOptionTextChange(g, firstQ.id, oIdx, val)}
                        onCorrectSelect={(oIdx) => handleCorrectSelect(g, firstQ.id, oIdx)}
                        optionsCount={3} // Exactly A, B, C for Part 2!
                        placeholderPrefix="Transcript phương án"
                      />

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                        <DifficultySelector
                          value={firstQ.difficulty}
                          onChange={(val) => handleSubQuestionChange(g, firstQ.id, { difficulty: val })}
                        />

                        <ExplanationEditor
                          value={firstQ.explanation || ''}
                          onChange={(val) => handleSubQuestionChange(g, firstQ.id, { explanation: val })}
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
          Chưa soạn câu hỏi Part 2 nào. Nhấn "+ Thêm câu hỏi" để bắt đầu.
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
        Thêm câu hỏi hỏi đáp (Part 2)
      </button>
    </div>
  );
}
