import { Card } from '../components/Card';
import { Badge } from '../components/Badge';

interface PlaceholderPageProps {
  title: string;
  description: string;
  phaseLabel: string;
}

export function PlaceholderPage({ title, description, phaseLabel }: PlaceholderPageProps) {
  return (
    <Card className="p-8">
      <Badge variant="orange">{phaseLabel}</Badge>
      <h1 className="mt-3 font-display text-2xl font-bold text-brand-purple-dark">{title}</h1>
      <p className="mt-2 max-w-2xl text-sm text-slate-600">{description}</p>
    </Card>
  );
}
