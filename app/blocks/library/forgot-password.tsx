import { useState } from "react";
import { Button, Col, Field, Text } from "@vaneui/ui";
import { AuthFrame, AuthHead, BackToSignIn } from "./_auth";
import { MailIcon, Svg } from "./_shared";

const KeyIcon = () => <Svg size={22}><circle cx="8" cy="15" r="4" /><path d="m11 12 9-9M17 6l3 3M14 9l2 2" /></Svg>;

/** Forgot password: one email field, then a check-your-inbox view with the address and a resend button */
export function ForgotPassword() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [resent, setResent] = useState(false);

  return (
    <AuthFrame>
      {sentTo ? (
        <Col lg role="status">
          <AuthHead icon={<MailIcon />} title="Check your inbox">
            We sent a reset link to <Text tag="span" inheritSize primary fontMedium>{sentTo}</Text>. It works for the next 30 minutes.
          </AuthHead>
          <Button href="mailto:" filled md wFull>Open your email</Button>
          <Text sm secondary textCenter wFull>
            No email after a minute? Check spam, or{" "}
            <Button type="button" xs ghost accent onClick={() => setResent(true)} disabled={resent}>
              {resent ? "Sent again" : "send it again"}
            </Button>
          </Text>
          <BackToSignIn />
        </Col>
      ) : (
        <Col tag="form" lg onSubmit={(e) => {
          e.preventDefault();
          setSentTo(e.currentTarget.querySelector<HTMLInputElement>("input[name=email]")?.value || "your email");
        }}>
          <AuthHead icon={<KeyIcon />} title="Forgot your password?">
            Enter the email you sign in with and we&apos;ll send a link to set a new one.
          </AuthHead>
          <Field md type="email" label="Work email" name="email" autoComplete="email" placeholder="ana@fieldnote.app" required />
          <Button type="submit" filled md wFull>Send reset link</Button>
          <BackToSignIn />
        </Col>
      )}
    </AuthFrame>
  );
}
