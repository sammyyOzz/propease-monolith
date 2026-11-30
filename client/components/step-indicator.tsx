import { LucideIcon } from 'lucide-react';

export default function StepIndicator({
  steps,
  currentStep,
}: {
  steps: LucideIcon[];
  /** 1-based */
  currentStep: number;
}) {
  return (
    <div className="flex items-center gap-4 mb-8">
      {steps.map((Icon, index) => (
        <div
          key={index}
          className={`flex items-center gap-2 py-2 px-4 rounded text-sm font-medium transition-colors ${
            currentStep === index + 1 ? 'bg-yellow-400 text-black' : 'bg-white/10 text-gray-400'
          }`}
        >
          <Icon className="w-4 h-4" />
          <span>
            Step {index + 1} of {steps.length}
          </span>
        </div>
      ))}
    </div>
  );
}
