import { Input } from '@vaneui/ui';
import { Search } from 'lucide-react';
import { stillOf } from '../StillDrawing';

export default stillOf(<Input aria-label="Search" startSection={<Search/>} placeholder="Find a project"/>);
