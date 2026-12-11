import type { ReactNode } from "react";
import { Card, Col, Text, type CardProps } from "@vaneui/ui";
import { Svg } from "./_shared";

type Prompt = { title: string; text: string; icon: ReactNode };

export const prompts: Prompt[] = [
  { title: "Explain this month's churn", text: "Which accounts left, how much MRR they took and what they said.",
    icon: <Svg><path d="m3 7 6 6 4-4 8 8M21 11v6h-6" /></Svg> },
  { title: "Forecast Q1 revenue", text: "Three scenarios from the last twelve months of growth and churn.",
    icon: <Svg><path d="M3 20h18M5 16l4-5 4 3 6-8" /><path d="M15 6h4v4" /></Svg> },
  { title: "Find accounts ready to upgrade", text: "Teams close to their seat or event limits on Starter and Pro.",
    icon: <Svg><path d="M12 19V5M6 11l6-6 6 6" /></Svg> },
  { title: "Draft the board update", text: "MRR, NRR and the top movers, written up as a one-page memo.",
    icon: <Svg><path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5" /></Svg> },
];

/** A starter prompt as a button card: an icon in an accent circle, a title and what the answer will hold */
export function StarterPrompt({ prompt = prompts[0], ...props }: { prompt?: Prompt } & CardProps) {
  return (
    <Card tag="button" type="button" sm row itemsStart textLeft cursorPointer focusVisible {...props}>
      <Col accent pill itemsCenter justifyCenter noShrink className="size-8">{prompt.icon}</Col>
      <Col xs noGap>
        <Text tag="span" sm fontSemibold>{prompt.title}</Text>
        <Text tag="span" sm secondary>{prompt.text}</Text>
      </Col>
    </Card>
  );
}
