import * as React from "react";

import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  errorText?: string;
  containerClassName?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, containerClassName, type, errorText, ...props }, ref) => {
    return (
      <div className={containerClassName}>
        <input
          type={type}
          className={cn(
            "flex h-10 w-full rounded-lg shadow-[0_2px_3.5px_0_rgba(0,_0,_0,_0.16)] border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-[##F8F9FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
            className,
          )}
          ref={ref}
          {...props}
        />
        {errorText && <p className="text-red-500 text-sm mt-1">{errorText}</p>}
      </div>
    );
  },
);
Input.displayName = "Input";

const InputWithLabel = ({ label, ...props }: InputProps & { label: string }) => {
  return (
    <label className="text-sm mb-1">
      {label}
      <Input {...props} />
    </label>
  );
};

export { Input, InputWithLabel };
