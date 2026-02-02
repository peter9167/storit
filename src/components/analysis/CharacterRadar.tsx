'use client';

import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from 'recharts';
import { CharacterProfile } from '@/types';

interface CharacterRadarProps {
  heungbu: CharacterProfile;
  nolbu: CharacterProfile;
}

export function CharacterRadar({ heungbu, nolbu }: CharacterRadarProps) {
  const data = [
    { subject: '재산', heungbu: heungbu.wealth, nolbu: nolbu.wealth, fullMark: 100 },
    { subject: '도덕성', heungbu: heungbu.morality, nolbu: nolbu.morality, fullMark: 100 },
    { subject: '공감능력', heungbu: heungbu.empathy, nolbu: nolbu.empathy, fullMark: 100 },
    { subject: '위험감수', heungbu: heungbu.riskTaking, nolbu: nolbu.riskTaking, fullMark: 100 },
  ];

  return (
    <ResponsiveContainer width="100%" height={350}>
      <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
        <PolarGrid stroke="#e5e7eb" />
        <PolarAngleAxis
          dataKey="subject"
          tick={{ fill: '#374151', fontSize: 14, fontWeight: 500 }}
        />
        <PolarRadiusAxis
          angle={30}
          domain={[0, 100]}
          tick={{ fill: '#9ca3af', fontSize: 12 }}
        />
        <Radar
          name="흥부"
          dataKey="heungbu"
          stroke="#10B981"
          fill="#10B981"
          fillOpacity={0.4}
          strokeWidth={2}
        />
        <Radar
          name="놀부"
          dataKey="nolbu"
          stroke="#F59E0B"
          fill="#F59E0B"
          fillOpacity={0.4}
          strokeWidth={2}
        />
        <Legend
          wrapperStyle={{ paddingTop: '20px' }}
          formatter={(value) => (
            <span className="text-gray-700 font-medium">{value}</span>
          )}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'white',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
          }}
        />
      </RadarChart>
    </ResponsiveContainer>
  );
}
