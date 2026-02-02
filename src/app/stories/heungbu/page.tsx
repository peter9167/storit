import Link from 'next/link';
import { ArrowRight, Target, BarChart3, Code2, PenTool } from 'lucide-react';
import { Header } from '@/components/layout';
import { Button, Card, CardContent } from '@/components/ui';
import { getStoryById } from '@/constants/stories';

const STEP_ICONS = {
  briefing: Target,
  analysis: BarChart3,
  coding: Code2,
  writing: PenTool,
};

export default function HeungbuPage() {
  const story = getStoryById('heungbu');

  if (!story) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-4xl mx-auto px-4 py-12">
        {/* Hero */}
        <div className="text-center mb-12">
          <div className="w-32 h-32 bg-gradient-to-br from-green-400 to-teal-500 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
            <span className="text-6xl">🐦</span>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            {story.title}
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            {story.description}
          </p>
        </div>

        {/* Mission */}
        <Card variant="elevated" className="mb-12">
          <CardContent className="p-8">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <Target className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">
                  미션
                </h2>
                <p className="text-gray-600 text-lg">
                  {story.mission}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Learning Steps */}
        <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
          학습 단계
        </h2>
        <div className="space-y-4 mb-12">
          {story.steps.map((step, index) => {
            const Icon = STEP_ICONS[step.id as keyof typeof STEP_ICONS] || Target;

            return (
              <Card key={step.id} variant="outlined" className="group hover:border-green-300 transition-colors">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gray-100 group-hover:bg-green-100 rounded-lg flex items-center justify-center transition-colors">
                      <Icon className="w-5 h-5 text-gray-600 group-hover:text-green-600 transition-colors" />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm text-gray-400 font-medium">
                        STEP {index + 1}
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {step.title}
                      </h3>
                    </div>
                    <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-green-600 transition-colors" />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Start Button */}
        <div className="text-center">
          <Link href="/stories/heungbu/briefing">
            <Button size="lg" className="bg-green-600 hover:bg-green-700">
              학습 시작하기
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
}
