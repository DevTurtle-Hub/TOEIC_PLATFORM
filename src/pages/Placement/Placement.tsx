import { useState } from 'react';

interface TestHistoryItem {
  id: string;
  date: string;
  testName: string;
  correctAnswers: number;
  totalQuestions: number;
  scorePercent: number;
  toeicScore: number;
  status: string;
}

interface Question {
  id: number;
  section: 'Listening' | 'Reading';
  type: string;
  questionText: string;
  options: string[];
  correctOption: string;
  audioUrl?: string; // metaphor indicator
}

const PLACEMENT_QUESTIONS: Question[] = [
  {
    id: 1,
    section: 'Listening',
    type: 'Part 1 - Photo Description',
    questionText: 'Nghe đoạn ghi âm và chọn bức tranh mô tả đúng hoạt động trong phòng làm việc:',
    options: [
      'A. They are painting a wall.',
      'B. Some people are working at their desks.',
      'C. She is hanging a picture.',
      'D. A worker is replacing a computer screen.'
    ],
    correctOption: 'B',
    audioUrl: 'METAPHOR'
  },
  {
    id: 2,
    section: 'Listening',
    type: 'Part 2 - Question-Response',
    questionText: 'Nghe câu hỏi và chọn phản hồi phù hợp nhất: "Where is the marketing department located?"',
    options: [
      'A. Yes, we did research.',
      'B. On the third floor of the main building.',
      'C. It starts at nine o\'clock.'
    ],
    correctOption: 'B',
    audioUrl: 'METAPHOR'
  },
  {
    id: 3,
    section: 'Reading',
    type: 'Part 5 - Incomplete Sentences',
    questionText: 'Chọn từ thích hợp điền vào chỗ trống: "The manager decided to _______ the contract after reviewing the updated terms next week."',
    options: [
      'A. sign',
      'B. signed',
      'C. signing',
      'D. signature'
    ],
    correctOption: 'A'
  },
  {
    id: 4,
    section: 'Reading',
    type: 'Part 5 - Incomplete Sentences',
    questionText: 'Chọn từ thích hợp điền vào chỗ trống: "Ms. Vance was highly recommended for the position because of _______ extensive experience in sales."',
    options: [
      'A. she',
      'B. her',
      'C. hers',
      'D. herself'
    ],
    correctOption: 'B'
  },
  {
    id: 5,
    section: 'Reading',
    type: 'Part 5 - Incomplete Sentences',
    questionText: 'Chọn từ thích hợp điền vào chỗ trống: "The construction of the new office building was completed _______ schedule despite the bad weather."',
    options: [
      'A. ahead of',
      'B. besides',
      'C. during',
      'D. forward'
    ],
    correctOption: 'A'
  }
];

