/* Non-standard / vendor-prefixed browser APIs used by the call
 * analyzer. Runtime feature-checks stay in the code; these
 * declarations only satisfy the type checker. */
interface Window {
  webkitSpeechRecognition?: any;
  SpeechRecognition?: any;
  webkitAudioContext?: typeof AudioContext;
  SaylientPanel?: {
    setMode: (mode: string, options?: unknown) => void;
    getMode: () => string;
    getTabId: () => number | null;
  };
  SaylientCall?: unknown;
  SaylientAuth?: unknown;
}
