import { BlocksIndex, blocksIndexMetadata } from '../BlocksIndex';

export const metadata = blocksIndexMetadata('card');

export default function BlocksCardsPage() {
  return <BlocksIndex kind="card"/>;
}
