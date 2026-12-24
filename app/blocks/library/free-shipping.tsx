import { Card, Progress, Row, Text, type CardProps } from "@vaneui/ui";
import { Truck } from "lucide-react";
import { money } from "./_store";

/** Orders from this amount ship free */
export const FREE_SHIPPING = 150;

/** How far the cart is from free shipping, as a sentence and a bar */
export function FreeShipping({ subtotal = 138, ...props }: { subtotal?: number } & CardProps) {
  const left = FREE_SHIPPING - subtotal;
  return (
    <Card sm {...props}>
      <Row sm>
        <Text tag="span" secondary><Truck size={16} /></Text>
        <Text sm aria-live="polite">
          {left > 0
            ? <>Add <Text tag="span" sm fontSemibold tabularNums>{money(left)}</Text> more for free shipping.</>
            : <>Your order ships free.</>}
        </Text>
      </Row>
      <Progress sm accent value={Math.min(subtotal, FREE_SHIPPING)} max={FREE_SHIPPING} aria-label="Progress to free shipping" />
    </Card>
  );
}
