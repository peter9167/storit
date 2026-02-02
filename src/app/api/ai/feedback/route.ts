import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Gemini API 클라이언트 초기화
const genAI = process.env.GEMINI_API_KEY
  ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
  : null;

interface FeedbackRequest {
  type: 'essay' | 'code' | 'analysis';
  storyId: string;
  content: string;
  context?: string;
}

// 에세이 피드백 프롬프트
function getEssayPrompt(content: string, context: string): string {
  return `당신은 초등학생을 위한 친절한 논술 선생님입니다.
학생이 "${context}" 이야기를 바탕으로 작성한 OREO 구조 에세이를 검토해주세요.

[학생 에세이]
${content}

[피드백 기준]
1. 주장이 명확한가?
2. 이유가 논리적으로 주장을 뒷받침하는가?
3. 근거가 구체적인 데이터나 사실에 기반하는가?
4. 결론이 주장과 일관되는가?

다음 JSON 형식으로 응답해주세요:
{
  "feedback": "전체적인 피드백 (2-3문장, 긍정적으로 시작)",
  "suggestions": ["개선점1", "개선점2", "개선점3"],
  "score": 점수(0-100)
}

주의: JSON만 응답하세요. 다른 텍스트는 포함하지 마세요.`;
}

// 코드 피드백 프롬프트
function getCodePrompt(content: string, context: string): string {
  return `당신은 초등학생을 위한 코딩 선생님입니다.
학생이 "${context}" 미션을 위해 작성한 블록 코드를 검토해주세요.

[블록 구성]
${content}

[피드백 기준]
1. 미션 목표를 달성할 수 있는가?
2. 논리적 순서가 맞는가?
3. 더 효율적인 방법이 있는가?

다음 JSON 형식으로 응답해주세요:
{
  "feedback": "전체적인 피드백 (칭찬으로 시작, 2-3문장)",
  "suggestions": ["개선점1", "개선점2"],
  "score": 점수(0-100)
}

주의: JSON만 응답하세요.`;
}

export async function POST(request: NextRequest) {
  try {
    const body: FeedbackRequest = await request.json();
    const { type, storyId, content, context } = body;

    // Gemini API 키가 없으면 기본 피드백 반환
    if (!genAI) {
      return NextResponse.json({
        feedback: 'AI 서비스가 설정되지 않았습니다. 로컬 피드백을 사용합니다.',
        suggestions: ['Gemini API 키를 설정하면 더 상세한 피드백을 받을 수 있어요.'],
        score: 70,
      });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    let prompt: string;
    switch (type) {
      case 'essay':
        prompt = getEssayPrompt(content, context || storyId);
        break;
      case 'code':
        prompt = getCodePrompt(content, context || storyId);
        break;
      default:
        prompt = getEssayPrompt(content, context || storyId);
    }

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    // JSON 파싱 시도
    try {
      // JSON 블록 추출 (```json ... ``` 형식 처리)
      let jsonText = responseText;
      const jsonMatch = responseText.match(/```json\s*([\s\S]*?)\s*```/);
      if (jsonMatch) {
        jsonText = jsonMatch[1];
      } else {
        // 일반 JSON 객체 추출
        const objectMatch = responseText.match(/\{[\s\S]*\}/);
        if (objectMatch) {
          jsonText = objectMatch[0];
        }
      }

      const parsed = JSON.parse(jsonText);
      return NextResponse.json(parsed);
    } catch {
      // JSON 파싱 실패시 텍스트 그대로 반환
      return NextResponse.json({
        feedback: responseText.slice(0, 200),
        suggestions: ['피드백을 다시 요청해보세요.'],
        score: 75,
      });
    }
  } catch (error) {
    console.error('AI Feedback Error:', error);
    return NextResponse.json(
      { error: '피드백 생성 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
