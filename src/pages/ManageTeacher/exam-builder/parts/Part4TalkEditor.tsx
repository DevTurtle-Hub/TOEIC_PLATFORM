import { useState } from 'react';
import { Plus, HelpCircle, FileText } from 'lucide-react';
import type { ExamGroup, ValidationError, SubQuestion } from '../types';
import QuestionAccordion from '../common/QuestionAccordion';
import AudioUploader from '../common/AudioUploader';
import ImageUploader from '../common/ImageUploader';
import AnswerOptionEditor from '../common/AnswerOptionEditor';
import DifficultySelector from '../common/DifficultySelector';
import ExplanationEditor from '../common/ExplanationEditor';
import { toast } from 'sonner';

interface Part4TalkEditorProps {
  groups: ExamGroup[];
  onAddGroup: () => void;
  onRemoveGroup: (gId: string) => void;
  onUpdateGroup: (gId: string, fields: Partial<ExamGroup>) => void;
  onMoveGroupUp: (gId: string) => void;
  onMoveGroupDown: (gId: string) => void;
  errors: ValidationError[];
}

export default function Part4TalkEditor({
  groups,
  onAddGroup,
  onRemoveGroup,
  onUpdateGroup,
  onMoveGroupUp,
  onMoveGroupDown,
  errors
}: Part4TalkEditorProps) {
  const [openId, setOpenId] = useState<string | null>(groups[0]?.id || null);

  const talkTypes = [
    { key: 'announcement', label: 'Thông báo công cộng (Announcement)' },
    { key: 'advertisement', label: 'Quảng cáo (Advertisement)' },
    { key: 'voicemail', label: 'Tin nhắn thoại (Voicemail)' },
    { key: 'news_report', label: 'Bản tin thời sự (News report)' },
    { key: 'speech', label: 'Bài phát biểu / Thuyết trình (Speech / Presentation)' },
    { key: 'instruction', label: 'Hướng dẫn / Chỉ dẫn (Instruction)' },
    { key: 'other', label: 'Bài nói khác (Other)' }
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
      options: [
        { optionText: '', isCorrect: true },
        { optionText: '', isCorrect: false },
        { optionText: '', isCorrect: false },
        { optionText: '', isCorrect: false }
      ]
    };
    onUpdateGroup(g.id, { questions: [...g.questions, newQ] });
    toast.success('Đã thêm câu hỏi con thành công!');
  };

  const handleRemoveQuestionFromGroup = (g: ExamGroup, qId: string) => {
    if (g.questions.length <= 1) {
      toast.error('Nhóm phải có ít nhất 1 câu hỏi.');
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
          const hasAudio = !!g.audioUrl;
          const hasImage = !!g.imageUrl;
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
              title={`Bài nói ngắn Part 4 #${gIdx + 1}`}
              snippet={g.passageText ? `Transcript: "${g.passageText.slice(0, 50)}..."` : "Chưa có transcript bài nói..."}
              questionsCount={g.questions.length}
              hasAudio={hasAudio}
              hasImage={hasImage}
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
              {/* Talk Set Details */}
              <div className="space-y-5">
                
                {/* Section A: Shared Resources */}
                <div className="bg-slate-50/50 border border-slate-200/60 rounded-xl p-4 space-y-4">
                  <h6 className="text-[11px] font-bold text-slate-700 uppercase tracking-wide border-b border-slate-200 pb-1.5">
                    Tài nguyên dùng chung cho nhóm
                  </h6>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Audio & Image */}
                    <div className="space-y-4 md:col-span-1">
                      <AudioUploader
                        audioUrl={g.audioUrl}
                        audioFileName={g.audioFileName}
                        onChange={(url, name) => onUpdateGroup(g.id, { audioUrl: url, audioFileName: name })}
                        onRemove={() => onUpdateGroup(g.id, { audioUrl: '', audioFileName: '' })}
                        label="Audio bài nói (Bắt buộc)"
                        required={true}
                      />

                      <ImageUploader
                        imageUrl={g.imageUrl}
                        imageFileName={g.imageFileName}
                        onChange={(url, name) => onUpdateGroup(g.id, { imageUrl: url, imageFileName: name })}
                        onRemove={() => onUpdateGroup(g.id, { imageUrl: '', imageFileName: '' })}
                        label="Lịch trình/Đồ thị đi kèm (Nếu có)"
                        required={false}
                      />
                    </div>

                    {/* Talk Type & Transcript */}
                    <div className="space-y-3 md:col-span-2 text-left">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                          <FileText className="w-3.5 h-3.5 text-slate-400" />
                          Thể loại bài nói (Talk Type)
                        </label>
                        <select
                          value={g.talkType || 'announcement'}
                          onChange={(e) => onUpdateGroup(g.id, { talkType: e.target.value })}
                          className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-[12px] text-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none cursor-pointer"
                        >
                          {talkTypes.map(t => (
                            <option key={t.key} value={t.key}>{t.label}</option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                          Transcript bài nói <span className="text-rose-500">*</span>
                        </label>
                        <textarea
                          value={g.passageText || ''}
                          onChange={(e) => onUpdateGroup(g.id, { passageText: e.target.value })}
                          placeholder="Nhập nội dung bài nói (ví dụ: Welcome to the city library...)"
                          rows={4}
                          className="w-full bg-white border border-slate-200 rounded-lg p-2 text-[12px] text-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none min-h-[90px]"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section B: Sub Questions List */}
                <div className="space-y-4 pt-1">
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
                      + Thêm câu hỏi con
                    </button>
                  </div>

                  <div className="space-y-4">
                    {g.questions.map((q, qIdx) => {
                      const qError = errors.find(e => e.groupId === g.id && e.questionId === q.id);

                      return (
                        <div key={q.id} className="relative bg-slate-50/20 border border-slate-200 rounded-xl p-4 space-y-3.5 text-left">
                          {/* Remove subquestion */}
                          {g.questions.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveQuestionFromGroup(g, q.id)}
                              className="absolute top-3 right-3 text-rose-500 hover:text-rose-700 text-[10.5px] font-medium hover:bg-rose-50 px-2 py-0.5 rounded border border-transparent hover:border-rose-100 transition"
                            >
                              Xóa câu hỏi con
                            </button>
                          )}

                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded-full bg-slate-700 text-white font-mono text-[10.5px] flex items-center justify-center font-bold">
                              {qIdx + 1}
                            </span>
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                              Nội dung câu hỏi con #{qIdx + 1} <span className="text-rose-500">*</span>
                            </label>
                          </div>

                          <input
                            type="text"
                            value={q.content}
                            onChange={(e) => handleSubQuestionFieldChange(g, q.id, { content: e.target.value })}
                            placeholder="VD: Who most likely is the speaker?"
                            className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-[12px] text-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
                          />

                          {/* Options */}
                          <AnswerOptionEditor
                            options={q.options}
                            onOptionTextChange={(oIdx, val) => handleOptionTextChange(g, q.id, oIdx, val)}
                            onCorrectSelect={(oIdx) => handleCorrectSelect(g, q.id, oIdx)}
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
          Chưa soạn bài nói ngắn Part 4 nào. Nhấn "+ Thêm bài nói ngắn" để bắt đầu.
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
        Thêm bài nói ngắn (Part 4)
      </button>
    </div>
  );
}
