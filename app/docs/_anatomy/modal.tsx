import React from 'react';
import { Button, Card, Col, ModalBody, ModalCloseButton, ModalFooter, ModalHeader, Text, Title } from '@vaneui/ui';
import { Tag } from './Tag';

// The dialog's panel as it stands in the open Modal, in place on the page: an open Modal takes the screen
export default function ModalPicture() {
  return (
    <Card noPadding noGap shadow>
      <ModalHeader borderB itemsStart>
        <Col xs><Tag>ModalHeader</Tag><Title>Rename</Title></Col>
        <Col xs itemsEnd><Tag>ModalCloseButton</Tag><ModalCloseButton aria-label="Close"/></Col>
      </ModalHeader>
      <ModalBody><Tag>ModalBody</Tag><Text>Give the file a new name.</Text></ModalBody>
      <ModalFooter borderT justifyBetween><Tag>ModalFooter</Tag><Button filled>Save</Button></ModalFooter>
    </Card>
  );
}
