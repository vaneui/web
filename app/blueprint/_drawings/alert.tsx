import { Alert, Col, Text } from '@vaneui/ui';
import { CheckCircle } from 'react-feather';
import { stillOf } from '../StillDrawing';

export default stillOf(<Alert success><CheckCircle/><Col noGap><Text fontSemibold>Changes saved</Text><Text>Your team sees them now.</Text></Col></Alert>);
