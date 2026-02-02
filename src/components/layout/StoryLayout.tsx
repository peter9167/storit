'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { clsx } from 'clsx';
import { CheckCircle2, ArrowLeft, BookOpen } from 'lucide-react';
import { Story } from '@/types';
import { STORY_THEMES } from '@/constants/theme';

interface StoryLayoutProps {
  story: Story;
  children: React.ReactNode;
}

export function StoryLayout({ story, children }: StoryLayoutProps) {
  const pathname = usePathname();
  const theme = STORY_THEMES[story.id as keyof typeof STORY_THEMES];

  const getCurrentStepIndex = () => {
    return story.steps.findIndex((step) => pathname.includes(step.id));
  };

  const currentStepIndex = getCurrentStepIndex();
  const currentStep = story.steps[currentStepIndex];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <Link
              href="/stories"
              className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="hidden sm:inline">스토리 목록</span>
            </Link>
            <div className="flex items-center gap-2">
              <div className={`w-6 h-6 bg-gradient-to-br ${theme?.gradient || 'from-slate-500 to-slate-600'} rounded-md flex items-center justify-center`}>
                <BookOpen className="w-3.5 h-3.5 text-white" />
              </div>
              <h1 className="text-base font-semibold text-slate-900">
                {story.title}
              </h1>
            </div>
            <div className="w-24" />
          </div>
        </div>
      </header>

      {/* Mobile Progress Bar */}
      <div className="lg:hidden sticky top-[53px] z-30 bg-white/90 backdrop-blur-lg border-b border-slate-200">
        <div className="px-4 py-3">
          {/* Current step name */}
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-slate-700">
              {currentStep?.title || '학습 중'}
            </span>
            <span className="text-xs text-slate-400">
              {currentStepIndex + 1} / {story.steps.length}
            </span>
          </div>
          {/* Progress dots */}
          <div className="flex items-center gap-2">
            {story.steps.map((step, index) => {
              const isCompleted = index < currentStepIndex;
              const isCurrent = index === currentStepIndex;
              return (
                <div
                  key={step.id}
                  className={clsx(
                    'flex-1 h-1.5 rounded-full transition-all duration-300',
                    {
                      'bg-emerald-500': isCompleted,
                      [`bg-gradient-to-r ${theme?.gradient || 'from-blue-500 to-violet-500'}`]: isCurrent,
                      'bg-slate-200': !isCompleted && !isCurrent,
                    }
                  )}
                />
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex">
        {/* Sidebar - Desktop only */}
        <aside className="w-72 bg-white border-r border-slate-200 min-h-[calc(100vh-53px)] sticky top-[53px] hidden lg:block">
          <div className="p-5">
            {/* Progress indicator */}
            <div className="mb-6 p-4 bg-slate-50 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-slate-700">학습 진행률</span>
                <span className="text-sm font-semibold text-slate-900">
                  {Math.round((currentStepIndex / story.steps.length) * 100)}%
                </span>
              </div>
              <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className={`h-full bg-gradient-to-r ${theme?.gradient || 'from-blue-500 to-violet-500'} rounded-full transition-all duration-500`}
                  style={{ width: `${(currentStepIndex / story.steps.length) * 100}%` }}
                />
              </div>
            </div>

            {/* Steps navigation */}
            <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">
              학습 단계
            </h2>
            <nav className="space-y-1">
              {story.steps.map((step, index) => {
                const isCompleted = index < currentStepIndex;
                const isCurrent = index === currentStepIndex;
                const isLocked = index > currentStepIndex;

                return (
                  <Link
                    key={step.id}
                    href={isLocked ? '#' : step.path}
                    className={clsx(
                      'flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200',
                      {
                        [`bg-gradient-to-r ${theme?.gradient || 'from-blue-500 to-violet-500'} text-white shadow-lg`]: isCurrent,
                        'text-slate-600 hover:bg-slate-50': !isCurrent && !isLocked,
                        'text-slate-300 cursor-not-allowed': isLocked,
                      }
                    )}
                    onClick={(e) => isLocked && e.preventDefault()}
                  >
                    <div className={clsx(
                      'w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0',
                      {
                        'bg-white/20': isCurrent,
                        'bg-emerald-100': isCompleted,
                        'bg-slate-100': !isCurrent && !isCompleted,
                      }
                    )}>
                      {isCompleted ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <span className={clsx(
                          'text-xs font-semibold',
                          isCurrent ? 'text-white' : 'text-slate-400'
                        )}>
                          {index + 1}
                        </span>
                      )}
                    </div>
                    <span className={clsx(
                      'font-medium',
                      isCurrent && 'text-white'
                    )}>
                      {step.title}
                    </span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="max-w-4xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
