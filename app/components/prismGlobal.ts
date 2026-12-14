import { Prism } from 'prism-react-renderer';

/*
 * prismjs language files register themselves on a global `Prism`. Point that global at the
 * instance prism-react-renderer highlights with, before prismLanguages.ts loads them.
 */
(globalThis as { Prism?: typeof Prism }).Prism = Prism;
