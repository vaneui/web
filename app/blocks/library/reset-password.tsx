import { useState } from "react";
import { Button, Col, Field, Progress, Row, Text } from "@vaneui/ui";
import { Check, CircleSmall, Lock } from "lucide-react";
import { AuthFrame, AuthHead, BackToSignIn } from "./_auth";

const Tick = ({ on }: { on: boolean }) => (on ? <Check size={14} /> : <CircleSmall size={14} />);

const rules = [
  { id: "length", label: "At least 10 characters", test: (p: string) => p.length >= 10 },
  { id: "mixed", label: "Upper and lower case letters", test: (p: string) => /[a-z]/.test(p) && /[A-Z]/.test(p) },
  { id: "number", label: "A number or a symbol", test: (p: string) => /[\d\W]/.test(p) },
  { id: "email", label: "Not your email address", test: (p: string) => p.length > 0 && !p.toLowerCase().includes("ana@fieldnote.app") },
];

const strength = ["Too weak", "Weak", "Fair", "Good", "Strong"];

/** A strength meter, four rules that tick as you type, and a confirm field that checks the match. */
export function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const passed = rules.filter((r) => r.test(password)).length;
  const mismatch = confirm.length > 0 && confirm !== password;

  return (
    <AuthFrame>
      <Col as="form" lg onSubmit={(e) => e.preventDefault()}>
        <AuthHead icon={<Lock />} title="Set a new password">
          For ana@fieldnote.app. You will be signed out on your other devices.
        </AuthHead>

        <Col sm>
          <Field md type="password" label="New password" name="password" autoComplete="new-password" required
                 value={password} onChange={(e) => setPassword(e.target.value)} />
          {/* The bar fills with the rules met, and the word under it says how far */}
          <Progress value={passed} max={4} aria-label="Password strength"
                    danger={passed === 1} warning={passed === 2} success={passed > 2} />
          <Text xs secondary aria-live="polite">{strength[passed]}</Text>
          <Col as="ul" xs>
            {rules.map((r) => {
              const ok = r.test(password);
              return (
                <Row as="li" key={r.id} xs>
                  <Text as="span" inlineFlex success={ok} tertiary={!ok}><Tick on={ok} /></Text>
                  <Text sm secondary={!ok}>{r.label}<Text as="span" srOnly>{ok ? ", done" : ", not yet"}</Text></Text>
                </Row>
              );
            })}
          </Col>
        </Col>

        <Field md type="password" label="Confirm password" name="confirm" autoComplete="new-password" required
               value={confirm} onChange={(e) => setConfirm(e.target.value)}
               error={mismatch ? "The passwords do not match." : ""} />

        <Button type="submit" filled md wFull disabled={passed < 4 || mismatch || confirm.length === 0}>Save password</Button>
        <BackToSignIn />
      </Col>
    </AuthFrame>
  );
}
