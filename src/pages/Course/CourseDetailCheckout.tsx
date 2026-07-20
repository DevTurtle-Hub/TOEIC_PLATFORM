import { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, 
  Calendar, 
  Clock, 
  MapPin, 
  Video, 
  CheckCircle2, 
  CreditCard, 
  Wallet, 
  Building, 
  Users, 
  GraduationCap, 
  Award, 
  BookOpen, 
  ShieldCheck,
  MessageSquare,
  Mail,
  Phone,
  Send,
  X,
  PlayCircle,
  Image,
  Smile
} from 'lucide-react';
import { type CourseItem } from './types';
import { courseService } from '../../services/course.service';
import { useAuthStore } from '@/store/authStore';
import { toast } from 'sonner';
import { websocketService } from '../../services/websocket.service';
import { chatService, type ChatMessageResponse } from '../../services/chat.service';
import { profileService } from '../../services/profile.service';

interface CourseDetailCheckoutProps {
  course: CourseItem;
  onBack: () => void;
  onEnrollSuccess: () => void;
  onGoToStudy: (courseId: number) => void;
}

const WEEKDAY_MAP: Record<string, string> = {
  MONDAY: 'Thứ 2',
  TUESDAY: 'Thứ 3',
  WEDNESDAY: 'Thứ 4',
  THURSDAY: 'Thứ 5',
  FRIDAY: 'Thứ 6',
  SATURDAY: 'Thứ 7',
  SUNDAY: 'Chủ Nhật'
};

const DELIVERY_MODE_MAP: Record<string, string> = {
  ONLINE: 'Trực tuyến (Học qua Zoom/Meet)',
  OFFLINE: 'Trực tiếp tại cơ sở',
  HYBRID: 'Học kết hợp (Hybrid)'
};

const SHIFT_MAP: Record<string, string> = {
  MORNING: 'Ca Sáng',
  AFTERNOON: 'Ca Chiều',
  EVENING: 'Ca Tối'
};

