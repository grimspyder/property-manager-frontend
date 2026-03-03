import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';
import { PropertySelector } from './PropertySelector';
import { UrgencySelector } from './UrgencySelector';
import { ImageUpload } from './ImageUpload';
import { useSubmitTriage } from '../../hooks/useTriage';

// Zod validation schema - fixed for Zod v4
const triageFormSchema = z.object({
  description: z
    .string()
    .min(10, 'Description must be at least 10 characters')
    .max(1000, 'Description must be less than 1000 characters'),
  unitId: z.string().min(1, 'Please select a property'),
  category: z.string().min(1, 'Please select a category'),
  priority: z.enum(['low', 'medium', 'high', 'critical'], {
    message: 'Please select an urgency level',
  }),
});

type TriageFormValues = z.infer<typeof triageFormSchema>;

// Category options
const categories = [
  { id: 'plumbing', name: 'Plumbing', icon: '🔧' },
  { id: 'electrical', name: 'Electrical', icon: '⚡' },
  { id: 'hvac', name: 'HVAC / Climate', icon: '❄️' },
  { id: 'appliance', name: 'Appliances', icon: '🍳' },
  { id: 'structural', name: 'Structural', icon: '🏠' },
  { id: 'pest', name: 'Pest Control', icon: '🐛' },
  { id: 'landscaping', name: 'Landscaping', icon: '🌳' },
  { id: 'safety', name: 'Safety Issue', icon: '⚠️' },
  { id: 'other', name: 'Other', icon: '📋' },
];

interface TriageRequestFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function TriageRequestForm({ onSuccess, onCancel }: TriageRequestFormProps) {
  const [images, setImages] = useState<File[]>([]);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  
  const submitTriage = useSubmitTriage();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<TriageFormValues>({
    resolver: zodResolver(triageFormSchema),
    defaultValues: {
      description: '',
      unitId: '',
      category: '',
      priority: undefined as 'low' | 'medium' | 'high' | 'critical' | undefined,
    },
  });

  const watchedValues = watch();

  const onSubmit = async (data: TriageFormValues) => {
    try {
      const triageData = {
        ...data,
      };
      
      await submitTriage.mutateAsync(triageData);
      setSubmitSuccess(true);
      
      setImages([]);
      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      console.error('Failed to submit triage:', error);
    }
  };

  if (submitSuccess) {
    return (
      <Card className="border-green-200 bg-green-50">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center text-center py-6">
            <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center mb-4">
              <CheckCircle2 className="h-6 w-6 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-green-800 mb-2">
              Triage Request Submitted!
            </h3>
            <p className="text-green-700 mb-4">
              Your maintenance request has been received and is being processed.
            </p>
            <Button
              onClick={() => setSubmitSuccess(false)}
              variant="outline"
              className="border-green-300 text-green-700 hover:bg-green-100"
            >
              Submit Another Request
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Property Selector */}
      <PropertySelector
        value={watchedValues.unitId}
        onChange={(unitId) => setValue('unitId', unitId, { shouldValidate: true })}
        error={errors.unitId?.message}
      />

      {/* Category Selector */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">Category</label>
        <div className="grid grid-cols-3 gap-2">
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => setValue('category', category.id, { shouldValidate: true })}
              className={`
                py-2 px-3 rounded-lg border-2 text-sm font-medium transition-all
                ${
                  watchedValues.category === category.id
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border text-muted-foreground hover:border-primary/50 hover:bg-muted'
                }
              `}
            >
              <span className="mr-1">{category.icon}</span>
              {category.name}
            </button>
          ))}
        </div>
        {errors.category && (
          <p className="text-sm text-destructive flex items-center gap-1">
            <AlertCircle className="h-3 w-3" />
            {errors.category.message}
          </p>
        )}
      </div>

      {/* Urgency Selector */}
      <UrgencySelector
        value={watchedValues.priority}
        onChange={(priority) => setValue('priority', priority, { shouldValidate: true })}
      />
      {errors.priority && (
        <p className="text-sm text-destructive flex items-center gap-1">
          <AlertCircle className="h-3 w-3" />
          {errors.priority.message}
        </p>
      )}

      {/* Description */}
      <div className="space-y-2">
        <label htmlFor="description" className="text-sm font-medium text-foreground">
          Description
        </label>
        <textarea
          id="description"
          {...register('description')}
          placeholder="Describe the issue in detail..."
          rows={5}
          className={`
            w-full px-3 py-2 rounded-md border bg-background
            focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary
            resize-none
            ${errors.description ? 'border-destructive focus:ring-destructive' : 'border-input'}
          `}
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>
            {errors.description && (
              <span className="text-destructive flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                {errors.description.message}
              </span>
            )}
          </span>
          <span>{watchedValues.description?.length || 0}/1000</span>
        </div>
      </div>

      {/* Image Upload */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">
          Images (Optional)
        </label>
        <ImageUpload
          value={images.map((f) => f.name)}
          onChange={setImages}
          maxFiles={5}
          maxSizeMB={10}
        />
      </div>

      {/* Submit Buttons */}
      <div className="flex gap-3 pt-4">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isSubmitting}
            className="flex-1"
          >
            Cancel
          </Button>
        )}
        <Button
          type="submit"
          disabled={isSubmitting}
          className="flex-1"
        >
          {isSubmitting ? 'Submitting...' : 'Submit Request'}
        </Button>
      </div>
    </form>
  );
}
