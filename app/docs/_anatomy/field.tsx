import React from 'react';
import { Field, Input } from '@vaneui/ui';
import { Tag } from './Tag';

export default function FieldPicture() {
  return (
    <Field label={<>Email <Tag>label</Tag></>}
           description={<>We never share it. <Tag>description</Tag></>}
           error={<>Enter an email address. <Tag>error</Tag></>}>
      <Input placeholder="you@example.com" prefix={<Tag>control</Tag>}/>
    </Field>
  );
}
