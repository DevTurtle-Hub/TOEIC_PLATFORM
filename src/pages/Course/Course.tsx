import { useState, useEffect } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { useAuthStore } from '@/store/authStore';
import { courseService } from '../../services/course.service';
import { type CourseItem, type TopicItem } from './types';
import { setGlobalCourses } from './coursesData';

// Extracted Sub-Components
import CourseCatalog from './CourseCatalog';
import CoursePlayer from './CoursePlayer';
import CourseDetailCheckout from './CourseDetailCheckout';

// Teacher stage components
import CourseFormStage1 from '../ManageTeacher/CourseFormStage1';
import CurriculumBuilderStage2 from '../ManageTeacher/CurriculumBuilderStage2';
import CurriculumBuilderStage3 from '../ManageTeacher/CurriculumBuilderStage3';
import ExamBuilder from '../ManageTeacher/ExamBuilder';

export default function Course() {
  const { selectedCourse, setSelectedCourse, setHideSidebar } = useAppStore();
  const { user } = useAuthStore();
  
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [loading, setLoading] = useState(false);

  // Teacher create-course state machine (mirrors ManageTeacher)
  const [activeTeacherView, setActiveTeacherView] = useState<
    'catalog' | 'create-form' | 'curriculum-builder' | 'curriculum-builder-stage3' | 'exam-builder'
  >('catalog');
  const [curriculumCourseId, setCurriculumCourseId] = useState<number | null>(null);
  const [activeContentTopic, setActiveContentTopic] = useState<{
    stageId: string;
    moduleId: string;
    topic: TopicItem;
    moduleType: string;
  } | null>(null);

  const [checkoutCourse, setCheckoutCourse] = useState<CourseItem | null>(null);

  const fetchCourses = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await courseService.getCourses();
      console.log("=== fetchCourses Result ===", res);
      setCourses(res.data);
      setGlobalCourses(res.data);
    } catch (err) {
      console.error('Failed to load courses:', err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses(false);
  }, []);

  useEffect(() => {
    if (activeTeacherView !== 'catalog') {
      setHideSidebar(true);
    } else {
      setHideSidebar(false);
    }
    return () => setHideSidebar(false);
  }, [activeTeacherView, setHideSidebar]);

  const updateGlobalCourses = (newCourses: CourseItem[]) => {
    setGlobalCourses(newCourses);
    setCourses(newCourses);
  };

  const handleOpenContentTopic = (stageId: string, moduleId: string, topic: TopicItem, moduleType: string) => {
    setActiveContentTopic({ stageId, moduleId, topic, moduleType });
    setActiveTeacherView('curriculum-builder-stage3');
  };

  // setActiveTeacherView adapter (maps 'list' -> 'catalog' for compatibility with sub-components)
  const handleSetTeacherView = (view: 'list' | 'create-form' | 'curriculum-builder' | 'curriculum-builder-stage3' | 'exam-builder') => {
    if (view === 'list') setActiveTeacherView('catalog');
    else setActiveTeacherView(view);
  };

  const [activeCourseDetail, setActiveCourseDetail] = useState<CourseItem | null>(null);
  const [courseDetailLoading, setCourseDetailLoading] = useState(false);
  const [forceShowPlayer, setForceShowPlayer] = useState<number | null>(null);

  useEffect(() => {
    if (!selectedCourse) {
      setForceShowPlayer(null);
    }
  }, [selectedCourse]);

  useEffect(() => {
    if (selectedCourse) {
      setCourseDetailLoading(true);
      courseService.getCourseById(selectedCourse)
        .then((detail) => {
          setActiveCourseDetail(detail);
        })
        .catch((err) => {
          alert("Không thể tải thông tin chi tiết khóa học: " + err.message);
        })
        .finally(() => {
          setCourseDetailLoading(false);
        });
    } else {
      setActiveCourseDetail(null);
    }
  }, [selectedCourse]);

  // Show course player or checkout details when a specific course is selected (takes priority)
  if (selectedCourse) {
    if (courseDetailLoading) {
      return (
        <div className="flex-grow flex items-center justify-center min-h-[400px]">
          <div className="w-8 h-8 rounded-full border-4 border-[#6D4AFF]/20 border-t-[#6D4AFF] animate-spin" />
        </div>
      );
    }

    if (activeCourseDetail) {
      if (activeCourseDetail.courseType === 'PAID_SCHEDULED' && forceShowPlayer !== activeCourseDetail.id) {
        return (
          <div className="flex-grow overflow-y-auto p-6 space-y-6">
            <CourseDetailCheckout 
              course={activeCourseDetail}
              onBack={() => {
                setSelectedCourse(null);
                setActiveCourseDetail(null);
                setForceShowPlayer(null);
              }}
              onEnrollSuccess={() => fetchCourses(true)}
              onGoToStudy={(courseId) => {
                setForceShowPlayer(courseId);
              }}
            />
          </div>
        );
      }
      return <CoursePlayer selectedCourseObj={activeCourseDetail} onEnrollmentChanged={fetchCourses} />;
    }
  }

  // Show course catalog loading spinner
  if (loading) {
    return (
      <div className="flex-grow flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 rounded-full border-4 border-[#6D4AFF]/20 border-t-[#6D4AFF] animate-spin" />
      </div>
    );
  }

  // Show course checkout details page when a priced course is selected for buy
  if (checkoutCourse) {
    return (
      <div className="flex-grow overflow-y-auto p-6 space-y-6">
        <CourseDetailCheckout 
          course={checkoutCourse}
          onBack={() => setCheckoutCourse(null)}
          onEnrollSuccess={() => fetchCourses(true)}
          onGoToStudy={(courseId) => {
            setCheckoutCourse(null);
            setSelectedCourse(courseId);
            setForceShowPlayer(courseId);
          }}
        />
      </div>
    );
  }

  // Stage 1 - Create / Edit form
  if (activeTeacherView === 'create-form') {
    return (
      <div className="flex-grow overflow-y-auto p-6 space-y-6">
        <CourseFormStage1
          selectedCourseForEdit={null}
          courses={courses}
          updateGlobalCourses={updateGlobalCourses}
          onCancel={() => setActiveTeacherView('catalog')}
          onSuccess={(courseId: number, nextView: 'list' | 'curriculum-builder') => {
            if (nextView === 'curriculum-builder') {
              setCurriculumCourseId(courseId);
              setActiveTeacherView('curriculum-builder');
            } else {
              setActiveTeacherView('catalog');
            }
          }}
        />
      </div>
    );
  }

  // Stage 2 - Curriculum builder
  if (activeTeacherView === 'curriculum-builder' && curriculumCourseId !== null) {
    return (
      <div className="flex-grow overflow-y-auto p-6 space-y-6">
        <CurriculumBuilderStage2
          courses={courses}
          updateGlobalCourses={updateGlobalCourses}
          curriculumCourseId={curriculumCourseId}
          setActiveTeacherView={handleSetTeacherView}
          handleOpenContentTopic={handleOpenContentTopic}
        />
      </div>
    );
  }

  // Stage 3 - Content topic editor
  if (activeTeacherView === 'curriculum-builder-stage3' && curriculumCourseId !== null && activeContentTopic !== null) {
    return (
      <div className="flex-grow overflow-y-auto p-6 space-y-6">
        <CurriculumBuilderStage3
          courses={courses}
          updateGlobalCourses={updateGlobalCourses}
          curriculumCourseId={curriculumCourseId}
          activeContentTopic={activeContentTopic}
          setActiveContentTopic={setActiveContentTopic}
          setActiveTeacherView={handleSetTeacherView}
        />
      </div>
    );
  }

  // Stage 4 - Exam builder
  if (activeTeacherView === 'exam-builder' && curriculumCourseId !== null) {
    return (
      <div className="flex-grow overflow-y-auto p-6 space-y-6">
        <ExamBuilder
          courses={courses}
          updateGlobalCourses={updateGlobalCourses}
          curriculumCourseId={curriculumCourseId}
          onCancel={() => handleSetTeacherView('curriculum-builder')}
        />
      </div>
    );
  }

  // Default - Course catalog
  return (
    <div className="flex-grow overflow-y-auto p-6 space-y-6">
      <CourseCatalog 
        courses={courses}
        user={user}
        onCreateCourse={() => setActiveTeacherView('create-form')}
        onEnrollmentChanged={fetchCourses}
        onCheckout={setCheckoutCourse}
        onSelectCourse={(courseId) => {
          // Clear checkout state so the success/chat screen doesn't persist
          setCheckoutCourse(null);
          setSelectedCourse(courseId);
        }}
      />
    </div>
  );
}
