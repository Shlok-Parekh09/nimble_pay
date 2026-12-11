import { DynamicFormField } from "@/components/DynamicFormField";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useUserInfoQuery } from "@/redux/features/auth/auth.api";
import { useUpdateProfileMutation } from "@/redux/features/user/user.api";
import type { IErrorResponse } from "@/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const editProfileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email"),
  phone: z
    .string()
    .min(11, "Phone number must be at least 11 digits")
    .regex(
      /^(?:\+8801[3-9]\d{8}|01[3-9]\d{8})$/,
      "Please enter a valid Bangladeshi phone number"
    ),
  address: z.string().min(2, "Address must be at least 2 characters"),
});

type EditProfileFormData = z.infer<typeof editProfileSchema>;

export default function EditProfile() {
  const demo = !import.meta.env.VITE_BASE_API_URL;
  const { data: user } = useUserInfoQuery();
  const [updateProfile, { isLoading: isUserLoading }] =
    useUpdateProfileMutation();

  const form = useForm<EditProfileFormData>({
    resolver: zodResolver(editProfileSchema),
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      address: "",
    },
  });
  const { isDirty } = form.formState;

  useEffect(() => {
    if (user?.data) {
      form.reset({
        name: user.data.name || "",
        email: user.data.email || "",
        phone: user.data.phone || "",
        address: user.data.address || "",
      });
    }
  }, [user, form]);

  const onSubmit = async (values: EditProfileFormData) => {
    try {
      const res = await updateProfile(values).unwrap();
      if (res.success) {
        toast.success(res.message || "Profile updated successfully!");
      }
    } catch (error) {
      console.error("Failed to update profile:", error);
      toast.error(
        (error as IErrorResponse).message || "Failed to update profile"
      );
    }
  };

  return (
    <main className="mx-auto w-full max-w-xl space-y-6">
      <header className="grid justify-items-center gap-5 text-center">
        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">My profile</h1>
        <Avatar className="size-[6.5rem]">
          <AvatarImage src={user?.data?.picture} alt="" className="object-cover object-[50%_35%]" />
          <AvatarFallback className="bg-accent text-xl font-bold text-primary">{user?.data?.name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase()}</AvatarFallback>
        </Avatar>
      </header>
      <section aria-label="Profile details">
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-5 [&_input]:min-h-12 [&_input]:rounded-xl [&_input]:bg-card [&_textarea]:rounded-xl [&_textarea]:bg-card"
            >
              <DynamicFormField
                name="name"
                label="Full Name *"
                children={(field) => (
                  <Input {...field} placeholder="Your full name" />
                )}
              />

              <DynamicFormField
                name="email"
                label="Email Address *"
                children={(field) => (
                  <Input
                    {...field}
                    type="email"
                    readOnly={demo}
                    placeholder="you@example.com"
                  />
                )}
              />

              <DynamicFormField
                name="phone"
                label="Phone Number *"
                description="Format: +8801XXXXXXXXX or 01XXXXXXXXX"
                children={(field) => (
                  <Input {...field} placeholder="+8801XXXXXXXXX" />
                )}
              />

              <DynamicFormField
                name="address"
                label="Address *"
                children={(field) => (
                  <Textarea
                    {...field}
                    placeholder="Your address..."
                    className="min-h-[80px]"
                  />
                )}
              />

              <Button
                type="submit"
                disabled={!user?.data || !isDirty || isUserLoading}
                className="w-full rounded-full"
              >
                {isUserLoading ? "Updating..." : "Update Profile"}
              </Button>
            </form>
          </Form>
      </section>
    </main>
  );
}
