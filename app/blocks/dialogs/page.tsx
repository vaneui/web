import { BlocksIndex, blocksIndexMetadata } from '../BlocksIndex';

export const metadata = blocksIndexMetadata('dialog');

export default function BlocksDialogsPage() {
  return <BlocksIndex kind="dialog"/>;
}
