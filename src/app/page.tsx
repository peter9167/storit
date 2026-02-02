import Link from 'next/link';
import {
  BookOpen,
  BarChart3,
  Code2,
  PenTool,
  ArrowRight,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import { Button, Card, CardContent, Badge } from '@/components/ui';
import { STORIES } from '@/constants/stories';
import { STORY_THEMES } from '@/constants/theme';

const LEARNING_STEPS = [
  {
    icon: BookOpen,
    title: '독서',
    description: '동화 속 이야기를 읽고 문제를 발견해요',
    gradient: 'from-blue-500 to-blue-600',
  },
  {
    icon: BarChart3,
    title: '분석',
    description: '데이터를 분석하고 해결책을 찾아요',
    gradient: 'from-emerald-500 to-emerald-600',
  },
  {
    icon: Code2,
    title: '코딩',
    description: '블록 코딩으로 해결책을 만들어요',
    gradient: 'from-violet-500 to-violet-600',
  },
  {
    icon: PenTool,
    title: '논술',
    description: 'OREO 구조로 생각을 정리해요',
    gradient: 'from-amber-500 to-amber-600',
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero Section - Dark gradient */}
      <section className="relative min-h-[90vh] bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 overflow-hidden">
        {/* Grid pattern overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:64px_64px]" />

        {/* Gradient orbs */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/20 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-violet-500/20 rounded-full blur-3xl" />

        {/* Navigation */}
        <nav className="relative z-20 flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-violet-600 rounded-lg flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <span className="text-white font-bold text-xl">스토릿</span>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" className="text-slate-300 hover:text-white hover:bg-white/10">
              로그인
            </Button>
            <Link href="/stories">
              <Button variant="secondary" size="sm" className="bg-white/10 text-white hover:bg-white/20 border-0">
                시작하기
              </Button>
            </Link>
          </div>
        </nav>

        {/* Hero content */}
        <div className="relative z-10 flex flex-col items-center justify-center px-6 pt-20 pb-32">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm text-white/90 px-4 py-2 rounded-full text-sm font-medium mb-8 border border-white/10">
            <Sparkles className="w-4 h-4" />
            노벨 엔지니어링 기반 융합 교육
          </div>

          <h1 className="text-5xl md:text-7xl font-bold text-center mb-6 tracking-tight">
            <span className="text-white">동화로 배우는</span>
            <br />
            <span className="bg-gradient-to-r from-blue-400 via-violet-400 to-purple-400 bg-clip-text text-transparent">
              융합 교육
            </span>
          </h1>

          <p className="text-lg md:text-xl text-slate-400 text-center mb-10 max-w-2xl leading-relaxed">
            고전 동화를 &apos;해결해야 할 공학적 문제&apos;로 재정의합니다.
            <br className="hidden md:block" />
            독서, 분석, 코딩, 논술을 하나로 연결하세요.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <Link href="/stories">
              <Button variant="gradient" size="lg">
                무료로 체험하기
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
            <Button variant="outline" size="lg" className="border-slate-600 text-slate-300 hover:bg-slate-800 hover:text-white">
              도입 문의
            </Button>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-slate-500">
          <span className="text-xs">아래로 스크롤</span>
          <div className="w-6 h-10 border-2 border-slate-600 rounded-full flex items-start justify-center p-1">
            <div className="w-1.5 h-3 bg-slate-500 rounded-full animate-bounce" />
          </div>
        </div>
      </section>

      {/* Learning Flow Section */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <Badge variant="info" className="mb-4">학습 과정</Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
              4단계 학습 흐름
            </h2>
            <p className="text-slate-600 text-lg">
              스토릿의 체계적인 학습 과정을 경험해보세요
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {LEARNING_STEPS.map((step, index) => (
              <div key={step.title} className="relative group">
                <Card variant="outlined" className="h-full border-slate-200 hover:border-slate-300 hover:shadow-lg transition-all duration-300">
                  <CardContent className="text-center py-8 px-6">
                    <div className={`w-14 h-14 bg-gradient-to-br ${step.gradient} rounded-xl flex items-center justify-center mx-auto mb-5 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                      <step.icon className="w-7 h-7 text-white" />
                    </div>
                    <div className="text-xs text-slate-400 font-semibold tracking-wider mb-2">
                      STEP {index + 1}
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">
                      {step.title}
                    </h3>
                    <p className="text-slate-500 text-sm leading-relaxed">
                      {step.description}
                    </p>
                  </CardContent>
                </Card>
                {index < LEARNING_STEPS.length - 1 && (
                  <div className="hidden md:flex absolute top-1/2 -right-3 transform -translate-y-1/2 z-10">
                    <ChevronRight className="w-6 h-6 text-slate-300" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stories Preview Section */}
      <section className="py-24 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <Badge variant="success" className="mb-4">스토리</Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
              지금 체험해보세요
            </h2>
            <p className="text-slate-600 text-lg">
              다양한 동화 속 문제를 해결하며 배워요
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {STORIES.map((story) => {
              const theme = STORY_THEMES[story.id as keyof typeof STORY_THEMES];
              return (
                <Link key={story.id} href={`/stories/${story.id}`}>
                  <Card variant="elevated" hoverable className="h-full overflow-hidden group">
                    <div className={`h-52 bg-gradient-to-br ${theme?.gradient || 'from-slate-500 to-slate-600'} flex items-center justify-center relative`}>
                      <span className="text-7xl group-hover:scale-110 transition-transform duration-300">
                        {theme?.emoji || '📚'}
                      </span>
                      <div className="absolute top-4 right-4">
                        <Badge variant="default" size="sm" className="bg-white/20 text-white border-0">
                          {story.steps.length}단계
                        </Badge>
                      </div>
                    </div>
                    <CardContent className="p-6">
                      <div className="flex items-center gap-2 mb-3">
                        <Badge variant="info" size="sm">
                          30분
                        </Badge>
                        <Badge variant="success" size="sm">
                          쉬움
                        </Badge>
                      </div>
                      <h3 className="text-xl font-bold text-slate-900 mb-2">
                        {story.title}
                      </h3>
                      <p className="text-slate-500 text-sm mb-4 line-clamp-2">
                        {story.description}
                      </p>
                      <div className="flex items-center text-slate-900 font-semibold text-sm group-hover:gap-3 gap-1 transition-all">
                        학습 시작하기
                        <ArrowRight className="w-4 h-4" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6 bg-gradient-to-br from-slate-900 to-slate-800 relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:32px_32px]" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl" />

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            지금 바로 시작하세요
          </h2>
          <p className="text-slate-400 text-lg mb-10">
            스토릿과 함께 동화 속 세계에서 문제 해결력을 키워보세요
          </p>
          <Link href="/stories">
            <Button variant="gradient" size="lg">
              무료로 체험하기
              <ArrowRight className="w-5 h-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 bg-slate-900 border-t border-slate-800">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-violet-600 rounded-lg flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <span className="text-white font-bold text-xl">스토릿</span>
            </div>
            <div className="text-slate-500 text-sm text-center md:text-right">
              <p>노벨 엔지니어링 기반 융합 교육 플랫폼</p>
              <p className="mt-1">2025 Storit. All rights reserved.</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
