import { BlocksIndex, blocksIndexMetadata } from '../BlocksIndex';

export const metadata = blocksIndexMetadata('page');

export default function BlocksPagesPage() {
  return <BlocksIndex kind="page"/>;
}
