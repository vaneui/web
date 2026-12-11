import { BlocksIndex, blocksIndexMetadata } from './BlocksIndex';

export const metadata = blocksIndexMetadata();

export default function BlocksPage() {
  return <BlocksIndex/>;
}
