/*
 * Grammars prism-react-renderer does not bundle. Without them a fence in that language renders as
 * plain text: `bash` (with its `sh` and `shell` names) is the one the docs and the Markdown
 * editor's samples use. The global has to be set first, so keep the imports in this order.
 */
import './prismGlobal';
import 'prismjs/components/prism-bash';
