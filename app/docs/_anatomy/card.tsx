import React from 'react';
import { Button, Card, CardBody, CardFooter, CardHeader, Col, Text, Title } from '@vaneui/ui';
import { Tag } from './Tag';

export default function CardPicture() {
  return (
    <Card>
      <CardHeader borderB>
        <Col xs><Tag>CardHeader</Tag><Title>Team plan</Title></Col>
      </CardHeader>
      <CardBody><Tag>CardBody</Tag><Text>Ten seats and shared projects.</Text></CardBody>
      <CardFooter borderT justifyBetween><Tag>CardFooter</Tag><Button filled>Upgrade</Button></CardFooter>
    </Card>
  );
}
