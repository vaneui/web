import React from 'react';
import { ChevronDown } from 'lucide-react';
import { Button, Card, Col, Divider, MenuItem, MenuLabel, Row } from '@vaneui/ui';
import { Tag } from './Tag';

// The dropdown as it stands open under its trigger
export default function MenuPicture() {
  return (
    <Col sm itemsStart>
      <Row sm><Button>Actions <ChevronDown/></Button><Tag>trigger</Tag></Row>
      <Card sm noGap shadow className="anatomy-dropdown">
        <MenuLabel justifyBetween>Account <Tag>MenuLabel</Tag></MenuLabel>
        <MenuItem role="none" justifyBetween>Profile <Tag>MenuItem</Tag></MenuItem>
        <MenuItem role="none">Billing</MenuItem>
        <Row sm><Divider flex1/><Tag>Divider</Tag></Row>
        <MenuItem role="none">Sign out</MenuItem>
      </Card>
    </Col>
  );
}
