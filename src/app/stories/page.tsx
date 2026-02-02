import Link from 'next/link';
import { ArrowRight, BookOpen, Clock, Sparkles } from 'lucide-react';
import { Card, CardContent, Badge, Button } from '@/components/ui';
import { STORIES } from '@/constants/stories';
import { STORY_THEMES } from '@/constants/theme';

export default function StoriesPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-violet-600 rounded-lg flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl text-slate-900">스토릿</span>
          </Link>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm">로그인</Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-16">
        {/* Page Header */}
        <div className="text-center mb-16">
          <Badge variant="info" className="mb-4">
            <Sparkles className="w-3 h-3" />
            스토리 선택
          </Badge>
          <h1 className="text-4xl font-bold text-slate-900 mb-4">
            어떤 이야기를 풀어볼까요?
          </h1>
          <p className="text-slate-500 text-lg max-w-xl mx-auto">
            동화 속 문제를 해결하면서 독서, 분석, 코딩, 논술을 배워요
          </p>
        </div>

        {/* Story Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
          {STORIES.map((story) => {
            const theme = STORY_THEMES[story.id as keyof typeof STORY_THEMES];
            return (
              <Link key={story.id} href={`/stories/${story.id}`}>
                <Card variant="elevated" hoverable className="h-full overflow-hidden group">
                  {/* Card Header with Gradient */}
                  <div className={`h-56 bg-gradient-to-br ${theme?.gradient || 'from-slate-500 to-slate-600'} flex items-center justify-center relative overflow-hidden`}>
                    {/* Background decorations */}
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.15)_0%,transparent_50%)]" />
                    <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-2xl" />

                    {/* Emoji */}
                    <span className="text-8xl group-hover:scale-110 transition-transform duration-500 drop-shadow-lg">
                      {theme?.emoji || '📚'}
                    </span>

                    {/* Step count badge */}
                    <div className="absolute top-4 right-4">
                      <Badge variant="default" size="sm" className="bg-white/20 backdrop-blur-sm text-white border-0">
                        {story.steps.length}단계
                      </Badge>
                    </div>
                  </div>

                  {/* Card Content */}
                  <CardContent className="p-6">
                    {/* Meta info */}
                    <div className="flex items-center gap-2 mb-4">
                      <Badge variant="primary" size="sm">
                        <Clock className="w-3 h-3" />
                        30분
                      </Badge>
                      <Badge variant="success" size="sm">
                        쉬움
                      </Badge>
                    </div>

                    {/* Title & Description */}
                    <h2 className="text-2xl font-bold text-slate-900 mb-3">
                      {story.title}
                    </h2>
                    <p className="text-slate-500 mb-5 leading-relaxed line-clamp-2">
                      {story.description}
                    </p>

                    {/* Steps preview */}
                    <div className="flex flex-wrap gap-2 mb-5">
                      {story.steps.map((step, index) => (
                        <span
                          key={step.id}
                          className="px-2.5 py-1 bg-slate-100 text-slate-600 text-xs font-medium rounded-full"
                        >
                          {index + 1}. {step.title}
                        </span>
                      ))}
                    </div>

                    {/* CTA */}
                    <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                      <span className="text-sm text-slate-400">
                        {story.steps.length}개 학습 단계
                      </span>
                      <div className="flex items-center gap-1 text-slate-900 font-semibold group-hover:gap-2 transition-all">
                        학습 시작
                        <ArrowRight className="w-4 h-4" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>

        {/* Coming Soon */}
        <div className="text-center">
          <Card variant="outlined" className="inline-block border-dashed">
            <CardContent className="px-8 py-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center">
                  <span className="text-2xl">🔮</span>
                </div>
                <div className="text-left">
                  <p className="font-semibold text-slate-900">더 많은 스토리 준비 중</p>
                  <p className="text-sm text-slate-500">
                    콩쥐팥쥐, 금도끼 은도끼 등 새로운 동화가 곧 추가됩니다
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
