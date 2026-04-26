import { MouseEventHandler } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../ui/form";
import { Input } from "../ui/input";
import { Button } from "../ui/button";

export const UserFormSchema = z.object({
  name: z.string(),
  desc: z.string().optional(),
});

export default function RoleForm({
  onSubmit,
  onCancel,
  children,
  defaultValues,
}: {
  onSubmit: SubmitHandler<z.infer<typeof UserFormSchema>>;
  onCancel?: MouseEventHandler<HTMLButtonElement> | undefined;
  children?: React.ReactNode;
  defaultValues?: z.infer<typeof UserFormSchema>;
}) {
  const form = useForm<z.infer<typeof UserFormSchema>>({
    resolver: zodResolver(UserFormSchema),
    defaultValues: defaultValues ?? {},
    values: defaultValues,
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem className="w-80">
              <FormLabel>Role Name</FormLabel>
              <FormControl>
                <Input placeholder="Enter Name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="desc"
          render={({ field }) => (
            <FormItem className="w-80">
              <FormLabel>Role Description</FormLabel>
              <FormControl>
                <Input placeholder="Enter description" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {children}

        <div className="flex gap-4 pt-2">
          <Button onClick={onCancel} variant={"outline"}>
            Cancel
          </Button>

          <Button type="submit" className="bg-[#7181E7]">
            Submit
          </Button>
        </div>
      </form>
    </Form>
  );
}
