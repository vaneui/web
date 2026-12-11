import { BlocksIndex, blocksIndexMetadata } from '../BlocksIndex';

export const metadata = blocksIndexMetadata('section');

export default function BlocksSectionsPage() {
  return <BlocksIndex kind="section"/>;
}