export default function CourseDetailCheckout({ course, onBack, onEnrollSuccess, onGoToStudy }: CourseDetailCheckoutProps) {
  const { user } = useAuthStore();

  const displayPrice = course.originalPrice 
    ? Math.min(course.price, course.originalPrice) 
    : course.price;
  const displayOriginalPrice = course.originalPrice 
    ? Math.max(course.price, course.originalPrice) 
    : course.price * 1.5;

  const [paymentMethod, setPaymentMethod] = useState<'bank' | 'momo' | 'visa'>('bank');
  
  // Card Payment Fields
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  // States for flow
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState('');
  const [isSuccess, setIsSuccess] = useState(course.enrolledStudents?.some(s => s.email === user?.email) || false);
  const [transactionId, setTransactionId] = useState('');

  // Real-time Teacher Chat States
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [chatMessages, setChatMessages] = useState<Array<{
    sender: 'student' | 'teacher';
    text: string;
    time: string;
    status?: 'sent' | 'read';
    image?: string;
    messageId?: number;
  }>>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTeacherTyping, setIsTeacherTyping] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [lastTypingSent, setLastTypingSent] = useState(0);
  const [resolvedTeacherUserId, setResolvedTeacherUserId] = useState<number | null>(null);

  const mapBackendMessageToFrontend = (msg: ChatMessageResponse) => {
    return {
      sender: msg.mine ? 'student' as const : 'teacher' as const,
      text: msg.text || '',
      image: msg.imageUrl || undefined,
      time: new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: msg.status === 'READ' ? ('read' as const) : ('sent' as const),
      messageId: msg.messageId
    };
  };

  const [chatError, setChatError] = useState<string | null>(null);

  const isInitializingRef = useRef(false);

  // Initialize conversation and history
  useEffect(() => {
    const initChat = async () => {
      if (isInitializingRef.current) return;
      isInitializingRef.current = true;
      try {
        const activeUserId = user?.id || user?.userId;
        const teacherId = course.teacherProfile?.teacherId;
        
        let teacherUserId = course.teacherProfile?.userId;

        // If teacherUserId is not present, fetch full teacher profile to get their userId
        if (!teacherUserId && teacherId) {
          try {
            const fullTeacher = await profileService.getTeacherProfile(teacherId);
            teacherUserId = fullTeacher?.userId;
          } catch (profileErr) {
            console.warn('[Chat] Failed to fetch supplementary teacher profile:', profileErr);
          }
        }

        const participantId = teacherUserId || course.teacherProfile?.userId || 2;
        setResolvedTeacherUserId(participantId);

        if (activeUserId && participantId === activeUserId) {
          setChatError("Bạn là giảng viên của khóa học này. Không thể tự chat với chính mình.");
          return;
        }

        const conv = await chatService.getOrCreateConversation(participantId);
        setConversationId(conv.conversationId);

        const history = await chatService.getMessages(conv.conversationId);
        const reversed = [...history].reverse();
        setChatMessages(reversed.map(mapBackendMessageToFrontend));

        // Mark as read on enter
        await chatService.markAsRead(conv.conversationId);
      } catch (err) {
        console.error('[Chat] Failed to initialize chat:', err);
        setChatError("Không thể kết nối trò chuyện với giảng viên.");
      }
    };
    initChat();

    return () => {
      isInitializingRef.current = false;
    };
  }, [course.teacherProfile?.userId, course.teacherProfile?.teacherId, user]);

  // Subscribe to WebSocket events
  useEffect(() => {
    // 1. Subscribe to chat messages
    const unsubMessages = websocketService.addChatListener((msg: ChatMessageResponse) => {
      const currentUserId = user?.id || user?.userId;
      
      // Match by conversationId OR by sender/receiver if conversationId is not set yet
      const isBelongsToRoom = 
        (conversationId && msg.conversationId === conversationId) ||
        (!conversationId && resolvedTeacherUserId && (
          (msg.senderId === currentUserId && msg.receiverId === resolvedTeacherUserId) ||
          (msg.senderId === resolvedTeacherUserId && msg.receiverId === currentUserId)
        ));

      if (isBelongsToRoom) {
        if (!conversationId) {
          setConversationId(msg.conversationId);
        }
        setChatMessages(prev => {
          // If we already have this message ID, ignore it
          if (prev.some(m => m.messageId === msg.messageId)) return prev;

          // Attempt reconciliation: replace the optimistic temporary message with the real one
          const tempIdx = prev.findIndex(m => 
            m.messageId && m.messageId < 0 && 
            (msg.imageUrl ? m.image !== undefined : m.text === msg.text)
          );

          if (tempIdx > -1) {
            const updated = [...prev];
            updated[tempIdx] = mapBackendMessageToFrontend(msg);
            return updated;
          }

          return [...prev, mapBackendMessageToFrontend(msg)];
        });

        // If message is from teacher, mark as read
        if (!msg.mine) {
          chatService.markAsRead(msg.conversationId).catch(() => {});
        }
      }
    });

    // 2. Subscribe to typing indicators
    const unsubTyping = websocketService.addTypingListener((event: { conversationId: number; senderId: number; isTyping: boolean }) => {
      if (conversationId && event.conversationId === conversationId && event.senderId !== user?.id) {
        setIsTeacherTyping(event.isTyping);
      }
    });

    // 3. Subscribe to read statuses
    const unsubStatus = websocketService.addStatusListener((event: { conversationId: number; status: 'SENT' | 'READ'; readerId: number }) => {
      if (conversationId && event.conversationId === conversationId) {
        setChatMessages(prev =>
          prev.map(m =>
            m.sender === 'student'
              ? { ...m, status: event.status === 'READ' ? ('read' as const) : ('sent' as const) }
              : m
          )
        );
      }
    });

    return () => {
      if (unsubMessages) unsubMessages();
      if (unsubTyping) unsubTyping();
      if (unsubStatus) unsubStatus();
    };
  }, [conversationId, resolvedTeacherUserId, user?.id]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    // Optimistically render student's message
    const tempId = -Date.now();
    const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const tempMsg = {
      sender: 'student' as const,
      text: inputMessage,
      time: currentTime,
      status: 'sent' as const,
      messageId: tempId
    };
    setChatMessages(prev => [...prev, tempMsg]);

    const payload = conversationId
      ? { conversationId, text: inputMessage, imageUrl: null }
      : { recipientUserId: resolvedTeacherUserId || course.teacherProfile?.userId || 2, text: inputMessage, imageUrl: null };

    websocketService.send('/app/chat/send', payload);
    setInputMessage('');
  };

  const handleInputChange = (val: string) => {
    setInputMessage(val);
    if (!conversationId) return;

    const now = Date.now();
    if (now - lastTypingSent > 1500) {
      setLastTypingSent(now);
      websocketService.send('/app/chat/typing', {
        conversationId,
        isTyping: true
      });
    }
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Optimistically render student's image message
    const tempId = -Date.now();
    const tempUrl = URL.createObjectURL(file);
    const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const tempMsg = {
      sender: 'student' as const,
      text: '',
      image: tempUrl,
      time: currentTime,
      status: 'sent' as const,
      messageId: tempId
    };
    setChatMessages(prev => [...prev, tempMsg]);

    try {
      const imageUrl = await chatService.uploadImage(file);
      const payload = conversationId
        ? { conversationId, text: '', imageUrl }
        : { recipientUserId: resolvedTeacherUserId || course.teacherProfile?.userId || 2, text: '', imageUrl };

      websocketService.send('/app/chat/send', payload);
    } catch (err) {
      toast.error('Gửi ảnh thất bại: ' + (err as Error).message);
      // Remove temporary message on failure
      setChatMessages(prev => prev.filter(m => m.messageId !== tempId));
    }
    e.target.value = '';
  };

  // Custom Email Modal States
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [senderEmail, setSenderEmail] = useState(user?.email || "vanquy0604q@gmail.com");
  const [emailSubject, setEmailSubject] = useState(`[TOEIC Hero] Thắc mắc/Liên hệ về khóa học ${course.title}`);
  const [emailBody, setEmailBody] = useState('');
  const [isSendingEmail, setIsSendingEmail] = useState(false);

  const handleSendEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailBody.trim()) {
      toast.error("Vui lòng nhập nội dung email!");
      return;
    }

    setIsSendingEmail(true);

    const payload = {
      senderEmail: senderEmail,
      receiverEmail: course.teacherProfile?.email || `${course.teacher.toLowerCase().replace(/\s+/g, '')}@gmail.com`,
      subject: emailSubject,
      body: emailBody,
      timestamp: new Date().toISOString()
    };

    try {
      const res = await fetch("http://localhost:8080/api/emails/send-request", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.message || "Gửi email thất bại");
      }

      toast.success("Đã gửi yêu cầu email", { position: 'top-right' });
      setShowEmailModal(false);
      setEmailBody('');
    } catch (err: any) {
      toast.error(err.message || "Lỗi kết nối máy chủ gửi email");
    } finally {
      setIsSendingEmail(false);
    }
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    value = value.substring(0, 16);
    const matches = value.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length > 0) {
      setCardNumber(parts.join(' '));
    } else {
      setCardNumber(value);
    }
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 2) {
      value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }
    setCardExpiry(value.substring(0, 5));
  };

  const handleCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCardCvv(e.target.value.replace(/\D/g, '').substring(0, 3));
  };

  // Simulated Payment Checkout Process
  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (paymentMethod === 'visa') {
      if (!cardNumber || cardNumber.length < 19) {
        alert('Vui lòng nhập số thẻ Visa/Mastercard hợp lệ!');
        return;
      }
      if (!cardName.trim()) {
        alert('Vui lòng nhập tên chủ thẻ!');
        return;
      }
      if (!cardExpiry || cardExpiry.length < 5) {
        alert('Vui lòng nhập ngày hết hạn MM/YY!');
        return;
      }
      if (!cardCvv || cardCvv.length < 3) {
        alert('Vui lòng nhập mã bảo mật CVV!');
        return;
      }
    }

    setIsProcessing(true);
    setProcessingStep('Đang kết nối cổng thanh toán an toàn...');
    
    // Simulate transaction delay (exactly 3 seconds split)
    setTimeout(() => {
      setProcessingStep('Đang xác minh giao dịch tài khoản...');
      setTimeout(async () => {
        setProcessingStep('Giao dịch thành công! Đang đăng ký khóa học cho bạn...');

        const generatedTxId = 'TX' + Math.floor(100000000 + Math.random() * 900000000);

        // Try enroll — non-blocking, warn if fails but still proceed to success
        try {
          await courseService.enrollCourse(course.id);
        } catch (enrollErr: any) {
          console.warn('Đăng ký khóa học thất bại (không block UX):', enrollErr?.message);
        }

        // Fire invoice confirmation email in background (non-blocking)
        const confirmPayload = {
          studentEmail: user?.email || "vanquy0604q@gmail.com",
          studentName: user?.username || (user as any)?.name || "Học viên",
          courseId: course.id,
          courseTitle: course.title,
          price: course.promotionPrice !== undefined ? course.promotionPrice : displayPrice,
          teacherName: course.teacher,
          teacherEmail: course.teacherProfile?.email || `${course.teacher.toLowerCase().replace(/\s+/g, '')}@gmail.com`,
          transactionId: generatedTxId
        };
        fetch("http://localhost:8080/api/payments/confirm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(confirmPayload),
        }).catch((apiErr) => console.error("Lỗi gửi hóa đơn:", apiErr));

        // Always navigate to success screen
        setTransactionId(generatedTxId);
        setIsProcessing(false);
        setIsSuccess(true);
        toast.success("Thanh toán khóa học thành công!", { position: 'top-right' });
        onEnrollSuccess();
      }, 1000);
    }, 1000);
  };

  // Format weekdays list to Vietnamese readable string
  const formatWeekdays = (days?: string[]) => {
    if (!days || days.length === 0) return 'Tùy chỉnh theo yêu cầu';
    return days.map(d => WEEKDAY_MAP[d] || d).join(', ');
  };

  // Dynamic VietQR generator link
  // Format: https://img.vietqr.io/image/<BANK_ID>-<ACCOUNT_NO>-<TEMPLATE>.png?amount=<AMOUNT>&addInfo=<DESCRIPTION>&accountName=<ACCOUNT_NAME>
  const getVietQRUrl = () => {
    const bankId = 'ICB'; // VietinBank
    const accountNo = '10287349281';
    const amount = displayPrice;
    const addInfo = encodeURIComponent(`HEROPAY_${course.id}_${user?.id || 'GUEST'}`);
    const accountName = encodeURIComponent('CONG TY CO PHAN DAO TAO TOEIC HERO');
    return `https://img.vietqr.io/image/${bankId}-${accountNo}-print.png?amount=${amount}&addInfo=${addInfo}&accountName=${accountName}`;
  };

  // MoMo simulated QR link using static QR format
  const getMoMoQRUrl = () => {
    return `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(
      `2312-momo-transfer:0987654321?amount=${displayPrice}&message=HEROPAY_${course.id}_${user?.id || 'GUEST'}`
    )}`;
  };

  // Get objectives based on contentType
  const getCourseObjectives = (contentType: string) => {
    switch (contentType) {
      case 'VOCABULARY':
        return [
          'Học hơn 1000+ từ vựng TOEIC trọng tâm theo chủ đề chuyên sâu.',
          'Ghi nhớ lâu dài với phương pháp Flashcard thông minh và bài ôn tập chu kỳ AI.',
          'Phân tích ngữ cảnh sử dụng từ vựng trong Part 5, 6 và các chủ đề bài đọc Part 7.',
          'Nâng cao khả năng nghe hiểu nhanh các cụm từ đồng nghĩa phổ biến.'
        ];
      case 'GRAMMAR':
        return [
          'Hệ thống hóa toàn bộ 25 chủ điểm ngữ pháp chắc chắn xuất hiện trong đề thi.',
          'Nắm vững quy tắc chia động từ, mệnh đề quan hệ, câu điều kiện, cấu trúc so sánh.',
          'Mẹo giải nhanh các câu ngữ pháp khó chỉ trong 10 giây/câu.',
          'Bài tập tự động có giải thích chi tiết đáp án giúp sửa lỗi sai ngay lập tức.'
        ];
      case 'LISTENING':
        return [
          'Luyện nghe hiểu Part 1-4 chuyên sâu với đa dạng giọng đọc (Anh, Mỹ, Úc, Canada).',
          'Kỹ thuật bắt từ khóa (Keywords) và phân tích bẫy âm thanh tương tự.',
          'Phương pháp nghe chép chính tả cá nhân hóa giúp tăng tốc phản xạ nghe.',
          'Tăng band điểm nghe hiệu quả từ mất gốc lên 400+ điểm nghe.'
        ];
      case 'READING':
        return [
          'Kỹ năng Skimming và Scanning vượt trội cho bài đọc dài Part 7.',
          'Quản lý thời gian tối ưu cho phần đọc hiểu, tránh bỏ sót câu hỏi.',
          'Phân tích chiến thuật chọn đáp án đúng cho các dạng câu hỏi thông tin, suy luận.',
          'Giải quyết dứt điểm các dạng bài đọc một đoạn văn, hai đoạn văn và ba đoạn văn.'
        ];
      case 'FULL_SKILL':
      default:
        return [
          'Nắm vững toàn bộ cấu trúc đề thi TOEIC format mới nhất cả 7 phần.',
          'Xây dựng lộ trình ôn tập cá nhân hóa, tối ưu hóa điểm số trong thời gian ngắn nhất.',
          'Chiến thuật phân bổ thời gian làm bài thực tế để hoàn thành 200 câu hỏi.',
          'Được luyện tập với 20+ đề thi thử chuẩn cấu trúc IIG kèm giải thích chi tiết.'
        ];
    }
  };

  const objectives = getCourseObjectives(course.contentType);

  let parsedRequirements: string[] = [];
  try {
    if (course.requirements) {
      const parsed = JSON.parse(course.requirements);
      parsedRequirements = Array.isArray(parsed) ? parsed : [course.requirements];
    }
  } catch (e) {
    parsedRequirements = course.requirements ? [course.requirements] : [];
  }

  const renderEmailModal = () => {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-fadeIn">
        <div className="bg-white border border-slate-200 rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-scaleIn text-left">
          {/* Modal Header */}
          <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50">
            <div className="flex items-center gap-2">
              <Mail className="w-5 h-5 text-[#6D4AFF]" />
              <h3 className="font-bold text-slate-800 text-[15px]">Gửi Email cho Giảng viên</h3>
            </div>
            <button 
              type="button"
              onClick={() => setShowEmailModal(false)}
              className="p-1.5 hover:bg-slate-200 text-slate-400 hover:text-slate-600 rounded-full transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Modal Form */}
          <form onSubmit={handleSendEmailSubmit} className="p-5 space-y-4">
            {/* Sender & Receiver Row */}
            <div className="grid grid-cols-2 gap-3.5">
              <div className="space-y-1 text-[11.5px] text-left">
                <label className="font-bold text-slate-500 uppercase tracking-wide">Người gửi (Học viên) *</label>
                <input 
                  type="email" 
                  value={senderEmail} 
                  onChange={(e) => setSenderEmail(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-slate-800 font-medium outline-none focus:border-[#6D4AFF] transition text-[12px]" 
                  required
                />
              </div>
              <div className="space-y-1 text-[11.5px] text-left">
                <label className="font-bold text-slate-500 uppercase tracking-wide">Người nhận (Giảng viên)</label>
                <input 
                  type="email" 
                  value={course.teacherProfile?.email || `${course.teacher.toLowerCase().replace(/\s+/g, '')}@gmail.com`} 
                  disabled 
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-500 font-medium outline-none cursor-not-allowed text-[12px]" 
                />
              </div>
            </div>

            {/* Subject Field */}
            <div className="space-y-1 text-[11.5px] text-left">
              <label className="font-bold text-slate-500 uppercase tracking-wide">Tiêu đề email</label>
              <input 
                type="text" 
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
                placeholder="Nhập tiêu đề email..." 
                className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-slate-800 font-medium outline-none focus:border-[#6D4AFF] transition text-[12px]" 
                required
              />
            </div>

            {/* Body Field */}
            <div className="space-y-1 text-[11.5px] text-left">
              <label className="font-bold text-slate-500 uppercase tracking-wide">Nội dung thư</label>
              <textarea 
                value={emailBody}
                onChange={(e) => setEmailBody(e.target.value)}
                placeholder="Nhập nội dung thư gửi đến Giảng viên (ví dụ: thắc mắc về lịch học, tài liệu khóa học...)" 
                rows={6}
                className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-slate-800 font-medium outline-none focus:border-[#6D4AFF] transition text-[12px] resize-none" 
                required
              ></textarea>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2.5 justify-end pt-3 border-t border-slate-100">
              <button 
                type="button"
                onClick={() => setShowEmailModal(false)}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold text-[12px] rounded-lg cursor-pointer transition active:scale-95 duration-100"
              >
                Hủy
              </button>
              <button 
                type="submit"
                disabled={isSendingEmail}
                className="px-4 py-2 bg-[#6D4AFF] hover:bg-[#5A3EE3] disabled:bg-purple-300 text-white font-bold text-[12px] rounded-lg cursor-pointer shadow-md transition active:scale-95 duration-100 flex items-center gap-1.5"
              >
                {isSendingEmail ? (
                  <>
                    <div className="w-3.5 h-3.5 rounded-full border-2 border-white/20 border-t-white animate-spin" />
                    Đang gửi...
                  </>
                ) : (
                  <>
                    <Send className="w-3 h-3 stroke-[2.5]" />
                    Gửi Email
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  // Processing Modal / Overlay
  if (isProcessing) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center min-h-[500px] p-6 bg-white border border-[#E5E7EB] rounded-[20px] shadow-premium text-center space-y-6 animate-fadeIn">
        <div className="relative w-20 h-20">
          <div className="absolute inset-0 rounded-full border-4 border-[#6D4AFF]/10 border-t-[#6D4AFF] animate-spin" />
          <div className="absolute inset-2 bg-purple-50 rounded-full flex items-center justify-center">
            <ShieldCheck className="w-8 h-8 text-[#6D4AFF]" />
          </div>
        </div>
        <div className="space-y-2">
          <h3 className="text-xl font-bold text-[#111827]">Giao dịch đang được xử lý</h3>
          <p className="text-sm text-[#6B7280] max-w-md mx-auto">{processingStep}</p>
        </div>
        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-[12px] text-xs text-[#6B7280] flex items-center gap-2 max-w-sm mx-auto">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
          Mã hóa bảo mật 256-bit SSL bảo vệ tuyệt đối thông tin của bạn
        </div>
      </div>
    );
  }

  // Success State Page
  if (isSuccess) {
    return (
      <>
        <div className="flex-grow flex flex-col items-center justify-center min-h-[500px] p-8 bg-white border border-[#E5E7EB] rounded-xl shadow-premium text-center space-y-4 animate-fadeIn relative">
        {/* Top action bar */}
        <div className="flex items-center justify-between w-full max-w-4xl">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-emerald-600 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse inline-block"></span>
              Thanh toán thành công
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={onBack}
              className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-full transition cursor-pointer active:scale-90"
              title="Đóng"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Split Grid for Teacher Contact Box (Left) & Chat Messaging Box (Right) */}
        <div className="flex flex-col md:flex-row gap-6 w-full max-w-4xl items-start">
          
          {/* Left Column: Teacher Contact Card (238px) */}
          <div className="w-full md:w-[238px] shrink-0 bg-white border border-slate-200 rounded-xl p-4 text-left space-y-3 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-16 h-16 bg-purple-500/5 rounded-full blur-xl pointer-events-none"></div>
            
            <div className="space-y-3">
              <div className="flex items-center gap-1.5 pb-2 border-b border-slate-100">
                <Users className="w-4 h-4 text-[#6D4AFF] stroke-[1.8]" />
                <h4 className="text-[12.5px] font-bold text-slate-800">Thông tin Giảng viên</h4>
              </div>
              
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-full bg-purple-100 border border-purple-200 flex items-center justify-center font-bold text-[#6D4AFF] text-[12px] uppercase overflow-hidden shrink-0 shadow-sm">
                  {course.teacherProfile?.avatar ? (
                    <img src={course.teacherProfile.avatar} alt={course.teacher} className="w-full h-full object-cover" />
                  ) : (
                    course.teacher.slice(0, 2)
                  )}
                </div>
                <div className="text-left leading-tight">
                  <h5 className="font-bold text-[13px] text-slate-800">{course.teacher}</h5>
                  <p className="text-[10px] text-slate-400 mt-0.5 font-medium">{course.teacherProfile?.degree || 'Giảng viên chuyên môn'}</p>
                </div>
              </div>
              
              <p className="text-[11.5px] text-slate-500 leading-relaxed">
                Liên hệ trực tiếp với Giảng viên để được hỗ trợ nhanh nhất:
              </p>
              
              <div className="space-y-2 pt-1">
                {/* Email row */}
                <div className="flex items-center gap-2 p-1.5 px-2 bg-slate-50 border border-slate-100 rounded-lg">
                  <Mail className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span className="text-[11px] font-semibold text-slate-700 truncate flex-1 min-w-0 text-left" title={course.teacherProfile?.email || `${course.teacher.toLowerCase().replace(/\s+/g, '')}@gmail.com`}>
                    {course.teacherProfile?.email || `${course.teacher.toLowerCase().replace(/\s+/g, '')}@gmail.com`}
                  </span>
                </div>

                {/* Phone row */}
                <div className="flex items-center gap-2 p-1.5 px-2 bg-slate-50 border border-slate-100 rounded-lg">
                  <Phone className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span className="text-[11px] font-semibold text-slate-700 truncate flex-1 min-w-0 text-left">
                    {course.teacherProfile?.phoneNumber || '0868049500'}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-3 flex gap-2">
              <button 
                onClick={() => setShowEmailModal(true)}
                className="flex-1 bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-700 text-[10.5px] font-bold py-1.5 rounded-lg text-center shadow-sm transition active:scale-95 duration-100 block cursor-pointer"
              >
                Gửi Email
              </button>
              <a 
                href={`tel:${course.teacherProfile?.phoneNumber || '0868049500'}`}
                className="flex-1 bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white text-[10.5px] font-bold py-1.5 rounded-lg text-center shadow-md transition active:scale-95 duration-100 block"
              >
                Gọi điện ngay
              </a>
            </div>
          </div>

          {/* Right Column: Chat Messenger Simulator with Teacher (fluid flex-grow) */}
          <div className="flex-1 w-full bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between h-[520px] relative overflow-hidden">
            {/* Header */}
            <div className="flex items-center gap-2.5 pb-2.5 border-b border-slate-100 shrink-0">
              <div className="relative">
                <div className="h-9 w-9 rounded-full bg-purple-100 border border-purple-200 flex items-center justify-center font-bold text-[#6D4AFF] text-[13px] uppercase overflow-hidden shrink-0">
                  {course.teacherProfile?.avatar ? (
                    <img src={course.teacherProfile.avatar} alt={course.teacher} className="w-full h-full object-cover" />
                  ) : (
                    course.teacher.slice(0, 2)
                  )}
                </div>
                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 border-2 border-white animate-pulse"></span>
              </div>
              <div className="text-left leading-tight">
                <h5 className="font-bold text-[13.5px] text-slate-800">{course.teacher}</h5>
                <span className="text-[10px] text-emerald-500 font-semibold tracking-wide flex items-center gap-1 select-none">
                  Đang hoạt động
                </span>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-grow overflow-y-auto p-3 bg-slate-50 rounded-xl space-y-3 mt-3 scrollbar-thin text-left flex flex-col">
              {chatError ? (
                <div className="flex-grow flex flex-col items-center justify-center text-center p-6 space-y-2.5">
                  <div className="text-3xl text-purple-400 animate-pulse">💬</div>
                  <p className="text-[12px] text-slate-500 font-bold leading-relaxed max-w-[280px]">{chatError}</p>
                </div>
              ) : (
                <>
                  {/* Teacher initial greeting bubble */}
                  <div className="flex items-start gap-2 max-w-[85%]">
                    <div className="h-6 w-6 rounded-full bg-purple-100 text-[#6D4AFF] font-bold text-[9px] uppercase flex items-center justify-center shrink-0 overflow-hidden border border-purple-200">
                      {course.teacherProfile?.avatar ? (
                        <img src={course.teacherProfile.avatar} alt={course.teacher} className="w-full h-full object-cover" />
                      ) : (
                        course.teacher.slice(0, 2)
                      )}
                    </div>
                    <div className="bg-white border border-slate-150 rounded-2xl rounded-tl-none p-2.5 shadow-sm text-left">
                      <p className="text-[11.5px] text-slate-700 leading-relaxed">
                        Chào em! Cảm ơn em đã đăng ký khóa học <strong className="text-[#6D4AFF]">{course.title}</strong>. Thầy đã nhận được học phí của em. 
                      </p>
                      <p className="text-[11.5px] text-slate-700 leading-relaxed mt-1">
                        Hãy gửi tin nhắn tại đây nếu em cần nhận link lớp học hoặc cần thầy hỗ trợ thêm nhé! 🎓
                      </p>
                      <span className="text-[8.5px] text-slate-400 font-mono block mt-1 text-right select-none">Hệ thống</span>
                    </div>
                  </div>

                  {/* Dynamic messages */}
                  {chatMessages.map((msg, index) => {
                    const isStudent = msg.sender === 'student';
                    return (
                      <div key={index} className={`flex items-start gap-2 max-w-[85%] ${isStudent ? 'ml-auto justify-end' : ''}`}>
                        {!isStudent && (
                          <div className="h-6 w-6 rounded-full bg-purple-100 text-[#6D4AFF] font-bold text-[9px] uppercase flex items-center justify-center shrink-0 overflow-hidden border border-purple-200">
                            {course.teacherProfile?.avatar ? (
                              <img src={course.teacherProfile.avatar} alt={course.teacher} className="w-full h-full object-cover" />
                            ) : (
                              course.teacher.slice(0, 2)
                            )}
                          </div>
                        )}
                        <div className={`p-2.5 rounded-2xl shadow-sm text-left ${
                          isStudent 
                            ? 'bg-[#6D4AFF] text-white rounded-tr-none' 
                            : 'bg-white border border-slate-150 rounded-tl-none text-slate-700'
                        }`}>
                          {msg.image ? (
                            <div className="space-y-1">
                              <img 
                                src={msg.image} 
                                alt="Attached" 
                                className="max-w-[200px] rounded-lg border border-slate-100/10 object-contain max-h-[150px] cursor-pointer hover:opacity-95 transition" 
                                onClick={() => {
                                  const w = window.open();
                                  if (w) w.document.write(`<img src="${msg.image}" style="max-width:100%; max-height:100vh; display:block; margin:auto;" />`);
                                }}
                              />
                              {msg.text && <p className="text-[11.5px] leading-relaxed whitespace-pre-wrap mt-1">{msg.text}</p>}
                            </div>
                          ) : (
                            <p className="text-[11.5px] leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                          )}
                          
                          <div className="flex items-center justify-between gap-3 mt-1.5 select-none">
                            <span className={`text-[8px] font-mono leading-none ${isStudent ? 'text-purple-200' : 'text-slate-400'}`}>
                              {msg.time}
                            </span>
                            {isStudent && msg.status && (
                              <span className="text-[8px] font-extrabold tracking-wide uppercase leading-none text-purple-200">
                                {msg.status === 'read' ? 'Đã xem' : 'Đã gửi'}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {/* Typing indicator */}
                  {isTeacherTyping && (
                    <div className="flex items-start gap-2 max-w-[85%] animate-pulse">
                      <div className="h-6 w-6 rounded-full bg-purple-100 text-[#6D4AFF] font-bold text-[9px] uppercase flex items-center justify-center shrink-0 overflow-hidden border border-purple-200">
                        {course.teacherProfile?.avatar ? (
                          <img src={course.teacherProfile.avatar} alt={course.teacher} className="w-full h-full object-cover" />
                        ) : (
                          course.teacher.slice(0, 2)
                        )}
                      </div>
                      <div className="bg-white border border-slate-150 rounded-2xl rounded-tl-none p-3 shadow-sm flex flex-col gap-1 bg-white text-left">
                        <span className="text-[8px] text-[#6D4AFF] font-bold select-none uppercase tracking-wider">Thầy đang soạn tin...</span>
                        <div className="flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#6D4AFF] animate-bounce duration-300" style={{ animationDelay: '0ms' }} />
                          <span className="w-1.5 h-1.5 rounded-full bg-[#6D4AFF] animate-bounce duration-300" style={{ animationDelay: '150ms' }} />
                          <span className="w-1.5 h-1.5 rounded-full bg-[#6D4AFF] animate-bounce duration-300" style={{ animationDelay: '300ms' }} />
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Input field */}
            {!chatError && (
              <form onSubmit={handleSendMessage} className="flex items-center gap-2 mt-3 pt-2 border-t border-slate-100 shrink-0 relative">
                {/* Hidden file input for image attachment */}
                <input 
                  type="file" 
                  id="chat-image-input" 
                  accept="image/*" 
                  onChange={handleImageChange} 
                  className="hidden" 
                />
                <button 
                  type="button"
                  onClick={() => document.getElementById('chat-image-input')?.click()}
                  className="h-8.5 w-8.5 text-slate-400 hover:text-[#6D4AFF] flex items-center justify-center rounded-xl transition cursor-pointer hover:bg-slate-100 shrink-0"
                  title="Đính kèm ảnh"
                >
                  <Image className="w-4.5 h-4.5 stroke-[2]" />
                </button>

                {/* Emoji Picker Button */}
                <div className="relative shrink-0">
                  <button 
                    type="button"
                    onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                    className={`h-8.5 w-8.5 flex items-center justify-center rounded-xl transition cursor-pointer hover:bg-slate-100 ${showEmojiPicker ? 'text-[#6D4AFF]' : 'text-slate-400 hover:text-slate-650'}`}
                    title="Thêm biểu tượng cảm xúc"
                  >
                    <Smile className="w-4.5 h-4.5 stroke-[2]" />
                  </button>
                  {showEmojiPicker && (
                    <div className="absolute bottom-10 left-0 bg-white border border-slate-200 rounded-xl shadow-xl p-2 grid grid-cols-4 gap-1 z-50 w-36 animate-fadeIn">
                      {['👍', '❤️', '😊', '🎓', '🙏', '🤔', '😂', '🔥'].map(emoji => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => {
                            setInputMessage(prev => prev + emoji);
                            setShowEmojiPicker(false);
                          }}
                          className="text-[16px] p-1.5 hover:bg-slate-100 rounded cursor-pointer transition text-center"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <input 
                  type="text" 
                  value={inputMessage}
                  onChange={(e) => handleInputChange(e.target.value)}
                  placeholder="Nhập lời nhắn gửi Giảng viên..." 
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-[12px] text-slate-800 placeholder-slate-400 outline-none focus:border-[#6D4AFF] transition"
                />
                <button 
                  type="submit"
                  className="h-8.5 w-8.5 bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white flex items-center justify-center rounded-xl transition cursor-pointer active:scale-95 shadow-sm shrink-0"
                >
                  <Send className="w-3.5 h-3.5 stroke-[2]" />
                </button>
              </form>
            )}
          </div>
        </div>
        </div>
        {showEmailModal && renderEmailModal()}
      </>
    );
  }

  return (
    <div className="space-y-6 text-left animate-fadeIn">
      {/* Header Row */}
      <div className="flex items-center gap-3">
        <button 
          onClick={onBack}
          className="p-2 bg-white border border-[#E5E7EB] hover:bg-slate-50 text-[#4B5563] rounded-xl transition shadow-sm cursor-pointer active:scale-95 shrink-0"
          title="Quay lại"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-xl md:text-2xl font-black text-[#111827] tracking-tight">
            Thông tin & Thanh toán Khóa học
          </h2>
          <p className="text-xs text-[#6B7280]">Đăng ký lịch học và hoàn tất thanh toán để vào lớp</p>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Side: Course Details & Schedule (7 columns) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Main Info Card */}
          <div className="bg-white border border-[#E5E7EB] rounded-[20px] shadow-premium overflow-hidden">
            {/* Banner Cover */}
            <div className="h-44 relative bg-slate-900 overflow-hidden flex items-center justify-center">
              <img 
                src={course.imageUrl} 
                alt={course.title} 
                className="absolute inset-0 w-full h-full object-cover opacity-80"
                onError={(e) => { e.currentTarget.src = '/toeic_600_cover.svg'; }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
              <div className="absolute bottom-4 left-5 right-5 text-left text-white space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider bg-[#6D4AFF] px-2.5 py-0.5 rounded-full shadow-sm">
                  Mục tiêu {course.toeicBand}
                </span>
                <h3 className="text-lg md:text-xl font-black truncate">{course.title}</h3>
              </div>
            </div>

            {/* Inner description content */}
            <div className="p-6 space-y-5">
              {/* Short stats */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#4B5563]">
                <span className="flex items-center gap-1.5 font-semibold">
                  <Clock className="w-4 h-4 text-[#6D4AFF]" />
                  ⏱ {course.durationHours} giờ học tập
                </span>
                <span className="flex items-center gap-1.5 font-semibold">
                  <Users className="w-4 h-4 text-[#6D4AFF]" />
                  👥 {course.studentsCount || course.enrolledStudents?.length || 0} học viên đang học
                </span>
                <span className="flex items-center gap-1.5 font-semibold">
                  <Award className="w-4 h-4 text-[#6D4AFF]" />
                  ★ {course.rating || 4.8} / 5.0 đánh giá
                </span>
              </div>

              {/* Description box */}
              <div className="space-y-1.5">
                <h4 className="text-[15px] font-bold text-[#111827]">Giới thiệu khóa học</h4>
                <p className="text-[13px] text-[#4B5563] leading-relaxed whitespace-pre-line">
                  {course.description}
                </p>
              </div>

              {/* Requirements & Target */}
              {parsedRequirements.length > 0 && (
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                  <h4 className="text-[13.5px] font-bold text-[#111827]">Yêu cầu đầu vào</h4>
                  <ul className="list-disc pl-5 text-[12.5px] text-[#4B5563] space-y-1">
                    {parsedRequirements.map((req, idx) => (
                      <li key={idx}>{req}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Schedule widget details */}
          <div className="bg-white border border-[#E5E7EB] rounded-[20px] p-6 shadow-premium space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Calendar className="w-5 h-5 text-[#6D4AFF]" />
              <h4 className="text-[16px] font-bold text-[#111827]">Thông tin Lịch học & Khung giờ</h4>
            </div>

            {course.schedule ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Delivery Mode */}
                <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div className="mt-0.5 shrink-0 text-[#6D4AFF]">
                    {course.schedule.deliveryMode === 'ONLINE' ? (
                      <Video className="w-4 h-4" />
                    ) : (
                      <MapPin className="w-4 h-4" />
                    )}
                  </div>
                  <div className="text-left space-y-0.5">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Hình thức học</p>
                    <p className="text-[13px] font-bold text-[#111827]">
                      {DELIVERY_MODE_MAP[course.schedule.deliveryMode] || course.schedule.deliveryMode}
                    </p>
                    {course.schedule.deliveryMode === 'ONLINE' ? (
                      <p className="text-[11px] text-slate-500 italic mt-0.5">Link Zoom/Meet cung cấp sau khi thanh toán</p>
                    ) : (
                      <p className="text-[11px] text-slate-500 mt-0.5 font-medium">
                        📍 {course.schedule.location || 'Tại cơ sở chính của trung tâm'}
                      </p>
                    )}
                  </div>
                </div>

                {/* Days of week */}
                <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                  <Calendar className="w-4 h-4 text-[#6D4AFF] mt-0.5 shrink-0" />
                  <div className="text-left space-y-0.5">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Các ngày trong tuần</p>
                    <p className="text-[13px] font-bold text-[#111827]">
                      {formatWeekdays(course.schedule.weekdays)}
                    </p>
                    <p className="text-[11px] text-slate-500">Lịch học cố định hàng tuần</p>
                  </div>
                </div>

                {/* Shifts & Time */}
                <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                  <Clock className="w-4 h-4 text-[#6D4AFF] mt-0.5 shrink-0" />
                  <div className="text-left space-y-0.5">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Ca học & Giờ học</p>
                    <p className="text-[13px] font-bold text-[#111827]">
                      {SHIFT_MAP[course.schedule.shift] || course.schedule.shift}: {course.schedule.startTime.substring(0, 5)} - {course.schedule.endTime.substring(0, 5)}
                    </p>
                    <p className="text-[11px] text-slate-500">Mỗi buổi kéo dài 1.5 - 2 tiếng</p>
                  </div>
                </div>

                {/* Start Date & End Date */}
                <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                  <Calendar className="w-4 h-4 text-[#6D4AFF] mt-0.5 shrink-0" />
                  <div className="text-left space-y-0.5">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Khóa học diễn ra</p>
                    <p className="text-[13px] font-bold text-[#111827]">
                      Từ {course.schedule.startDate} đến {course.schedule.endDate}
                    </p>
                    <p className="text-[11px] text-slate-500">Sĩ số tối đa: {course.schedule.maxStudents} học viên/lớp</p>
                  </div>
                </div>
              </div>
            ) : (
              // Fallback Mock Schedule Box for older data
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                  <Video className="w-4 h-4 text-[#6D4AFF] mt-0.5 shrink-0" />
                  <div className="text-left space-y-0.5">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Hình thức học</p>
                    <p className="text-[13px] font-bold text-[#111827]">Trực tuyến (Qua Zoom/Google Meet)</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                  <Calendar className="w-4 h-4 text-[#6D4AFF] mt-0.5 shrink-0" />
                  <div className="text-left space-y-0.5">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Các ngày trong tuần</p>
                    <p className="text-[13px] font-bold text-[#111827]">Thứ 2, Thứ 4, Thứ 6</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                  <Clock className="w-4 h-4 text-[#6D4AFF] mt-0.5 shrink-0" />
                  <div className="text-left space-y-0.5">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Ca học & Giờ học</p>
                    <p className="text-[13px] font-bold text-[#111827]">Ca Tối: 19:30 - 21:00</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                  <Calendar className="w-4 h-4 text-[#6D4AFF] mt-0.5 shrink-0" />
                  <div className="text-left space-y-0.5">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Thời gian khóa học</p>
                    <p className="text-[13px] font-bold text-[#111827]">Khai giảng từ đầu tuần tới (Học 2 tháng)</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Teacher Profile Section */}
          {course.teacherProfile ? (
            <div className="bg-white border border-[#E5E7EB] rounded-[20px] p-6 shadow-premium space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <GraduationCap className="w-5 h-5 text-[#6D4AFF]" />
                <h4 className="text-[16px] font-bold text-[#111827]">Thông tin Giảng viên</h4>
              </div>
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
                <div className="h-16 w-16 rounded-full bg-purple-100 border border-purple-200 flex items-center justify-center font-bold text-[#6D4AFF] text-lg uppercase shrink-0 shadow-sm overflow-hidden">
                  {course.teacherProfile.avatar ? (
                    <img src={course.teacherProfile.avatar} alt={course.teacher} className="w-full h-full object-cover" />
                  ) : (
                    course.teacher.slice(0, 2)
                  )}
                </div>
                <div className="text-center sm:text-left space-y-1.5 flex-grow">
                  <h5 className="font-bold text-[#111827] text-[15px]">{course.teacherProfile.fullName || course.teacher}</h5>
                  <p className="text-xs text-[#6B7280] font-medium leading-relaxed">
                    🎓 {course.teacherProfile.degree || 'Thạc sĩ Ngôn ngữ Anh'} • Trực thuộc trường {course.teacherProfile.university || 'Đại học Sư phạm Ngoại ngữ'}
                  </p>
                  <p className="text-xs text-[#4B5563] leading-relaxed">
                    {course.teacherProfile.bio || 'Giảng viên chuyên môn cao với hơn 5 năm kinh nghiệm luyện thi TOEIC chuyên sâu. Cam kết giúp sinh viên và người đi làm bứt phá band điểm từ mất gốc lên 650+ điểm trong thời gian nhanh nhất.'}
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1 justify-center sm:justify-start">
                    {(course.teacherProfile.certifications || ['TOEIC 990', 'TESOL Certified']).map((cert, index) => (
                      <span key={index} className="text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-200 bg-emerald-50 text-emerald-600 shadow-sm">
                        ★ {cert}
                      </span>
                    ))}
                  </div>
                  <div className="pt-2 flex justify-center sm:justify-start">
                    <button 
                      type="button"
                      onClick={() => setShowEmailModal(true)}
                      className="bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-700 text-[11px] font-bold px-4 py-1.5 rounded-lg shadow-sm transition active:scale-95 duration-100 cursor-pointer"
                    >
                      Gửi Email cho Giảng viên
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            // Fallback teacher profile
            <div className="bg-white border border-[#E5E7EB] rounded-[20px] p-6 shadow-premium space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <GraduationCap className="w-5 h-5 text-[#6D4AFF]" />
                <h4 className="text-[16px] font-bold text-[#111827]">Thông tin Giảng viên</h4>
              </div>
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-full bg-purple-100 border border-purple-200 flex items-center justify-center font-bold text-[#6D4AFF] text-md uppercase shrink-0">
                  {course.teacher.slice(0, 2)}
                </div>
                <div className="text-left space-y-1">
                  <h5 className="font-bold text-[#111827] text-[15px]">{course.teacher}</h5>
                  <p className="text-xs text-[#6B7280]">Đạt chứng chỉ TOEIC 990, TESOL đào tạo Tiếng Anh quốc tế.</p>
                  <p className="text-[12.5px] text-[#4B5563] leading-snug">
                    Giảng viên TOEIC kỳ cựu với nhiều năm giảng dạy trực tiếp tại các trung tâm lớn.
                  </p>
                  <div className="pt-2">
                    <button 
                      type="button"
                      onClick={() => setShowEmailModal(true)}
                      className="bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-700 text-[11px] font-bold px-4 py-1.5 rounded-lg shadow-sm transition active:scale-95 duration-100 cursor-pointer"
                    >
                      Gửi Email cho Giảng viên
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Objectives Card */}
          <div className="bg-white border border-[#E5E7EB] rounded-[20px] p-6 shadow-premium space-y-3">
            <h4 className="text-[15px] font-bold text-[#111827]">Mục tiêu và Lợi ích khóa học</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {objectives.map((obj, index) => (
                <div key={index} className="flex items-start gap-2.5 text-[12.5px] text-[#4B5563] leading-relaxed">
                  <span className="text-[#6D4AFF] font-bold text-[14px] shrink-0">✓</span>
                  <span>{obj}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Payment Form & Checkout box (5 columns) */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-6">
          <div className="bg-white border border-[#E5E7EB] rounded-[20px] p-6 shadow-premium space-y-5">
            <h4 className="text-[16px] font-black text-[#111827] border-b border-slate-100 pb-3">Đơn hàng thanh toán</h4>
            
            {/* Price breakdown widget */}
            <div className="space-y-3.5 text-[13px] text-[#4B5563] bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <div className="flex justify-between items-center">
                <span>Tên khóa học</span>
                <span className="font-bold text-[#111827] truncate max-w-[180px]">{course.title}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Học phí gốc</span>
                <span className="line-through text-slate-400 font-mono">
                  {displayOriginalPrice.toLocaleString('vi-VN')}đ
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span>Ưu đãi áp dụng (AI discount)</span>
                <span className="text-emerald-600 font-bold">- {(displayOriginalPrice - displayPrice).toLocaleString('vi-VN')}đ</span>
              </div>
              <div className="flex justify-between items-center pt-2.5 border-t border-slate-200">
                <span className="font-bold text-slate-700">Tổng tiền cần trả</span>
                <span className="text-[18px] font-black text-[#6D4AFF] font-mono">
                  {displayPrice.toLocaleString('vi-VN')}đ
                </span>
              </div>
            </div>

            {/* Payment Method Selector Tabs */}
            <div className="space-y-3">
              <p className="text-xs font-bold text-[#111827] uppercase tracking-wider">Phương thức thanh toán</p>
              
              <div className="grid grid-cols-3 gap-2.5">
                {/* Bank */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod('bank')}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition cursor-pointer active:scale-95 ${
                    paymentMethod === 'bank'
                      ? 'border-[#6D4AFF] bg-purple-50/50 text-[#6D4AFF]'
                      : 'border-slate-200 hover:border-slate-300 text-slate-600 hover:text-slate-800'
                  }`}
                >
                  <Building className="w-5 h-5 mb-1.5" />
                  <span className="text-[10px] font-bold leading-tight">Chuyển khoản</span>
                </button>

                {/* MoMo */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod('momo')}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition cursor-pointer active:scale-95 ${
                    paymentMethod === 'momo'
                      ? 'border-[#6D4AFF] bg-purple-50/50 text-[#6D4AFF]'
                      : 'border-slate-200 hover:border-slate-300 text-slate-600 hover:text-slate-800'
                  }`}
                >
                  <Wallet className="w-5 h-5 mb-1.5" />
                  <span className="text-[10px] font-bold leading-tight">Ví MoMo</span>
                </button>

                {/* Visa */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod('visa')}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition cursor-pointer active:scale-95 ${
                    paymentMethod === 'visa'
                      ? 'border-[#6D4AFF] bg-purple-50/50 text-[#6D4AFF]'
                      : 'border-slate-200 hover:border-slate-300 text-slate-600 hover:text-slate-800'
                  }`}
                >
                  <CreditCard className="w-5 h-5 mb-1.5" />
                  <span className="text-[10px] font-bold leading-tight">Thẻ Visa</span>
                </button>
              </div>
            </div>

            {/* Payment Details Form */}
            <form onSubmit={handlePaymentSubmit} className="space-y-4">
              
              {/* Method 1: Banking */}
              {paymentMethod === 'bank' && (
                <div className="space-y-4 animate-fadeIn">
                  <div className="flex flex-col items-center p-3.5 border border-purple-100 bg-purple-50/20 rounded-2xl text-center space-y-3">
                    <img 
                      src={getVietQRUrl()} 
                      alt="VietQR Bank Transfer" 
                      className="w-48 h-48 object-contain rounded-lg border border-slate-200 bg-white p-1"
                    />
                    <p className="text-[11px] text-slate-500 leading-normal max-w-[240px]">
                      Quét mã QR bằng ứng dụng ngân hàng bất kỳ để tự động điền toàn bộ thông tin.
                    </p>
                  </div>

                  <div className="space-y-2.5 text-xs text-[#4B5563] border border-slate-200/80 p-3.5 rounded-2xl bg-white shadow-sm">
                    <div className="flex justify-between items-center py-1">
                      <span className="text-slate-500 font-medium">Ngân hàng</span>
                      <span className="font-bold text-[#111827]">VietinBank</span>
                    </div>
                    <div className="flex justify-between items-center py-1">
                      <span className="text-slate-500 font-medium">Số tài khoản</span>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-[#111827] font-mono">10287349281</span>
                        <button 
                          type="button" 
                          onClick={() => {
                            navigator.clipboard.writeText('10287349281');
                            alert('Đã copy số tài khoản!');
                          }}
                          className="text-[10px] bg-slate-100 hover:bg-slate-200 px-1.5 py-0.5 rounded text-[#6D4AFF] font-bold cursor-pointer transition"
                        >
                          Copy
                        </button>
                      </div>
                    </div>
                    <div className="flex justify-between items-center py-1">
                      <span className="text-slate-500 font-medium">Tên tài khoản</span>
                      <span className="font-bold text-[#111827]">CTCP DAO TAO TOEIC HERO</span>
                    </div>
                    <div className="flex justify-between items-center py-1">
                      <span className="text-slate-500 font-medium">Số tiền chuyển</span>
                      <span className="font-bold text-[#6D4AFF] font-mono">{displayPrice.toLocaleString()}đ</span>
                    </div>
                    <div className="flex justify-between items-start py-1">
                      <span className="text-slate-500 font-medium mt-0.5">Nội dung chuyển</span>
                      <div className="flex flex-col items-end gap-1">
                        <span className="font-mono font-bold text-[#111827] bg-yellow-50 px-2 py-0.5 rounded border border-yellow-200">
                          {`HEROPAY_${course.id}_${user?.id || 'GUEST'}`}
                        </span>
                        <button 
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(`HEROPAY_${course.id}_${user?.id || 'GUEST'}`);
                            alert('Đã copy nội dung!');
                          }}
                          className="text-[10px] bg-slate-100 hover:bg-slate-200 px-1.5 py-0.5 rounded text-[#6D4AFF] font-bold cursor-pointer transition"
                        >
                          Copy nội dung
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Method 2: MoMo */}
              {paymentMethod === 'momo' && (
                <div className="space-y-4 animate-fadeIn">
                  <div className="flex flex-col items-center p-3.5 border border-pink-100 bg-pink-50/20 rounded-2xl text-center space-y-3">
                    <img 
                      src={getMoMoQRUrl()} 
                      alt="MoMo QR Transfer" 
                      className="w-48 h-48 object-contain rounded-lg border border-slate-200 bg-white p-1"
                    />
                    <p className="text-[11px] text-slate-500 leading-normal max-w-[240px]">
                      Quét mã QR bằng ứng dụng MoMo để chuyển khoản nhanh.
                    </p>
                  </div>

                  <div className="space-y-2.5 text-xs text-[#4B5563] border border-slate-200/80 p-3.5 rounded-2xl bg-white shadow-sm">
                    <div className="flex justify-between items-center py-1">
                      <span className="text-slate-500 font-medium">Số điện thoại MoMo</span>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-[#111827] font-mono">0987654321</span>
                        <button 
                          type="button" 
                          onClick={() => {
                            navigator.clipboard.writeText('0987654321');
                            alert('Đã copy số điện thoại!');
                          }}
                          className="text-[10px] bg-slate-100 hover:bg-slate-200 px-1.5 py-0.5 rounded text-[#6D4AFF] font-bold cursor-pointer transition"
                        >
                          Copy
                        </button>
                      </div>
                    </div>
                    <div className="flex justify-between items-center py-1">
                      <span className="text-slate-500 font-medium">Tên chủ tài khoản</span>
                      <span className="font-bold text-[#111827]">NGUYEN VAN QUY</span>
                    </div>
                    <div className="flex justify-between items-center py-1">
                      <span className="text-slate-500 font-medium">Nội dung chuyển khoản</span>
                      <span className="font-mono font-bold text-[#111827] bg-pink-50 px-2 py-0.5 rounded border border-pink-200">
                        {`HEROPAY_${course.id}_${user?.id || 'GUEST'}`}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Method 3: Credit Card Visa */}
              {paymentMethod === 'visa' && (
                <div className="space-y-3.5 animate-fadeIn text-xs">
                  {/* Card Number Input */}
                  <div className="space-y-1 text-left">
                    <label className="font-bold text-[#4B5563]">Số thẻ tín dụng</label>
                    <div className="relative">
                      <input 
                        type="text" 
                        placeholder="4111 2222 3333 4444" 
                        value={cardNumber}
                        onChange={handleCardNumberChange}
                        className="w-full rounded-xl border border-slate-200 p-3 pl-10 text-[13px] outline-none focus:border-[#6D4AFF] transition"
                      />
                      <CreditCard className="w-4.5 h-4.5 absolute left-3 top-3.5 text-slate-400" />
                    </div>
                  </div>

                  {/* Cardholder Name */}
                  <div className="space-y-1 text-left">
                    <label className="font-bold text-[#4B5563]">Tên trên thẻ (Không dấu)</label>
                    <input 
                      type="text" 
                      placeholder="NGUYEN VAN A" 
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value.toUpperCase())}
                      className="w-full rounded-xl border border-slate-200 p-3 text-[13px] uppercase outline-none focus:border-[#6D4AFF] transition"
                    />
                  </div>

                  {/* Expiry and CVV Row */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1 text-left">
                      <label className="font-bold text-[#4B5563]">Ngày hết hạn</label>
                      <input 
                        type="text" 
                        placeholder="MM/YY" 
                        value={cardExpiry}
                        onChange={handleExpiryChange}
                        className="w-full rounded-xl border border-slate-200 p-3 text-[13px] text-center outline-none focus:border-[#6D4AFF] transition"
                      />
                    </div>
                    <div className="space-y-1 text-left">
                      <label className="font-bold text-[#4B5563]">Mã bảo mật CVV</label>
                      <input 
                        type="password" 
                        placeholder="•••" 
                        value={cardCvv}
                        onChange={handleCvvChange}
                        className="w-full rounded-xl border border-slate-200 p-3 text-[13px] text-center outline-none focus:border-[#6D4AFF] transition"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Confirm Submit Button */}
              <button
                type="submit"
                className="w-full bg-[#111827] hover:bg-[#1F2937] text-white font-bold text-[14px] py-3 rounded-xl cursor-pointer transition shadow-md mt-2 flex items-center justify-center gap-2 active:scale-[0.99]"
              >
                <ShieldCheck className="w-4 h-4 text-[#6D4AFF]" />
                {paymentMethod === 'bank' || paymentMethod === 'momo' ? 'Xác nhận đã chuyển khoản' : 'Thanh toán & Đăng ký'}
              </button>

              <p className="text-[10px] text-center text-slate-500 leading-normal">
                Bằng cách hoàn tất giao dịch, bạn đồng ý với Điều khoản dịch vụ và Lộ trình giảng dạy của TOEIC Hero.
              </p>
            </form>
          </div>
        </div>
      </div>
      {/* Email Composer Modal */}
      {showEmailModal && renderEmailModal()}
    </div>
  );
}
