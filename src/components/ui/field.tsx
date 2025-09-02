import * as React from 'react';
import { cn } from '@/lib/utils';
import {
  FormField as BaseFormField,
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
  FormMessage,
} from '@/components/ui/form';

export interface FieldProps extends React.HTMLAttributes<HTMLDivElement> {
  id: string;
  label?: React.ReactNode;
  description?: React.ReactNode;
  error?: React.ReactNode;
  required?: boolean;
  children: React.ReactNode;
}

export const Field: React.FC<FieldProps> = ({
  id,
  label,
  description,
  error,
  required,
  children,
  className,
  ...rest
}) => {
  return (
    <FormItem className={cn('space-y-2', className)} {...rest}>
      {label ? (
        <FormLabel htmlFor={id} className="flex items-center gap-1">
          {label}
          {required ? <span className="text-destructive">*</span> : null}
        </FormLabel>
      ) : null}
      <FormControl
        aria-describedby={[
          description ? `${id}-desc` : null,
          error ? `${id}-err` : null,
        ]
          .filter(Boolean)
          .join(' ')}
        aria-invalid={!!error}
      >
        {children}
      </FormControl>
      {description ? (
        <FormDescription id={`${id}-desc`}>{description}</FormDescription>
      ) : null}
      {error ? <FormMessage id={`${id}-err`}>{error}</FormMessage> : null}
    </FormItem>
  );
};

export { BaseFormField as FormField };
