import { Alert, Col, Text } from '@vaneui/ui';
import { CircleCheck } from 'lucide-react';
import { stillOf } from '../StillDrawing';

export default stillOf(<Alert success><CircleCheck/><Col noGap><Text fontSemibold>Changes saved</Text><Text>Your team sees them now.</Text></Col></Alert>);
