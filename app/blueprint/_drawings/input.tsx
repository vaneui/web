import { Input } from '@vaneui/ui';
import { Search } from 'react-feather';
import { stillOf } from '../StillDrawing';

export default stillOf(<Input aria-label="Search" startSection={<Search/>} placeholder="Find a project"/>);
