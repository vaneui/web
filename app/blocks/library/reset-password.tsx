import { useState } from "react";
import { Button, Col, Field, Grid4, Row, Text } from "@vaneui/ui";
import { AuthFrame, AuthHead, BackToSignIn } from "./_auth";
import { Svg } from "./_shared";

const LockIcon = () => <Svg size={22}><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></Svg>;
const Tick = ({ on }: { on: boolean }) => (
  <Svg size={14}>{on ? <path d="m5 12 5 5 9-10" /> : <circle cx="12" cy="12" r="3" />}</Svg>
);

const rules = [
  { id: "length", label: "At least 10 characters", test: (p: string) => p.length >= 10 },
  { id: "mixed", label: "Upper and lower case letters", test: (p: string) => /[a-z]/.test(p) && /[A-Z]/.test(p) },
  { id: "number", label: "A number or a symbol", test: (p: string) => /[\d\W]/.test(p) },
  { id: "email", label: "Not your email address", test: (p: string) => p.length > 0 && !p.toLowerCase().includes("ana@fieldnote.app") },
];

const strength = ["Too weak", "Weak", "Fair", "Good", "Strong"];

/** Set a new password: a strength meter and four rules that tick as you type, and a confirm field that checks the match */
export function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const passed = rules.filter((r) => r.test(password)).length;
  const mismatch = confirm.length > 0 && confirm !== password;

  return (
    <AuthFrame>
      <Col tag="form" lg onSubmit={(e) => e.preventDefault()}>
        <AuthHead icon={<LockIcon />} title="Set a new password">
          For ana@fieldnote.app. You will be signed out on your other devices.
        </AuthHead>

        <Col sm>
          <Field md type="password" label="New password" name="password" autoComplete="new-password" required
                 value={password} onChange={(e) => setPassword(e.target.value)} />
          {/* Four segments fill with the rules met; the word says the same for screen readers */}
          <Row sm>
            <Grid4 xs flex1 aria-hidden="true" className="max-mobile:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <Col key={i} noGap pill filled className="h-1.5"
                     danger={i < passed && passed <= 1} warning={i < passed && passed === 2} success={i < passed && passed >= 3} tertiary={i >= passed} />
              ))}
            </Grid4>
            <Text xs secondary textRight aria-live="polite" className="w-16">{strength[passed]}</Text>
          </Row>
          <Col tag="ul" xs>
            {rules.map((r) => {
              const ok = r.test(password);
              return (
                <Row tag="li" key={r.id} xs>
                  <Text tag="span" inlineFlex success={ok} tertiary={!ok}><Tick on={ok} /></Text>
                  <Text sm secondary={!ok}>{r.label}<Text tag="span" srOnly>{ok ? ", done" : ", not yet"}</Text></Text>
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
