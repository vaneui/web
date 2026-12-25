import { Card, Col, Text, type CardProps } from "@vaneui/ui";
import { ArrowUp, FileText, type LucideIcon, TrendingDown, TrendingUp } from "lucide-react";

type Prompt = { title: string; text: string; icon: LucideIcon };

export const prompts: Prompt[] = [
  { title: "Explain this month's churn", text: "Which accounts left, how much MRR they took and what they said.",
    icon: TrendingDown },
  { title: "Forecast Q1 revenue", text: "Three scenarios from the last twelve months of growth and churn.",
    icon: TrendingUp },
  { title: "Find accounts ready to upgrade", text: "Teams close to their seat or event limits on Starter and Pro.",
    icon: ArrowUp },
  { title: "Draft the board update", text: "MRR, NRR and the top movers, written up as a one-page memo.",
    icon: FileText },
];

/** A starter prompt as a button card: an icon in an accent circle, a title and what the answer will hold */
export function StarterPrompt({ prompt = prompts[0], ...props }: { prompt?: Prompt } & CardProps) {
  return (
    <Card tag="button" sm row itemsStart textLeft cursorPointer focusVisible {...props}>
      <Col accent pill itemsCenter justifyCenter noShrink className="size-8"><prompt.icon size={16} /></Col>
      <Col xs noGap>
        <Text tag="span" sm fontSemibold>{prompt.title}</Text>
        <Text tag="span" sm secondary>{prompt.text}</Text>
      </Col>
    </Card>
  );
}
