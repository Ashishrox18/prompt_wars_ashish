import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface KPICardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend: string;
  color: string;
  dataCy?: string;
}

/**
 * Optimized KPI Metric Card
 * Uses React.memo to prevent unnecessary re-renders of static stats.
 */
export const KPICard = React.memo(({ title, value, icon: Icon, trend, color, dataCy }: KPICardProps) => {
  return (
    <Card className="bg-admin-card shadow-md border-white/5" data-cy={dataCy}>
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <Icon size={24} className={color} />
          <h3 className="text-xs font-semibold text-admin-muted uppercase tracking-wider text-right">{title}</h3>
        </div>
        <div className="flex flex-col items-start">
          <span className="text-3xl font-black mb-1 text-white tabular-nums">{value}</span>
          <span className="text-[10px] text-admin-muted font-bold uppercase tracking-tight">{trend}</span>
        </div>
      </CardContent>
    </Card>
  );
});

KPICard.displayName = 'KPICard';
