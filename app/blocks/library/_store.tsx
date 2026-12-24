// Helpers the Fernlow shop blocks share (product shots, prices). Not a block: a block's copy
// (lib/blocks/flatten.ts) takes in only the declarations it uses.

// Product shots of the shop's pieces: public-domain museum photographs (The Met, Cleveland Museum of Art)
export const shot = (file: string) => `/images/blocks/store/${file}.jpg`;
export const money = (n: number) => `$${n.toFixed(2)}`;

