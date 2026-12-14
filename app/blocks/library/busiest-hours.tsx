import { Card, Col, Row, Text, Title, type CardProps } from "@vaneui/ui";
import { Heatmap } from "@vaneui/charts";

// Report views per two-hour slot over the last four weeks, Monday to Sunday
const hours = [8, 10, 12, 14, 16, 18, 20];
// Keys that are not number-like keep their order (JavaScript lists "8" before "day")
const columns = hours.map((h) => ({ key: `h${h}`, label: `${h}:00` }));
const views: Record<string, number[]> = {
  Mon: [42, 118, 76, 64, 58, 31, 12],
  Tue: [36, 84, 70, 61, 55, 28, 10],
  Wed: [33, 79, 66, 72, 49, 26, 9],
  Thu: [31, 75, 63, 58, 61, 30, 14],
  Fri: [28, 66, 52, 44, 37, 18, 7],
  Sat: [4, 9, 11, 8, 6, 5, 3],
  Sun: [3, 6, 8, 7, 9, 12, 6],
};
const rows: Record<string, string | number>[] = Object.entries(views).map(([day, v]) => ({ day, ...Object.fromEntries(v.map((n, i) => [`h${hours[i]}`, n])) }));

/** A heatmap of report views by weekday and hour, so a digest goes out when people read */
export function BusiestHours(props: CardProps) {
  return (
    <Card tabularNums {...props}>
      <Row justifyBetween itemsStart flexWrap>
        <Col xs noGap>
          <Title>When your team reads reports</Title>
          <Text sm secondary>Report views by hour, last 4 weeks</Text>
        </Col>
        <Col xs noGap>
          <Text xs secondary>Busiest</Text>
          <Text sm fontSemibold>Monday, 10:00</Text>
        </Col>
      </Row>
      <Heatmap data={rows} y="day" columns={columns} aria-label="Report views by weekday and hour, last 4 weeks" />
    </Card>
  );
}