export default function Placement() {
  // State for history table
  const [historyList, setHistoryList] = useState<TestHistoryItem[]>([
    {
      id: 'T-1082',
      date: '06/07/2026 14:30',
      testName: 'Bài thi thử Năng lực Đầu vào #1',
      correctAnswers: 38,
      totalQuestions: 50,
      scorePercent: 76,
      toeicScore: 710,
      status: 'Hoàn thành'
    },
    {
      id: 'T-1045',
      date: '01/07/2026 09:15',
      testName: 'TOEIC Mini-Test Đánh giá #4',
      correctAnswers: 25,
      totalQuestions: 50,
      scorePercent: 50,
      toeicScore: 480,
      status: 'Hoàn thành'
    },
    {
      id: 'T-1021',
      date: '23/06/2026 16:45',
      testName: 'Bài thi thử Năng lực Đầu vào #1',
      correctAnswers: 18,
      totalQuestions: 50,
      scorePercent: 36,
      toeicScore: 320,
      status: 'Hoàn thành'
    }
  ]);

  // Filters State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedScoreFilter, setSelectedScoreFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');

  // Test simulation State
  const [isTesting, setIsTesting] = useState(false);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [isPlayingAudio, setIsPlayingAudio] = useState<number | null>(null);

  // Filter history list based on search and scores
  const filteredHistory = historyList.filter(item => {
    // 1. Search Query
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      if (!item.testName.toLowerCase().includes(q) && !item.id.toLowerCase().includes(q)) return false;
    }

    // 2. Score filter
    if (selectedScoreFilter === 'high' && item.toeicScore < 700) return false;
    if (selectedScoreFilter === 'medium' && (item.toeicScore < 450 || item.toeicScore >= 700)) return false;
    if (selectedScoreFilter === 'low' && item.toeicScore >= 450) return false;

    return true;
  });

  const handleStartTest = () => {
    setIsTesting(true);
    setCurrentQIndex(0);
    setSelectedAnswers({});
    setIsPlayingAudio(null);
  };

  const handleSelectAnswer = (optionChar: string) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [PLACEMENT_QUESTIONS[currentQIndex].id]: optionChar
    }));
  };

  const handlePlayAudio = (qId: number) => {
    setIsPlayingAudio(qId);
    setTimeout(() => {
      setIsPlayingAudio(null);
    }, 3000);
  };

  const handleSubmitTest = () => {
    // Calculate score
    let correctCount = 0;
    PLACEMENT_QUESTIONS.forEach(q => {
      const userAns = selectedAnswers[q.id];
      // userAns is e.g. "A. They are painting..."
      // extract the first letter
      if (userAns && userAns.startsWith(q.correctOption)) {
        correctCount += 1;
      }
    });

    // Scale up to 50 questions
    const scaledCorrect = correctCount * 10; // 5 questions * 10 = 50 questions scale
    const scaledTotal = 50;
    const scorePercent = (correctCount / 5) * 100;
    
    // Scale converted TOEIC score (approximate map: 5/5 -> 910, 4/5 -> 730, 3/5 -> 550, 2/5 -> 380, 1/5 -> 210, 0/5 -> 120)
    let toeicScore = 120;
    if (correctCount === 5) toeicScore = 910;
    else if (correctCount === 4) toeicScore = 735;
    else if (correctCount === 3) toeicScore = 560;
    else if (correctCount === 2) toeicScore = 390;
    else if (correctCount === 1) toeicScore = 220;

    const newRecord: TestHistoryItem = {
      id: `T-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toLocaleDateString('vi-VN') + ' ' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      testName: 'Bài kiểm tra Đầu vào Nhanh (5 câu)',
      correctAnswers: scaledCorrect,
      totalQuestions: scaledTotal,
      scorePercent: scorePercent,
      toeicScore: toeicScore,
      status: 'Hoàn thành'
    };

    setHistoryList(prev => [newRecord, ...prev]);
    setIsTesting(false);
  };

  return (
    <div className="flex-grow flex flex-col overflow-y-auto p-6 md:p-8 space-y-6 md:space-y-8 z-10 text-left h-full scrollbar-thin animate-fadeIn">
      {/* Header and Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0">
        <div>
          <h2 className="text-[32px] font-bold text-[#111827] tracking-tight">
            Đánh Giá Năng Lực Đầu Vào
          </h2>
          <p className="text-[15px] text-[#6B7280] mt-1.5">Luyện tập thi thử và kiểm tra trình độ quy đổi điểm thi TOEIC chuẩn xác</p>
        </div>
      </div>

      {!isTesting ? (
        <>
          {/* Top Entry Test Showcase - Wide Rectangle Card */}
          <div className="w-full bg-white border border-[#E5E7EB] rounded-[20px] p-6 flex flex-col md:flex-row items-center justify-between gap-5 relative overflow-hidden shrink-0 shadow-premium group">
            {/* Background elements */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#6D4AFF]/5 rounded-full blur-2xl pointer-events-none"></div>

            {/* Left side: Icon & Title info */}
            <div className="flex items-center space-x-4 text-left w-full md:w-auto z-10">
              {/* Glowing Shield Check Icon */}
              <div className="h-11 w-11 rounded-xl bg-[#6D4AFF]/10 border border-[#6D4AFF]/20 flex items-center justify-center shrink-0">
                <svg className="w-5.5 h-5.5 text-[#6D4AFF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>

              {/* Title and Short Subtitle */}
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <h3 className="text-[16px] font-bold text-[#111827] group-hover:text-[#6D4AFF] transition-colors duration-150">
                    TOEIC Placement Assessment
                  </h3>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-[999px] bg-[#6D4AFF]/10 border border-[#6D4AFF]/20 text-[#6D4AFF] uppercase tracking-wider">
                    Đề xuất
                  </span>
                </div>
                <p className="text-[13px] text-[#4B5563] leading-snug">
                  Đánh giá năng lực nhanh (Listening &amp; Reading) để AI thiết lập lộ trình học tối ưu.
                </p>
                <div className="flex items-center space-x-3 text-[11px] text-[#6B7280]">
                  <span className="font-mono">⏱ 40 phút</span>
                  <span>•</span>
                  <span className="font-mono">📝 50 câu hỏi</span>
                </div>
              </div>
            </div>

            {/* Right side: Compact Action Button */}
            <div className="relative z-10 shrink-0 w-full md:w-auto">
              <button 
                onClick={handleStartTest}
                className="w-full md:w-auto bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white text-[13px] font-semibold px-6 py-2.5 rounded-[12px] cursor-pointer transition-all duration-150 shadow-sm active:scale-[0.98]"
              >
                Bắt Đầu Kiểm Tra
              </button>
            </div>
          </div>

          {/* Search & Filters block */}
          <div className="p-4 bg-white border border-[#E5E7EB] rounded-[20px] shadow-premium flex flex-col md:flex-row gap-4 justify-between items-center z-10 shrink-0">
            {/* Search test input */}
            <div className="relative w-full md:max-w-md text-left">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-[#9CA3AF]">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </span>
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm kiếm bài thi, mã bài test đã làm..." 
                className="w-full rounded-[12px] pl-10 pr-4 py-2 text-[14px] outline-none bg-white border border-[#E5E7EB] text-[#111827] placeholder-[#9CA3AF] focus:border-[#6D4AFF] focus:ring-1 focus:ring-[#6D4AFF] transition-all"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-[#9CA3AF] hover:text-[#4B5563]"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Score filter drop-down */}
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto text-left justify-end">
              <div className="flex items-center space-x-2">
                <label className="text-[12px] font-semibold uppercase tracking-wider text-[#6B7280]">Mức điểm:</label>
                <select
                  value={selectedScoreFilter}
                  onChange={(e) => setSelectedScoreFilter(e.target.value as 'all' | 'high' | 'medium' | 'low')}
                  className="rounded-[12px] px-3.5 py-2 text-[13px] font-semibold outline-none cursor-pointer bg-white border border-[#E5E7EB] text-[#4B5563] hover:border-slate-350 focus:border-[#6D4AFF] focus:ring-1 focus:ring-[#6D4AFF] transition-all"
                >
                  <option value="all">Tất cả điểm số</option>
                  <option value="high">TOEIC Cao (≥ 700)</option>
                  <option value="medium">TOEIC Trung bình (450 - 699)</option>
                  <option value="low">TOEIC Cơ bản (&lt; 450)</option>
                </select>
              </div>

              {(searchQuery !== '' || selectedScoreFilter !== 'all') && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedScoreFilter('all');
                  }}
                  className="text-[13px] font-semibold text-[#EF4444] bg-[#EF4444]/8 border border-[#EF4444]/15 px-3.5 py-1.5 rounded-[12px] hover:bg-[#EF4444]/12 transition-all cursor-pointer shrink-0"
                >
                  Đặt lại
                </button>
              )}
            </div>
          </div>

          {/* History table container */}
          <div className="bg-white border border-[#E5E7EB] rounded-[20px] shadow-premium overflow-hidden z-10 text-left">
            <div className="p-4 border-b border-[#E5E7EB] flex items-center justify-between">
              <h4 className="text-[15px] font-semibold text-[#111827]">
                Lịch sử đánh giá năng lực của bạn
              </h4>
              <span className="text-[12px] font-semibold px-2.5 py-1 rounded-[8px] bg-slate-100 border border-slate-200 text-[#4B5563]">
                {filteredHistory.length} Lượt thi
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="table-auto w-full text-left text-[14px] border-collapse">
                <thead>
                  <tr className="border-b border-[#E5E7EB] bg-slate-50 text-[#6B7280] font-semibold uppercase text-[11px] tracking-wider">
                    <th className="p-4 pl-6">Mã bài test</th>
                    <th className="p-4">Thời gian làm</th>
                    <th className="p-4">Tên bài thi</th>
                    <th className="p-4 text-center">Đúng/Sai</th>
                    <th className="p-4 text-center">Tỷ lệ chính xác</th>
                    <th className="p-4 text-center">Quy đổi TOEIC</th>
                    <th className="p-4 text-center">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {filteredHistory.length > 0 ? (
                    filteredHistory.map((item) => {
                      return (
                        <tr 
                          key={item.id} 
                          className="transition-all duration-150 group hover:bg-slate-50 border-b border-[#E5E7EB]"
                        >
                          <td className="p-4 pl-6 font-mono text-[13px] text-[#6D4AFF] font-semibold tracking-wider">
                            {item.id}
                          </td>
                          <td className="p-4 text-[13px] font-mono text-[#6B7280] font-medium">
                            {item.date}
                          </td>
                          <td className="p-4 text-[#111827] font-semibold group-hover:text-[#6D4AFF] transition-colors duration-150">
                            {item.testName}
                          </td>
                          <td className="p-4 text-center font-mono font-bold text-[13px]">
                            <span className="text-[#22C55E]">{item.correctAnswers}</span>
                            <span className="text-[#9CA3AF]"> / </span>
                            <span className="text-[#EF4444]">{item.totalQuestions - item.correctAnswers}</span>
                          </td>
                          <td className="p-4 text-center font-mono font-bold text-[13px]">
                            <div className="flex items-center justify-center space-x-2">
                              <span className="text-[#4B5563]">{item.scorePercent}%</span>
                              <div className="w-12 h-1 rounded-full overflow-hidden bg-slate-100 border border-slate-200 hidden sm:block">
                                <div 
                                  className="h-full bg-[#6D4AFF]" 
                                  style={{ width: `${item.scorePercent}%` }}
                                ></div>
                              </div>
                            </div>
                          </td>
                          <td className="p-4 text-center font-mono tracking-wider text-[#6B7280]">
                            <span className="text-[#6D4AFF] text-[14px] font-bold">{item.toeicScore}</span>
                            <span> / 990</span>
                          </td>
                          <td className="p-4 text-center">
                            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-[8px] text-[#22C55E] bg-[#22C55E]/10 border border-[#22C55E]/20">
                              {item.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-[#6B7280] font-semibold">
                        Không tìm thấy lịch sử bài test trùng khớp.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="bg-white border border-[#E5E7EB] rounded-[20px] shadow-premium p-6 flex flex-col justify-between z-10 text-left h-full animate-fadeIn">
          {/* Top Test Header */}
          <div className="flex items-center justify-between pb-4 border-b border-[#E5E7EB]">
            <div className="space-y-1">
              <span className="text-[11px] font-semibold uppercase bg-[#6D4AFF]/10 border border-[#6D4AFF]/20 text-[#6D4AFF] px-2.5 py-0.5 rounded-[8px] tracking-wider">
                Entry Placement Test
              </span>
              <h3 className="text-[16px] font-bold text-[#111827] mt-1">
                Câu hỏi {currentQIndex + 1} của {PLACEMENT_QUESTIONS.length}
              </h3>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="text-[13px] font-mono font-bold text-[#EF4444] bg-[#EF4444]/8 px-3.5 py-1.5 rounded-[12px] border border-[#EF4444]/15">
                ⏱ 39:52
              </div>
              <button 
                onClick={() => setIsTesting(false)}
                className="text-[13px] font-semibold text-[#6B7280] hover:text-[#111827] bg-slate-100 hover:bg-slate-200 border border-slate-200 px-4 py-1.5 rounded-[12px] transition duration-150 cursor-pointer"
              >
                Hủy làm bài
              </button>
            </div>
          </div>

          {/* Question area */}
          <div className="flex-grow py-6 max-w-3xl mx-auto w-full flex flex-col justify-center space-y-6">
            <div className="space-y-3 text-left">
              <span className="text-[11px] font-semibold text-[#6D4AFF] bg-[#6D4AFF]/10 border border-[#6D4AFF]/20 px-2.5 py-0.5 rounded-[8px] uppercase tracking-wider">
                {PLACEMENT_QUESTIONS[currentQIndex].section} • {PLACEMENT_QUESTIONS[currentQIndex].type}
              </span>
              
              <h4 className="text-[18px] font-bold leading-relaxed text-left text-[#111827]">
                {PLACEMENT_QUESTIONS[currentQIndex].questionText}
              </h4>
            </div>

            {/* Audio metaphor if Listening question */}
            {PLACEMENT_QUESTIONS[currentQIndex].audioUrl && (
              <div className="p-4 rounded-[16px] bg-slate-50 border border-[#E5E7EB] flex items-center justify-between max-w-md text-[#4B5563]">
                <div className="flex items-center space-x-3">
                  <button 
                    onClick={() => handlePlayAudio(PLACEMENT_QUESTIONS[currentQIndex].id)}
                    className="h-9 w-9 rounded-full bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white flex items-center justify-center cursor-pointer transition-all duration-150 active:scale-90 shadow-sm"
                  >
                    {isPlayingAudio === PLACEMENT_QUESTIONS[currentQIndex].id ? '⏸' : '▶'}
                  </button>
                  <div className="text-left">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#111827]">File âm thanh câu hỏi</p>
                    <p className="text-[11px] text-[#6B7280]">Giọng phát âm chuẩn Mỹ (US accent)</p>
                  </div>
                </div>
                {isPlayingAudio === PLACEMENT_QUESTIONS[currentQIndex].id && (
                  <div className="flex items-center space-x-1">
                    <span className="w-0.5 h-3 bg-[#6D4AFF] animate-bounce"></span>
                    <span className="w-0.5 h-4 bg-[#6D4AFF] animate-bounce delay-75"></span>
                    <span className="w-0.5 h-2 bg-[#6D4AFF] animate-bounce delay-150"></span>
                  </div>
                )}
              </div>
            )}

            {/* Answer Options list */}
            <div className="space-y-2 max-w-2xl w-full">
              {PLACEMENT_QUESTIONS[currentQIndex].options.map((option, idx) => {
                const isSelected = selectedAnswers[PLACEMENT_QUESTIONS[currentQIndex].id] === option;
                return (
                  <button
                    key={idx}
                    onClick={() => handleSelectAnswer(option)}
                    className={`w-full text-left p-4 rounded-[12px] border text-[14px] font-semibold transition-all duration-150 cursor-pointer flex items-center justify-between active:scale-[0.99] ${
                      isSelected
                        ? 'bg-[#6D4AFF]/8 border-[#6D4AFF]/60 text-[#6D4AFF] shadow-sm'
                        : 'bg-white border-[#E5E7EB] text-[#4B5563] hover:bg-slate-50 hover:text-[#111827]'
                    }`}
                  >
                    <span>{option}</span>
                    <span className={`h-5 w-5 rounded-full border flex items-center justify-center transition duration-150 ${
                      isSelected 
                        ? 'bg-[#6D4AFF] border-[#6D4AFF] text-white font-bold text-[11px]' 
                        : 'border-[#E5E7EB] bg-white'
                    }`}>
                      {isSelected ? '✓' : ''}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom navigation bar */}
          <div className="flex items-center justify-between pt-4 border-t border-[#E5E7EB]">
            <button
              onClick={() => setCurrentQIndex(prev => Math.max(prev - 1, 0))}
              disabled={currentQIndex === 0}
              className={`px-4 py-2 border text-[13px] font-semibold uppercase tracking-wider rounded-[12px] transition-all duration-150 active:scale-95 cursor-pointer ${
                currentQIndex === 0
                  ? 'border-[#E5E7EB] text-slate-300 opacity-50 cursor-not-allowed'
                  : 'border-[#E5E7EB] text-[#6B7280] hover:text-[#111827] hover:border-slate-350'
              }`}
            >
              ← Câu trước
            </button>

            {currentQIndex < PLACEMENT_QUESTIONS.length - 1 ? (
              <button
                onClick={() => setCurrentQIndex(prev => prev + 1)}
                className="text-[13px] font-semibold uppercase tracking-wider px-5 py-2 rounded-[12px] transition-all duration-150 cursor-pointer active:scale-95 border border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-slate-50"
              >
                Câu tiếp theo →
              </button>
            ) : (
              <button
                onClick={handleSubmitTest}
                className="bg-[#22C55E] hover:bg-[#1E9E49] text-white text-[13px] font-semibold uppercase tracking-wider px-6 py-2.5 rounded-[12px] transition-all duration-150 cursor-pointer active:scale-95 shadow-sm"
              >
                Nộp bài &amp; Xem điểm
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
