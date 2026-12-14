import { useEffect, useState } from "react";
import { Button, Col, Divider, Link, Text } from "@vaneui/ui";
import { AuthFrame, AuthHead } from "./_auth";
import { MailIcon } from "./_shared";

/** Verify your email after sign-up: the address, a button to the mail app, a resend button that waits 30 seconds, and a way to fix a typo */
export function VerifyEmail({ email = "ana@fieldnote.app" }: { email?: string }) {
  const [wait, setWait] = useState(30);

  // Count down to the next allowed resend
  useEffect(() => {
    if (wait === 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  return (
    <AuthFrame>
      <Col lg>
        <AuthHead icon={<MailIcon />} title="Verify your email">
          We sent a link to <Text tag="span" inheritSize primary fontMedium>{email}</Text>. Open it on this device to finish setting up Fieldnote.
        </AuthHead>
        <Button href="mailto:" filled md wFull>Open your email</Button>
        <Button type="button" md wFull disabled={wait > 0} onClick={() => setWait(30)} aria-live="polite">
          {wait > 0 ? `Resend in 0:${String(wait).padStart(2, "0")}` : "Resend the link"}
        </Button>
        <Divider />
        <Text sm secondary textCenter wFull>
          Wrong address? <Link href="/signup">Change your email</Link>. Still nothing after a few minutes? <Link href="/help/email">See what to check</Link>.
        </Text>
      </Col>
    </AuthFrame>
  );
}
