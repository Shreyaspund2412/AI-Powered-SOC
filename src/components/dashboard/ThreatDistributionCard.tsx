import React from 'react';
import { Card } from '../common/Card';
import { DonutChart } from '../common/DonutChart';
import { PieChart as PieIcon } from 'lucide-react';
import { mockThreatDistribution } from '../../data/mockData';

export const ThreatDistributionCard: React.FC = () => {
  return (
    <Card
      headerIcon={<PieIcon className="w-4 h-4 text-cyber-cyan" />}
      headerTitle="Threat Distribution"
      className="relative overflow-hidden"
    >
      <div className="pt-1">
        <DonutChart
          data={mockThreatDistribution}
          centerLabel="248"
          centerSublabel="Total"
          height={200}
          innerRadius={48}
          outerRadius={70}
          showLegend={true}
          legendLayout="vertical"
        />
      </div>
    </Card>
  );
};

export default ThreatDistributionCard;
