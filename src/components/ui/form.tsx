import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const formItem = cva('grid gap-2');
const formLabel = cva('text-sm font-medium leading-none');
const formDescription = cva('text-[0.8rem] text-muted-foreground');
const formMessage = cva('text-[0.8rem] font-medium text-destructive');

type FormItemProps = React.HTMLAttributes<HTMLDivElement>;
export const FormItem = React.forwardRef<HTMLDivElement, FormItemProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn(formItem(), className)} {...props} />
  )
);
FormItem.displayName = 'FormItem';

export const FormLabel = React.forwardRef<
  HTMLLabelElement,
  React.LabelHTMLAttributes<HTMLLabelElement>
>(({ className, ...props }, ref) => (
  <label ref={ref} className={cn(formLabel(), className)} {...props} />
));
FormLabel.displayName = 'FormLabel';

export const FormControl = React.forwardRef<
  HTMLElement,
  React.HTMLAttributes<HTMLElement>
>(({ className, ...props }, ref) => (
  <Slot ref={ref as any} className={className} {...props} />
));
FormControl.displayName = 'FormControl';

export const FormDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p ref={ref} className={cn(formDescription(), className)} {...props} />
));
FormDescription.displayName = 'FormDescription';

export const FormMessage = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    role="alert"
    className={cn(formMessage(), className)}
    {...props}
  />
));
FormMessage.displayName = 'FormMessage';

export const FormField = ({
  id,
  label,
  description,
  error,
  children,
  required,
}: {
  id: string;
  label?: React.ReactNode;
  description?: React.ReactNode;
  error?: React.ReactNode;
  children: React.ReactNode;
  required?: boolean;
}) => {
  const describedBy = [
    description ? `${id}-desc` : null,
    error ? `${id}-err` : null,
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <FormItem>
      {label ? (
        <FormLabel htmlFor={id} className="flex items-center gap-1">
          {label}
          {required ? <span className="text-destructive">*</span> : null}
        </FormLabel>
      ) : null}
      <FormControl aria-describedby={describedBy} aria-invalid={!!error}>
        {children}
      </FormControl>
      {description ? (
        <FormDescription id={`${id}-desc`}>{description}</FormDescription>
      ) : null}
      {error ? <FormMessage id={`${id}-err`}>{error}</FormMessage> : null}
    </FormItem>
  );
};
