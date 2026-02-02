'use client';

import { Target, CheckCircle2 } from 'lucide-react';
import { Card, CardContent } from './Card';

interface LearningObjectivesProps {
  objectives: string[];
  title?: string;
  variant?: 'default' | 'compact';
}

export function LearningObjectives({
  objectives,
  title = '이 단계에서 배울 것',
  variant = 'default',
}: LearningObjectivesProps) {
  if (variant === 'compact') {
    return (
      <div className="flex items-start gap-3 p-4 bg-slate-50 rounded-xl border border-slate-100">
        <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
          <Target className="w-4 h-4 text-blue-600" />
        </div>
        <div>
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
            학습 목표
          </div>
          <ul className="space-y-1">
            {objectives.map((objective, index) => (
              <li key={index} className="flex items-center gap-2 text-sm text-slate-600">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                {objective}
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  return (
    <Card variant="outlined" className="border-blue-100 bg-blue-50/50">
      <CardContent className="p-5">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <Target className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 mb-3">{title}</h3>
            <ul className="space-y-2">
              {objectives.map((objective, index) => (
                <li key={index} className="flex items-start gap-2 text-sm text-slate-600">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                  <span>{objective}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
