import { Input } from '@vaneui/ui';
import { Search } from 'lucide-react';
import { stillOf } from '../StillDrawing';

export default stillOf(<Input aria-label="Search" prefix={<Search/>} placeholder="Find a project"/>);
