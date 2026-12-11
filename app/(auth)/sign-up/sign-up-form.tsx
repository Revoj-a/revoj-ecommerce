"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signUpDefaultValues } from "@/lib/constants";
import Link from "next/link";
import { useActionState } from "react";
import { signUpUser } from "@/lib/actions/user-actions";
import { Button } from "@/components/ui/button";
import PasswordInputToggle from "@/components/password-input-toggle";
import { ROUTES } from "@/lib/routes";

interface SignUpFormProps {
  callbackUrl: string;
}

const SignUpForm = ({ callbackUrl }: SignUpFormProps) => {
  const [data, action, isPending] = useActionState(signUpUser, {
    success: false,
    message: "",
    inputs: signUpDefaultValues,
  });

  return (
    <form action={action}>
      <input type="hidden" name="callbackUrl" value={callbackUrl} />
      <div className="space-y-4">
        <div>
          <Label htmlFor="name">Name</Label>
          <Input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            defaultValue={data?.inputs?.name ?? signUpDefaultValues.name}
          />
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="text"
            autoComplete="email"
            defaultValue={data?.inputs?.email ?? signUpDefaultValues.email}
          />
        </div>
        <div>
          <PasswordInputToggle
            id="password"
            name="password"
            label="Password"
            autoComplete="password"
          />
        </div>
        <div>
          <PasswordInputToggle
            id="confirmPassword"
            name="confirmPassword"
            label="Confirm Password"
            autoComplete="confirmPassword"
          />
        </div>
        <div>
          <Button
            type="submit"
            disabled={isPending}
            className="w-full bg-black hover:bg-blue-950 text-white"
            variant="default"
          >
            {isPending ? "Submitting..." : "Sign Up"}
          </Button>
        </div>
        {data && !data.success && (
          <div className="text-center text-destructive font-medium mt-2">
            {data.message}
          </div>
        )}
        <div className="text-sm text-center text-muted-foreground">
          Already have an account?{" "}
          <Link href={ROUTES.signIn} target="_self" className="link">
            Sign In
          </Link>
        </div>
      </div>
    </form>
  );
};

export default SignUpForm;
