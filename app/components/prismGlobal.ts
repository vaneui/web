import { Prism } from 'prism-react-renderer';

/* prismjs languages register on a global `Prism`: here the instance that highlights, before prismLanguages.ts. */
(globalThis as { Prism?: typeof Prism }).Prism = Prism;
