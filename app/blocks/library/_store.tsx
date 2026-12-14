// Helpers the Fernlow shop blocks share (product shots, prices, icons). Not a block: a block's copy
// (lib/blocks/flatten.ts) takes in only the declarations it uses.
import { Svg } from "./_shared";

// Product shots of the shop's pieces: public-domain museum photographs (The Met, Cleveland Museum of Art)
export const shot = (file: string) => `/images/blocks/store/${file}.jpg`;
export const money = (n: number) => `$${n.toFixed(2)}`;

export const LockIcon = () => <Svg size={14}><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></Svg>;
export const TruckIcon = () => <Svg><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7M7.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM17.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z" /></Svg>;
