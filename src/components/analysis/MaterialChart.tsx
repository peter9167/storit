'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Material } from '@/types';
import { MATERIAL_COLORS } from '@/constants/materials';

interface MaterialChartProps {
  data: Material[];
}

export function MaterialChart({ data }: MaterialChartProps) {
  const chartData = data.map((material) => ({
    name: material.name,
    비용: material.cost,
    저항력: material.resistance * 10, // Scale for better visualization
    '건축시간(분)': material.buildTime,
    fill: MATERIAL_COLORS[material.id],
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart
        data={chartData}
        margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis dataKey="name" tick={{ fill: '#6b7280' }} />
        <YAxis tick={{ fill: '#6b7280' }} />
        <Tooltip
          contentStyle={{
            backgroundColor: 'white',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
          }}
        />
        <Legend />
        <Bar
          dataKey="비용"
          fill="#8884d8"
          radius={[4, 4, 0, 0]}
        />
        <Bar
          dataKey="저항력"
          fill="#82ca9d"
          radius={[4, 4, 0, 0]}
        />
        <Bar
          dataKey="건축시간(분)"
          fill="#ffc658"
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
