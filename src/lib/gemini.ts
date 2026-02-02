import { GoogleGenerativeAI } from '@google/generative-ai';
import { OREOEssay } from '@/types';

const apiKey = process.env.GEMINI_API_KEY;

export const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

export const gemini = genAI?.getGenerativeModel({ model: 'gemini-2.0-flash' });

export function isGeminiConfigured(): boolean {
  return gemini !== null;
}

export async function getEssayFeedback(
  essay: OREOEssay,
  storyContext: string
): Promise<string> {
  if (!gemini) {
    throw new Error('Gemini API가 설정되지 않았습니다.');
  }

  const prompt = `
당신은 초등학생을 위한 친절한 논술 선생님입니다.
학생이 "${storyContext}" 이야기를 바탕으로 작성한 OREO 구조 에세이를 검토해주세요.

[학생 에세이]
- 주장: ${essay.opinion}
- 이유: ${essay.reason}
- 근거: ${essay.evidence}
- 결론: ${essay.conclusion}

[피드백 기준]
1. 주장이 명확한가?
2. 이유가 논리적으로 주장을 뒷받침하는가?
3. 근거가 구체적인 데이터나 사실에 기반하는가?
4. 결론이 주장과 일관되는가?

긍정적인 점을 먼저 말하고, 개선할 점을 친절하게 제안해주세요.
200자 이내로 작성해주세요.
`;

  const result = await gemini.generateContent(prompt);
  return result.response.text();
}

export async function getCodeFeedback(
  blockXml: string,
  mission: string
): Promise<string> {
  if (!gemini) {
    throw new Error('Gemini API가 설정되지 않았습니다.');
  }

  const prompt = `
당신은 초등학생을 위한 코딩 선생님입니다.
학생이 "${mission}" 미션을 위해 작성한 블록 코드를 검토해주세요.

[블록 코드 (XML)]
${blockXml}

[피드백 기준]
1. 미션 목표를 달성할 수 있는가?
2. 조건문/반복문이 적절히 사용되었는가?
3. 더 효율적인 방법이 있는가?

칭찬과 함께 개선 포인트를 알려주세요.
150자 이내로 작성해주세요.
`;

  const result = await gemini.generateContent(prompt);
  return result.response.text();
}
