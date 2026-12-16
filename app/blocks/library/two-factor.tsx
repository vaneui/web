import { useRef, useState, type ClipboardEvent, type KeyboardEvent } from "react";
import { Button, Checkbox, Col, Input, Label, Link, Row, Text } from "@vaneui/ui";
import { AuthFrame, AuthHead, BackToSignIn } from "./_auth";
import { Svg } from "./_shared";

const PhoneIcon = () => <Svg size={22}><rect x="7" y="3" width="10" height="18" rx="2" /><path d="M11 18h2" /></Svg>;
const LENGTH = 6;

/** The two-step sign-in code: six boxes that move on as you type, take a pasted code, go back on Backspace, and a backup code link */
export function TwoFactor() {
  const [digits, setDigits] = useState<string[]>(Array(LENGTH).fill(""));
  const boxes = useRef<(HTMLInputElement | null)[]>([]);
  const code = digits.join("");

  const set = (i: number, value: string) => {
    const d = value.replace(/\D/g, "").slice(-1);
    setDigits((all) => all.map((x, j) => (j === i ? d : x)));
    if (d && i < LENGTH - 1) boxes.current[i + 1]?.focus();
  };
  const back = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[i] && i > 0) boxes.current[i - 1]?.focus();
  };
  const paste = (e: ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, LENGTH);
    if (!pasted) return;
    e.preventDefault();
    setDigits(Array.from({ length: LENGTH }, (_, i) => pasted[i] ?? ""));
    boxes.current[Math.min(pasted.length, LENGTH - 1)]?.focus();
  };

  return (
    <AuthFrame>
      <Col tag="form" lg onSubmit={(e) => e.preventDefault()}>
        <AuthHead icon={<PhoneIcon />} title="Enter your code">
          Open your authenticator app and type the six digits it shows for Fieldnote.
        </AuthHead>

        <Col tag="fieldset" sm minW0>
          <Text tag="legend" srOnly>Six-digit code</Text>
          {/* The boxes share the row, up to 48px each, so all six fit a phone; no side padding, so a digit fits a narrow box */}
          <Row sm justifyCenter>
            {digits.map((d, i) => (
              <Input key={i} ref={(el) => { boxes.current[i] = el; }} lg paddingY flex1 textCenter fontMono
                     value={d} onChange={(e) => set(i, e.target.value)} onKeyDown={(e) => back(i, e)} onPaste={paste}
                     inputMode="numeric" autoComplete={i === 0 ? "one-time-code" : "off"} maxLength={1}
                     aria-label={`Digit ${i + 1} of ${LENGTH}`} className="min-w-0 max-w-12" />
            ))}
          </Row>
        </Col>

        <Label row itemsCenter>
          <Checkbox name="trust" />
          Trust this device for 30 days
        </Label>
        <Button type="submit" filled md wFull disabled={code.length < LENGTH}>Verify and sign in</Button>
        <Text sm secondary textCenter wFull>
          No access to your app? <Link href="/signin/backup-code">Use a backup code</Link>
        </Text>
        <BackToSignIn />
      </Col>
    </AuthFrame>
  );
}
